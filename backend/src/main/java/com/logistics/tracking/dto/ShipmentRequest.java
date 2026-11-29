package com.logistics.tracking.dto;

import com.logistics.tracking.enums.ShipmentStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ShipmentRequest(
        @NotBlank(message = "Tracking number is required")
        @Size(min = 5, max = 40, message = "Tracking number must be 5 to 40 characters")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Tracking number may contain only letters, digits, hyphens, and underscores")
        String trackingNumber,

        @NotNull(message = "Customer is required")
        Long customerId,

        Long driverId,

        @NotNull(message = "Origin hub is required")
        Long originHubId,

        @NotBlank(message = "Destination address is required")
        @Size(min = 5, max = 255, message = "Destination address must be 5 to 255 characters")
        String destinationAddress,

        @NotBlank(message = "Destination city is required")
        @Size(min = 2, max = 80, message = "Destination city must be 2 to 80 characters")
        String destinationCity,

        LocalDate createdDate,

        @NotNull(message = "Expected delivery date is required")
        LocalDate expectedDeliveryDate,

        ShipmentStatus shipmentStatus,

        @NotNull(message = "Weight is required")
        @DecimalMin(value = "0.01", message = "Weight must be greater than 0")
        @DecimalMax(value = "99999.99", message = "Weight must not exceed 99,999.99 kg")
        BigDecimal weight
) {
}
