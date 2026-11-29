package com.logistics.tracking.dto;

public record HubResponse(
        Long hubId,
        String hubCode,
        String hubName,
        String city,
        String address,
        String contactNumber
) {
}
