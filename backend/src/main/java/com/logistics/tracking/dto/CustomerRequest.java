package com.logistics.tracking.dto;

import com.logistics.tracking.enums.CustomerType;
import jakarta.validation.constraints.*;

public record CustomerRequest(
        @NotBlank(message = "Customer code is required")
        @Size(min = 3, max = 30, message = "Customer code must be 3 to 30 characters")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Customer code may contain only letters, digits, hyphens, and underscores")
        String customerCode,

        @NotBlank(message = "Customer name is required")
        @Size(min = 2, max = 120, message = "Name must be 2 to 120 characters")
        String name,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Phone number must be 7 to 20 valid characters")
        String phone,

        @NotBlank(message = "Email is required")
        @Email(message = "Email format is invalid")
        @Size(max = 120, message = "Email must not exceed 120 characters")
        String email,

        @NotNull(message = "Customer type is required")
        CustomerType customerType
) {
}
