package com.logistics.tracking.controller;

import com.logistics.tracking.dto.DashboardSummaryResponse;
import com.logistics.tracking.dto.ShipmentRequest;
import com.logistics.tracking.dto.ShipmentResponse;
import com.logistics.tracking.dto.ShipmentTimelineResponse;
import com.logistics.tracking.enums.ShipmentStatus;
import com.logistics.tracking.service.ShipmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardSummaryResponse> getDashboard() {
        return ResponseEntity.ok(shipmentService.getDashboardSummary());
    }

    @GetMapping
    public ResponseEntity<List<ShipmentResponse>> getAll(
            @RequestParam(required = false) String trackingNumber,
            @RequestParam(required = false) ShipmentStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) Boolean overdueOnly) {
        return ResponseEntity.ok(shipmentService.getAll(trackingNumber, status, fromDate, toDate, overdueOnly));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShipmentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(shipmentService.getById(id));
    }

    @GetMapping("/{trackingNumber}/timeline")
    public ResponseEntity<ShipmentTimelineResponse> getTimeline(@PathVariable String trackingNumber) {
        return ResponseEntity.ok(shipmentService.getTimelineByTrackingNumber(trackingNumber));
    }

    @PostMapping
    public ResponseEntity<ShipmentResponse> create(@Valid @RequestBody ShipmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShipmentResponse> update(@PathVariable Long id, @Valid @RequestBody ShipmentRequest request) {
        return ResponseEntity.ok(shipmentService.update(id, request));
    }

    @PatchMapping("/{id}/assign-driver")
    public ResponseEntity<ShipmentResponse> assignDriver(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Long> payload) {
        Long driverId = payload != null ? payload.get("driverId") : null;
        return ResponseEntity.ok(shipmentService.assignDriver(id, driverId));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ShipmentResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(shipmentService.cancelShipment(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        shipmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
