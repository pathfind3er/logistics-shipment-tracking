package com.logistics.tracking.dto;

import com.logistics.tracking.enums.DriverAvailabilityStatus;
import jakarta.validation.constraints.*;

public record DriverRequest(
        @NotBlank(message = "Driver code is required")
        @Size(min = 3, max = 30, message = "Driver code must be 3 to 30 characters")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Driver code may contain only letters, digits, hyphens, and underscores")
        String driverCode,

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Phone number must be 7 to 20 valid characters")
        String phone,

        @NotBlank(message = "Licence number is required")
        @Size(min = 5, max = 50, message = "Licence number must be 5 to 50 characters")
        String licenceNumber,

        @NotNull(message = "Availability status is required")
        DriverAvailabilityStatus availabilityStatus
) {
}
