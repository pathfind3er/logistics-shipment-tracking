package com.logistics.tracking.dto;

import com.logistics.tracking.enums.ShipmentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public record TrackingEventRequest(
        @NotNull(message = "Shipment ID is required")
        Long shipmentId,

        LocalDateTime eventDateTime,

        @NotNull(message = "Event status is required")
        ShipmentStatus eventStatus,

        Long hubId,

        @NotBlank(message = "Remarks are required")
        @Size(min = 3, max = 500, message = "Remarks must be 3 to 500 characters")
        String remarks,

        @NotBlank(message = "Updated by is required")
        @Size(min = 2, max = 100, message = "Updated by must be 2 to 100 characters")
        String updatedBy
) {
}
