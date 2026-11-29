package com.logistics.tracking.dto;

import com.logistics.tracking.enums.ShipmentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ShipmentResponse(
        Long shipmentId,
        String trackingNumber,
        Long customerId,
        String customerCode,
        String customerName,
        Long driverId,
        String driverCode,
        String driverName,
        Long originHubId,
        String originHubCode,
        String originHubName,
        String originCity,
        String destinationAddress,
        String destinationCity,
        LocalDate createdDate,
        LocalDate expectedDeliveryDate,
        ShipmentStatus shipmentStatus,
        BigDecimal weight,
        boolean overdue,
        long eventCount
) {
}
