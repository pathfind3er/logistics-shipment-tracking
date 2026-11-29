package com.logistics.tracking.service;

import com.logistics.tracking.dto.*;
import com.logistics.tracking.entity.Customer;
import com.logistics.tracking.entity.Driver;
import com.logistics.tracking.entity.Hub;
import com.logistics.tracking.entity.Shipment;
import com.logistics.tracking.enums.DriverAvailabilityStatus;
import com.logistics.tracking.enums.ShipmentStatus;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.DuplicateResourceException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final DriverRepository driverRepository;
    private final HubRepository hubRepository;
    private final TrackingEventRepository trackingEventRepository;

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            DriverRepository driverRepository,
            HubRepository hubRepository,
            TrackingEventRepository trackingEventRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.driverRepository = driverRepository;
        this.hubRepository = hubRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getAll(
            String trackingNumber,
            ShipmentStatus status,
            LocalDate fromDate,
            LocalDate toDate,
            Boolean overdueOnly) {
        if (Boolean.TRUE.equals(overdueOnly)) {
            return shipmentRepository.findOverdueShipments(LocalDate.now()).stream()
                    .map(this::toResponse)
                    .toList();
        }
        return shipmentRepository.filterShipments(trackingNumber, status, fromDate, toDate).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getById(Long id) {
        Shipment shipment = shipmentRepository.findWithDetailsByShipmentId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + id));
        return toResponse(shipment);
    }

    @Transactional(readOnly = true)
    public ShipmentTimelineResponse getTimelineByTrackingNumber(String trackingNumber) {
        Shipment shipment = shipmentRepository.findByTrackingNumberIgnoreCase(trackingNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with tracking number: " + trackingNumber));

        List<TrackingEventResponse> events = trackingEventRepository
                .findByShipmentShipmentIdOrderByEventDateTimeAscEventIdAsc(shipment.getShipmentId())
                .stream()
                .map(TrackingEventService::toResponse)
                .toList();

        return new ShipmentTimelineResponse(toResponse(shipment), events);
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        LocalDate today = LocalDate.now();
        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (ShipmentStatus status : ShipmentStatus.values()) {
            statusCounts.put(status.name(), shipmentRepository.countByShipmentStatus(status));
        }

        List<ShipmentResponse> overdueShipments = shipmentRepository.findOverdueShipments(today).stream()
                .map(this::toResponse)
                .toList();
        List<ShipmentResponse> recentShipments = shipmentRepository.findTop10ByOrderByShipmentIdDesc().stream()
                .map(this::toResponse)
                .toList();

        return new DashboardSummaryResponse(
                shipmentRepository.count(),
                customerRepository.count(),
                driverRepository.count(),
                driverRepository.countByAvailabilityStatus(DriverAvailabilityStatus.AVAILABLE),
                hubRepository.count(),
                overdueShipments.size(),
                statusCounts,
                overdueShipments,
                recentShipments
        );
    }

    public ShipmentResponse create(ShipmentRequest request) {
        String tracking = request.trackingNumber().trim().toUpperCase();
        if (shipmentRepository.existsByTrackingNumberIgnoreCase(tracking)) {
            throw new DuplicateResourceException("Tracking number already exists: " + tracking);
        }

        LocalDate createdDate = request.createdDate() != null ? request.createdDate() : LocalDate.now();
        validateDates(createdDate, request.expectedDeliveryDate());

        Customer customer = findCustomer(request.customerId());
        Hub originHub = findHub(request.originHubId());
        Driver driver = request.driverId() != null ? findAssignableDriver(request.driverId()) : null;

        Shipment shipment = new Shipment();
        shipment.setTrackingNumber(tracking);
        shipment.setCustomer(customer);
        shipment.setDriver(driver);
        shipment.setOriginHub(originHub);
        shipment.setDestinationAddress(request.destinationAddress().trim());
        shipment.setDestinationCity(request.destinationCity().trim());
        shipment.setCreatedDate(createdDate);
        shipment.setExpectedDeliveryDate(request.expectedDeliveryDate());
        shipment.setShipmentStatus(request.shipmentStatus() != null ? request.shipmentStatus() : ShipmentStatus.CREATED);
        shipment.setWeight(request.weight());

        return toResponse(shipmentRepository.save(shipment));
    }

    public ShipmentResponse update(Long id, ShipmentRequest request) {
        Shipment shipment = findEntity(id);
        String tracking = request.trackingNumber().trim().toUpperCase();

        if (shipmentRepository.existsByTrackingNumberIgnoreCaseAndShipmentIdNot(tracking, id)) {
            throw new DuplicateResourceException("Tracking number already exists: " + tracking);
        }

        LocalDate createdDate = request.createdDate() != null ? request.createdDate() : shipment.getCreatedDate();
        validateDates(createdDate, request.expectedDeliveryDate());

        Customer customer = findCustomer(request.customerId());
        Hub originHub = findHub(request.originHubId());
        Driver driver = request.driverId() != null ? findAssignableDriver(request.driverId()) : null;

        shipment.setTrackingNumber(tracking);
        shipment.setCustomer(customer);
        shipment.setDriver(driver);
        shipment.setOriginHub(originHub);
        shipment.setDestinationAddress(request.destinationAddress().trim());
        shipment.setDestinationCity(request.destinationCity().trim());
        shipment.setCreatedDate(createdDate);
        shipment.setExpectedDeliveryDate(request.expectedDeliveryDate());
        shipment.setWeight(request.weight());

        // Only permit manual status change when no tracking events exist; otherwise status stays synced to latest event
        if (request.shipmentStatus() != null && !trackingEventRepository.existsByShipmentShipmentId(id)) {
            shipment.setShipmentStatus(request.shipmentStatus());
        }

        return toResponse(shipmentRepository.save(shipment));
    }

    public ShipmentResponse assignDriver(Long shipmentId, Long driverId) {
        Shipment shipment = findEntity(shipmentId);
        if (shipment.getShipmentStatus() == ShipmentStatus.DELIVERED
                || shipment.getShipmentStatus() == ShipmentStatus.CANCELLED) {
            throw new BusinessRuleException(
                    "Cannot assign or change driver for a shipment that is already " + shipment.getShipmentStatus(),
                    HttpStatus.BAD_REQUEST
            );
        }
        Driver driver = driverId != null ? findAssignableDriver(driverId) : null;
        shipment.setDriver(driver);
        return toResponse(shipmentRepository.save(shipment));
    }

    public ShipmentResponse cancelShipment(Long shipmentId) {
        Shipment shipment = findEntity(shipmentId);
        if (shipment.getShipmentStatus() == ShipmentStatus.DELIVERED) {
            throw new BusinessRuleException("Delivered shipments cannot be cancelled.", HttpStatus.CONFLICT);
        }
        shipment.setShipmentStatus(ShipmentStatus.CANCELLED);
        return toResponse(shipmentRepository.save(shipment));
    }

    public void delete(Long id) {
        Shipment shipment = findEntity(id);
        if (trackingEventRepository.existsByShipmentShipmentId(id)) {
            throw new BusinessRuleException(
                    "Cannot delete shipment '" + shipment.getTrackingNumber()
                            + "' because it has tracking history. Cancel the shipment instead.",
                    HttpStatus.CONFLICT
            );
        }
        shipmentRepository.delete(shipment);
    }

    @Transactional(readOnly = true)
    public Shipment findEntity(Long id) {
        return shipmentRepository.findWithDetailsByShipmentId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + id));
    }

    public ShipmentResponse toResponse(Shipment s) {
        boolean overdue = s.getExpectedDeliveryDate().isBefore(LocalDate.now())
                && s.getShipmentStatus() != ShipmentStatus.DELIVERED
                && s.getShipmentStatus() != ShipmentStatus.CANCELLED;
        long eventCount = trackingEventRepository.countByShipmentShipmentId(s.getShipmentId());

        return new ShipmentResponse(
                s.getShipmentId(),
                s.getTrackingNumber(),
                s.getCustomer().getCustomerId(),
                s.getCustomer().getCustomerCode(),
                s.getCustomer().getName(),
                s.getDriver() != null ? s.getDriver().getDriverId() : null,
                s.getDriver() != null ? s.getDriver().getDriverCode() : null,
                s.getDriver() != null ? s.getDriver().getFullName() : null,
                s.getOriginHub().getHubId(),
                s.getOriginHub().getHubCode(),
                s.getOriginHub().getHubName(),
                s.getOriginHub().getCity(),
                s.getDestinationAddress(),
                s.getDestinationCity(),
                s.getCreatedDate(),
                s.getExpectedDeliveryDate(),
                s.getShipmentStatus(),
                s.getWeight(),
                overdue,
                eventCount
        );
    }

    private void validateDates(LocalDate createdDate, LocalDate expectedDeliveryDate) {
        if (expectedDeliveryDate.isBefore(createdDate)) {
            throw new BusinessRuleException(
                    "Expected delivery date (" + expectedDeliveryDate + ") cannot be before created date (" + createdDate + ").",
                    HttpStatus.BAD_REQUEST
            );
        }
    }

    private Customer findCustomer(Long customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
    }

    private Hub findHub(Long hubId) {
        return hubRepository.findById(hubId)
                .orElseThrow(() -> new ResourceNotFoundException("Origin hub not found with ID: " + hubId));
    }

    private Driver findAssignableDriver(Long driverId) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + driverId));
        if (driver.getAvailabilityStatus() == DriverAvailabilityStatus.INACTIVE
                || driver.getAvailabilityStatus() == DriverAvailabilityStatus.ON_LEAVE) {
            throw new BusinessRuleException(
                    "Driver '" + driver.getFullName() + "' is currently " + driver.getAvailabilityStatus() + " and cannot be assigned.",
                    HttpStatus.BAD_REQUEST
            );
        }
        return driver;
    }
}
