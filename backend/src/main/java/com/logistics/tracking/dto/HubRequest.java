package com.logistics.tracking.dto;

import jakarta.validation.constraints.*;

public record HubRequest(
        @NotBlank(message = "Hub code is required")
        @Size(min = 3, max = 30, message = "Hub code must be 3 to 30 characters")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Hub code may contain only letters, digits, hyphens, and underscores")
        String hubCode,

        @NotBlank(message = "Hub name is required")
        @Size(min = 2, max = 120, message = "Hub name must be 2 to 120 characters")
        String hubName,

        @NotBlank(message = "City is required")
        @Size(min = 2, max = 80, message = "City must be 2 to 80 characters")
        String city,

        @NotBlank(message = "Address is required")
        @Size(min = 5, max = 255, message = "Address must be 5 to 255 characters")
        String address,

        @NotBlank(message = "Contact number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Contact number must be 7 to 20 valid characters")
        String contactNumber
) {
}
