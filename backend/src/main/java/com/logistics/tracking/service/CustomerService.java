package com.logistics.tracking.service;

import com.logistics.tracking.dto.CustomerRequest;
import com.logistics.tracking.dto.CustomerResponse;
import com.logistics.tracking.entity.Customer;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.DuplicateResourceException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.repository.CustomerRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final ShipmentRepository shipmentRepository;

    public CustomerService(CustomerRepository customerRepository, ShipmentRepository shipmentRepository) {
        this.customerRepository = customerRepository;
        this.shipmentRepository = shipmentRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAll(String search) {
        return customerRepository.searchCustomers(search).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    public CustomerResponse create(CustomerRequest request) {
        String code = request.customerCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Customer email already exists: " + email);
        }

        Customer customer = new Customer();
        applyRequest(customer, code, email, request);
        return toResponse(customerRepository.save(customer));
    }

    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = findEntity(id);
        String code = request.customerCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCaseAndCustomerIdNot(code, id)) {
            throw new DuplicateResourceException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCaseAndCustomerIdNot(email, id)) {
            throw new DuplicateResourceException("Customer email already exists: " + email);
        }

        applyRequest(customer, code, email, request);
        return toResponse(customerRepository.save(customer));
    }

    public void delete(Long id) {
        Customer customer = findEntity(id);
        if (shipmentRepository.existsByCustomerCustomerId(id)) {
            throw new BusinessRuleException(
                    "Cannot delete customer '" + customer.getName() + "' because shipments exist for this customer.",
                    HttpStatus.CONFLICT
            );
        }
        customerRepository.delete(customer);
    }

    @Transactional(readOnly = true)
    public Customer findEntity(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    private void applyRequest(Customer customer, String code, String email, CustomerRequest request) {
        customer.setCustomerCode(code);
        customer.setName(request.name().trim());
        customer.setPhone(request.phone().trim());
        customer.setEmail(email);
        customer.setCustomerType(request.customerType());
    }

    private CustomerResponse toResponse(Customer c) {
        return new CustomerResponse(
                c.getCustomerId(),
                c.getCustomerCode(),
                c.getName(),
                c.getPhone(),
                c.getEmail(),
                c.getCustomerType()
        );
    }
}
