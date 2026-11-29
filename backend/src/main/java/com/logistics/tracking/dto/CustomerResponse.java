package com.logistics.tracking.dto;

import com.logistics.tracking.enums.CustomerType;

public record CustomerResponse(
        Long customerId,
        String customerCode,
        String name,
        String phone,
        String email,
        CustomerType customerType
) {
}
