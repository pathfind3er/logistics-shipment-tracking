package com.logistics.tracking.repository;

import com.logistics.tracking.entity.Driver;
import com.logistics.tracking.enums.DriverAvailabilityStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    boolean existsByDriverCodeIgnoreCase(String driverCode);
    boolean existsByLicenceNumberIgnoreCase(String licenceNumber);
    boolean existsByDriverCodeIgnoreCaseAndDriverIdNot(String driverCode, Long driverId);
    boolean existsByLicenceNumberIgnoreCaseAndDriverIdNot(String licenceNumber, Long driverId);
    long countByAvailabilityStatus(DriverAvailabilityStatus status);

    @Query("""
        SELECT d FROM Driver d
        WHERE (:search IS NULL OR :search = ''
            OR LOWER(d.driverCode) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(d.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(d.licenceNumber) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(d.phone) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:status IS NULL OR d.availabilityStatus = :status)
        ORDER BY d.driverId DESC
        """)
    List<Driver> searchDrivers(@Param("search") String search, @Param("status") DriverAvailabilityStatus status);
}
