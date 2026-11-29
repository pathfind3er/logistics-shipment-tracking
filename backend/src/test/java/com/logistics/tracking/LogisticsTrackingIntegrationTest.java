package com.logistics.tracking;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class LogisticsTrackingIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void endToEndLogisticsWorkflowAndValidations() throws Exception {
        // 1. Create Customer, Driver, and Hub
        MvcResult custRes = mockMvc.perform(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "customerCode": "CUST-T01",
                                  "name": "BlueStar Freight",
                                  "phone": "9845012345",
                                  "email": "logistics@bluestar.example.com",
                                  "customerType": "CORPORATE"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.customerCode").value("CUST-T01"))
                .andReturn();
        long customerId = objectMapper.readTree(custRes.getResponse().getContentAsString()).get("customerId").asLong();

        MvcResult drvRes = mockMvc.perform(post("/api/drivers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "driverCode": "DRV-T01",
                                  "fullName": "Karthik Subramanian",
                                  "phone": "9789012345",
                                  "licenceNumber": "TN07-20200011122",
                                  "availabilityStatus": "AVAILABLE"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.driverCode").value("DRV-T01"))
                .andReturn();
        long driverId = objectMapper.readTree(drvRes.getResponse().getContentAsString()).get("driverId").asLong();

        MvcResult hubRes = mockMvc.perform(post("/api/hubs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "hubCode": "HUB-T01",
                                  "hubName": "Chennai South Hub",
                                  "city": "Chennai",
                                  "address": "Plot 9, Tambaram Logistics Park",
                                  "contactNumber": "044-22334455"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.hubCode").value("HUB-T01"))
                .andReturn();
        long hubId = objectMapper.readTree(hubRes.getResponse().getContentAsString()).get("hubId").asLong();

        // 2. Register Shipment (initially without driver)
        LocalDate today = LocalDate.now();
        LocalDate expected = today.plusDays(3);
        MvcResult shipRes = mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "trackingNumber": "TRK-TEST-1001",
                                  "customerId": %d,
                                  "originHubId": %d,
                                  "destinationAddress": "100 Residency Road",
                                  "destinationCity": "Bengaluru",
                                  "createdDate": "%s",
                                  "expectedDeliveryDate": "%s",
                                  "weight": 24.50
                                }
                                """, customerId, hubId, today, expected)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.shipmentStatus").value("CREATED"))
                .andExpect(jsonPath("$.overdue").value(false))
                .andReturn();
        long shipmentId = objectMapper.readTree(shipRes.getResponse().getContentAsString()).get("shipmentId").asLong();

        // 3. Assign Driver
        mockMvc.perform(patch("/api/shipments/" + shipmentId + "/assign-driver")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"driverId\": %d}", driverId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.driverId").value(driverId))
                .andExpect(jsonPath("$.driverName").value("Karthik Subramanian"));

        // 4. Record PICKED_UP -> IN_TRANSIT -> DELIVERED events and verify status synchronization & timeline order
        LocalDateTime t1 = LocalDateTime.now().minusHours(5);
        LocalDateTime t2 = LocalDateTime.now().minusHours(2);
        LocalDateTime t3 = LocalDateTime.now().minusMinutes(15);

        mockMvc.perform(post("/api/tracking-events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "shipmentId": %d,
                                  "eventDateTime": "%s",
                                  "eventStatus": "PICKED_UP",
                                  "hubId": %d,
                                  "remarks": "Picked up from sender dock",
                                  "updatedBy": "Coordinator"
                                }
                                """, shipmentId, t1, hubId)))
                .andExpect(status().isCreated());

        MvcResult transitRes = mockMvc.perform(post("/api/tracking-events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "shipmentId": %d,
                                  "eventDateTime": "%s",
                                  "eventStatus": "IN_TRANSIT",
                                  "hubId": %d,
                                  "remarks": "Dispatched on line-haul truck",
                                  "updatedBy": "Hub Operator"
                                }
                                """, shipmentId, t2, hubId)))
                .andExpect(status().isCreated())
                .andReturn();
        long transitEventId = objectMapper.readTree(transitRes.getResponse().getContentAsString()).get("eventId").asLong();

        mockMvc.perform(post("/api/tracking-events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "shipmentId": %d,
                                  "eventDateTime": "%s",
                                  "eventStatus": "DELIVERED",
                                  "hubId": %d,
                                  "remarks": "Delivered to consignee",
                                  "updatedBy": "Karthik Subramanian"
                                }
                                """, shipmentId, t3, hubId)))
                .andExpect(status().isCreated());

        // Verify timeline order and synced DELIVERED status
        mockMvc.perform(get("/api/shipments/TRK-TEST-1001/timeline"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.shipment.shipmentStatus").value("DELIVERED"))
                .andExpect(jsonPath("$.events", hasSize(3)))
                .andExpect(jsonPath("$.events[0].eventStatus").value("PICKED_UP"))
                .andExpect(jsonPath("$.events[1].eventStatus").value("IN_TRANSIT"))
                .andExpect(jsonPath("$.events[2].eventStatus").value("DELIVERED"));

        // Explicit tracking event correction with remarks
        mockMvc.perform(put("/api/tracking-events/" + transitEventId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "eventDateTime": "%s",
                                  "eventStatus": "IN_TRANSIT",
                                  "hubId": %d,
                                  "remarks": "Correction: departed via express corridor",
                                  "updatedBy": "Supervisor"
                                }
                                """, t2, hubId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.remarks").value("Correction: departed via express corridor"));

        // 5. Prevent deletion of shipment with tracking history
        mockMvc.perform(delete("/api/shipments/" + shipmentId))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("tracking history")));

        // 6. Attempt duplicate tracking number -> 409 Conflict
        mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "trackingNumber": "TRK-TEST-1001",
                                  "customerId": %d,
                                  "originHubId": %d,
                                  "destinationAddress": "22 MG Road",
                                  "destinationCity": "Mysuru",
                                  "createdDate": "%s",
                                  "expectedDeliveryDate": "%s",
                                  "weight": 10.00
                                }
                                """, customerId, hubId, today, expected)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));

        // 7. Attempt invalid expected date (before createdDate) -> 400 Bad Request
        mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "trackingNumber": "TRK-TEST-BADDATE",
                                  "customerId": %d,
                                  "originHubId": %d,
                                  "destinationAddress": "22 MG Road",
                                  "destinationCity": "Mysuru",
                                  "createdDate": "%s",
                                  "expectedDeliveryDate": "%s",
                                  "weight": 10.00
                                }
                                """, customerId, hubId, today, today.minusDays(2))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("cannot be before created date")));

        // 8. Create shipment with past expected date (valid relative to older createdDate) and verify overdue dashboard
        mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "trackingNumber": "TRK-TEST-OVERDUE",
                                  "customerId": %d,
                                  "originHubId": %d,
                                  "destinationAddress": "55 Jubilee Hills",
                                  "destinationCity": "Hyderabad",
                                  "createdDate": "%s",
                                  "expectedDeliveryDate": "%s",
                                  "weight": 15.00
                                }
                                """, customerId, hubId, today.minusDays(5), today.minusDays(1))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.overdue").value(true));

        mockMvc.perform(get("/api/shipments/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overdueCount").value(greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.overdueShipments[*].trackingNumber", hasItem("TRK-TEST-OVERDUE")));

        // 9. Create a fresh shipment with no tracking history and verify deletion works
        MvcResult deletableRes = mockMvc.perform(post("/api/shipments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("""
                                {
                                  "trackingNumber": "TRK-TEST-DELETE",
                                  "customerId": %d,
                                  "originHubId": %d,
                                  "destinationAddress": "10 Park Lane",
                                  "destinationCity": "Pune",
                                  "createdDate": "%s",
                                  "expectedDeliveryDate": "%s",
                                  "weight": 4.00
                                }
                                """, customerId, hubId, today, expected)))
                .andExpect(status().isCreated())
                .andReturn();
        long deletableId = objectMapper.readTree(deletableRes.getResponse().getContentAsString()).get("shipmentId").asLong();

        mockMvc.perform(delete("/api/shipments/" + deletableId))
                .andExpect(status().isNoContent());
    }
}
