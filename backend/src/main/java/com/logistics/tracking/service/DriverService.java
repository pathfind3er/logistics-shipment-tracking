package com.logistics.tracking.service;

import com.logistics.tracking.dto.DriverRequest;
import com.logistics.tracking.dto.DriverResponse;
import com.logistics.tracking.entity.Driver;
import com.logistics.tracking.enums.DriverAvailabilityStatus;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.DuplicateResourceException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.repository.DriverRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DriverService {

    private final DriverRepository driverRepository;
    private final ShipmentRepository shipmentRepository;

    public DriverService(DriverRepository driverRepository, ShipmentRepository shipmentRepository) {
        this.driverRepository = driverRepository;
        this.shipmentRepository = shipmentRepository;
    }

    @Transactional(readOnly = true)
    public List<DriverResponse> getAll(String search, DriverAvailabilityStatus status) {
        return driverRepository.searchDrivers(search, status).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DriverResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    public DriverResponse create(DriverRequest request) {
        String code = request.driverCode().trim().toUpperCase();
        String licence = request.licenceNumber().trim().toUpperCase();

        if (driverRepository.existsByDriverCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Driver code already exists: " + code);
        }
        if (driverRepository.existsByLicenceNumberIgnoreCase(licence)) {
            throw new DuplicateResourceException("Driver licence number already exists: " + licence);
        }

        Driver driver = new Driver();
        applyRequest(driver, code, licence, request);
        return toResponse(driverRepository.save(driver));
    }

    public DriverResponse update(Long id, DriverRequest request) {
        Driver driver = findEntity(id);
        String code = request.driverCode().trim().toUpperCase();
        String licence = request.licenceNumber().trim().toUpperCase();

        if (driverRepository.existsByDriverCodeIgnoreCaseAndDriverIdNot(code, id)) {
            throw new DuplicateResourceException("Driver code already exists: " + code);
        }
        if (driverRepository.existsByLicenceNumberIgnoreCaseAndDriverIdNot(licence, id)) {
            throw new DuplicateResourceException("Driver licence number already exists: " + licence);
        }

        applyRequest(driver, code, licence, request);
        return toResponse(driverRepository.save(driver));
    }

    public DriverResponse deactivate(Long id) {
        Driver driver = findEntity(id);
        driver.setAvailabilityStatus(DriverAvailabilityStatus.INACTIVE);
        return toResponse(driverRepository.save(driver));
    }

    public void delete(Long id) {
        Driver driver = findEntity(id);
        if (shipmentRepository.existsByDriverDriverId(id)) {
            throw new BusinessRuleException(
                    "Cannot delete driver '" + driver.getFullName() + "' because they are assigned to shipments. Deactivate the driver instead.",
                    HttpStatus.CONFLICT
            );
        }
        driverRepository.delete(driver);
    }

    @Transactional(readOnly = true)
    public Driver findEntity(Long id) {
        return driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));
    }

    private void applyRequest(Driver driver, String code, String licence, DriverRequest request) {
        driver.setDriverCode(code);
        driver.setFullName(request.fullName().trim());
        driver.setPhone(request.phone().trim());
        driver.setLicenceNumber(licence);
        driver.setAvailabilityStatus(request.availabilityStatus());
    }

    private DriverResponse toResponse(Driver d) {
        return new DriverResponse(
                d.getDriverId(),
                d.getDriverCode(),
                d.getFullName(),
                d.getPhone(),
                d.getLicenceNumber(),
                d.getAvailabilityStatus()
        );
    }
}
