package com.logistics.tracking.dto;

import java.util.List;

public record ShipmentTimelineResponse(
        ShipmentResponse shipment,
        List<TrackingEventResponse> events
) {
}
