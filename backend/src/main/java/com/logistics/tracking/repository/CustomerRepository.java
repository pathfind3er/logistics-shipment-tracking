package com.logistics.tracking.repository;

import com.logistics.tracking.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByCustomerCodeIgnoreCase(String customerCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByCustomerCodeIgnoreCaseAndCustomerIdNot(String customerCode, Long customerId);
    boolean existsByEmailIgnoreCaseAndCustomerIdNot(String email, Long customerId);

    @Query("""
        SELECT c FROM Customer c
        WHERE (:search IS NULL OR :search = ''
            OR LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY c.customerId DESC
        """)
    List<Customer> searchCustomers(@Param("search") String search);
}
