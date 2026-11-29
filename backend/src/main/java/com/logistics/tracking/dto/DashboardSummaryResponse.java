package com.logistics.tracking.dto;

import java.util.List;
import java.util.Map;

public record DashboardSummaryResponse(
        long totalShipments,
        long totalCustomers,
        long totalDrivers,
        long availableDrivers,
        long totalHubs,
        long overdueCount,
        Map<String, Long> statusCounts,
        List<ShipmentResponse> overdueShipments,
        List<ShipmentResponse> recentShipments
) {
}
