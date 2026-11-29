package com.logistics.tracking.repository;

import com.logistics.tracking.entity.TrackingEvent;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrackingEventRepository extends JpaRepository<TrackingEvent, Long> {

    boolean existsByShipmentShipmentId(Long shipmentId);
    boolean existsByHubHubId(Long hubId);
    long countByShipmentShipmentId(Long shipmentId);

    @EntityGraph(attributePaths = {"shipment", "hub"})
    List<TrackingEvent> findByShipmentShipmentIdOrderByEventDateTimeAscEventIdAsc(Long shipmentId);

    @EntityGraph(attributePaths = {"shipment", "hub"})
    List<TrackingEvent> findByShipmentTrackingNumberIgnoreCaseOrderByEventDateTimeAscEventIdAsc(String trackingNumber);

    @EntityGraph(attributePaths = {"shipment", "hub"})
    List<TrackingEvent> findAllByOrderByEventDateTimeDescEventIdDesc();

    @EntityGraph(attributePaths = {"shipment", "hub"})
    Optional<TrackingEvent> findWithDetailsByEventId(Long eventId);

    Optional<TrackingEvent> findTopByShipmentShipmentIdOrderByEventDateTimeDescEventIdDesc(Long shipmentId);
}
