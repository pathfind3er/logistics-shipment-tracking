package com.logistics.tracking.service;

import com.logistics.tracking.dto.TrackingEventRequest;
import com.logistics.tracking.dto.TrackingEventResponse;
import com.logistics.tracking.dto.TrackingEventUpdateRequest;
import com.logistics.tracking.entity.Hub;
import com.logistics.tracking.entity.Shipment;
import com.logistics.tracking.entity.TrackingEvent;
import com.logistics.tracking.enums.ShipmentStatus;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.repository.HubRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import com.logistics.tracking.repository.TrackingEventRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class TrackingEventService {

    private final TrackingEventRepository trackingEventRepository;
    private final ShipmentRepository shipmentRepository;
    private final HubRepository hubRepository;

    public TrackingEventService(
            TrackingEventRepository trackingEventRepository,
            ShipmentRepository shipmentRepository,
            HubRepository hubRepository) {
        this.trackingEventRepository = trackingEventRepository;
        this.shipmentRepository = shipmentRepository;
        this.hubRepository = hubRepository;
    }

    @Transactional(readOnly = true)
    public List<TrackingEventResponse> getAll(Long shipmentId, String trackingNumber) {
        List<TrackingEvent> events;
        if (shipmentId != null) {
            events = trackingEventRepository.findByShipmentShipmentIdOrderByEventDateTimeAscEventIdAsc(shipmentId);
        } else if (trackingNumber != null && !trackingNumber.isBlank()) {
            events = trackingEventRepository.findByShipmentTrackingNumberIgnoreCaseOrderByEventDateTimeAscEventIdAsc(trackingNumber.trim());
        } else {
            events = trackingEventRepository.findAllByOrderByEventDateTimeDescEventIdDesc();
        }
        return events.stream().map(TrackingEventService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public TrackingEventResponse getById(Long id) {
        TrackingEvent event = trackingEventRepository.findWithDetailsByEventId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking event not found with ID: " + id));
        return toResponse(event);
    }

    public TrackingEventResponse create(TrackingEventRequest request) {
        Shipment shipment = shipmentRepository.findWithDetailsByShipmentId(request.shipmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + request.shipmentId()));

        if (shipment.getShipmentStatus() == ShipmentStatus.CANCELLED) {
            throw new BusinessRuleException("Cannot record tracking events for a cancelled shipment.", HttpStatus.BAD_REQUEST);
        }
        if (shipment.getShipmentStatus() == ShipmentStatus.DELIVERED) {
            throw new BusinessRuleException(
                    "Shipment is already DELIVERED. Use an explicit event correction if an update is needed.",
                    HttpStatus.BAD_REQUEST
            );
        }

        Hub hub = request.hubId() != null ? findHub(request.hubId()) : null;

        TrackingEvent event = new TrackingEvent();
        event.setShipment(shipment);
        event.setEventDateTime(request.eventDateTime() != null ? request.eventDateTime() : LocalDateTime.now());
        event.setEventStatus(request.eventStatus());
        event.setHub(hub);
        event.setRemarks(request.remarks().trim());
        event.setUpdatedBy(request.updatedBy().trim());

        TrackingEvent saved = trackingEventRepository.save(event);
        syncShipmentStatus(shipment);
        return toResponse(saved);
    }

    public TrackingEventResponse update(Long id, TrackingEventUpdateRequest request) {
        TrackingEvent event = trackingEventRepository.findWithDetailsByEventId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking event not found with ID: " + id));

        if (request.remarks() == null || request.remarks().trim().length() < 5) {
            throw new BusinessRuleException(
                    "Tracking events can only be corrected explicitly with descriptive remarks (at least 5 characters).",
                    HttpStatus.BAD_REQUEST
            );
        }

        Hub hub = request.hubId() != null ? findHub(request.hubId()) : null;
        event.setEventDateTime(request.eventDateTime());
        event.setEventStatus(request.eventStatus());
        event.setHub(hub);
        event.setRemarks(request.remarks().trim());
        event.setUpdatedBy(request.updatedBy().trim());

        TrackingEvent saved = trackingEventRepository.save(event);
        syncShipmentStatus(event.getShipment());
        return toResponse(saved);
    }

    public void delete(Long id) {
        TrackingEvent event = trackingEventRepository.findWithDetailsByEventId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tracking event not found with ID: " + id));
        Shipment shipment = event.getShipment();
        trackingEventRepository.delete(event);
        trackingEventRepository.flush();
        syncShipmentStatus(shipment);
    }

    private void syncShipmentStatus(Shipment shipment) {
        if (shipment.getShipmentStatus() == ShipmentStatus.CANCELLED) {
            return;
        }
        ShipmentStatus latestStatus = trackingEventRepository
                .findTopByShipmentShipmentIdOrderByEventDateTimeDescEventIdDesc(shipment.getShipmentId())
                .map(TrackingEvent::getEventStatus)
                .orElse(ShipmentStatus.CREATED);
        shipment.setShipmentStatus(latestStatus);
        shipmentRepository.save(shipment);
    }

    private Hub findHub(Long hubId) {
        return hubRepository.findById(hubId)
                .orElseThrow(() -> new ResourceNotFoundException("Hub not found with ID: " + hubId));
    }

    public static TrackingEventResponse toResponse(TrackingEvent e) {
        return new TrackingEventResponse(
                e.getEventId(),
                e.getShipment().getShipmentId(),
                e.getShipment().getTrackingNumber(),
                e.getEventDateTime(),
                e.getEventStatus(),
                e.getHub() != null ? e.getHub().getHubId() : null,
                e.getHub() != null ? e.getHub().getHubCode() : null,
                e.getHub() != null ? e.getHub().getHubName() : null,
                e.getHub() != null ? e.getHub().getCity() : null,
                e.getRemarks(),
                e.getUpdatedBy()
        );
    }
}
