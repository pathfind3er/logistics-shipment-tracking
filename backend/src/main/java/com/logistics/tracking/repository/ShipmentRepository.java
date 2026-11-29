package com.logistics.tracking.repository;

import com.logistics.tracking.entity.Shipment;
import com.logistics.tracking.enums.ShipmentStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    boolean existsByTrackingNumberIgnoreCase(String trackingNumber);
    boolean existsByTrackingNumberIgnoreCaseAndShipmentIdNot(String trackingNumber, Long shipmentId);
    boolean existsByCustomerCustomerId(Long customerId);
    boolean existsByDriverDriverId(Long driverId);
    boolean existsByOriginHubHubId(Long hubId);

    @EntityGraph(attributePaths = {"customer", "driver", "originHub"})
    Optional<Shipment> findByTrackingNumberIgnoreCase(String trackingNumber);

    @EntityGraph(attributePaths = {"customer", "driver", "originHub"})
    Optional<Shipment> findWithDetailsByShipmentId(Long shipmentId);

    @EntityGraph(attributePaths = {"customer", "driver", "originHub"})
    @Query("""
        SELECT s FROM Shipment s
        WHERE (:trackingNumber IS NULL OR :trackingNumber = ''
            OR LOWER(s.trackingNumber) LIKE LOWER(CONCAT('%', :trackingNumber, '%'))
            OR LOWER(s.destinationCity) LIKE LOWER(CONCAT('%', :trackingNumber, '%'))
            OR LOWER(s.customer.name) LIKE LOWER(CONCAT('%', :trackingNumber, '%')))
          AND (:status IS NULL OR s.shipmentStatus = :status)
          AND (:fromDate IS NULL OR s.expectedDeliveryDate >= :fromDate)
          AND (:toDate IS NULL OR s.expectedDeliveryDate <= :toDate)
        ORDER BY s.shipmentId DESC
        """)
    List<Shipment> filterShipments(
            @Param("trackingNumber") String trackingNumber,
            @Param("status") ShipmentStatus status,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );

    @EntityGraph(attributePaths = {"customer", "driver", "originHub"})
    @Query("""
        SELECT s FROM Shipment s
        WHERE s.expectedDeliveryDate < :today
          AND s.shipmentStatus NOT IN ('DELIVERED', 'CANCELLED')
        ORDER BY s.expectedDeliveryDate ASC
        """)
    List<Shipment> findOverdueShipments(@Param("today") LocalDate today);

    @EntityGraph(attributePaths = {"customer", "driver", "originHub"})
    List<Shipment> findTop10ByOrderByShipmentIdDesc();

    long countByShipmentStatus(ShipmentStatus status);
}
