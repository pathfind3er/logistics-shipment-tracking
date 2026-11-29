package com.logistics.tracking.dto;

import com.logistics.tracking.enums.ShipmentStatus;

import java.time.LocalDateTime;

public record TrackingEventResponse(
        Long eventId,
        Long shipmentId,
        String trackingNumber,
        LocalDateTime eventDateTime,
        ShipmentStatus eventStatus,
        Long hubId,
        String hubCode,
        String hubName,
        String hubCity,
        String remarks,
        String updatedBy
) {
}
