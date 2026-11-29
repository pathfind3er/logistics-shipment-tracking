package com.logistics.tracking.dto;

import com.logistics.tracking.enums.ShipmentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public record TrackingEventUpdateRequest(
        @NotNull(message = "Event date/time is required")
        LocalDateTime eventDateTime,

        @NotNull(message = "Event status is required")
        ShipmentStatus eventStatus,

        Long hubId,

        @NotBlank(message = "Correction remarks are mandatory when updating a tracking event")
        @Size(min = 5, max = 500, message = "Correction remarks must be 5 to 500 characters")
        String remarks,

        @NotBlank(message = "Updated by is required")
        @Size(min = 2, max = 100, message = "Updated by must be 2 to 100 characters")
        String updatedBy
) {
}
