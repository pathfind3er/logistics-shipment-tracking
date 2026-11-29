package com.logistics.tracking.dto;

import com.logistics.tracking.enums.DriverAvailabilityStatus;

public record DriverResponse(
        Long driverId,
        String driverCode,
        String fullName,
        String phone,
        String licenceNumber,
        DriverAvailabilityStatus availabilityStatus
) {
}
