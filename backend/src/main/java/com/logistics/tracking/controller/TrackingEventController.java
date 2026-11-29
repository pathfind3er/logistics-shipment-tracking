package com.logistics.tracking.controller;

import com.logistics.tracking.dto.TrackingEventRequest;
import com.logistics.tracking.dto.TrackingEventResponse;
import com.logistics.tracking.dto.TrackingEventUpdateRequest;
import com.logistics.tracking.service.TrackingEventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tracking-events")
public class TrackingEventController {

    private final TrackingEventService trackingEventService;

    public TrackingEventController(TrackingEventService trackingEventService) {
        this.trackingEventService = trackingEventService;
    }

    @GetMapping
    public ResponseEntity<List<TrackingEventResponse>> getAll(
            @RequestParam(required = false) Long shipmentId,
            @RequestParam(required = false) String trackingNumber) {
        return ResponseEntity.ok(trackingEventService.getAll(shipmentId, trackingNumber));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrackingEventResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(trackingEventService.getById(id));
    }

    @PostMapping
    public ResponseEntity<TrackingEventResponse> create(@Valid @RequestBody TrackingEventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trackingEventService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrackingEventResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody TrackingEventUpdateRequest request) {
        return ResponseEntity.ok(trackingEventService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        trackingEventService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
