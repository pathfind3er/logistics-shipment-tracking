package com.logistics.tracking.controller;

import com.logistics.tracking.dto.HubRequest;
import com.logistics.tracking.dto.HubResponse;
import com.logistics.tracking.service.HubService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hubs")
public class HubController {

    private final HubService hubService;

    public HubController(HubService hubService) {
        this.hubService = hubService;
    }

    @GetMapping
    public ResponseEntity<List<HubResponse>> getAll(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(hubService.getAll(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HubResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(hubService.getById(id));
    }

    @PostMapping
    public ResponseEntity<HubResponse> create(@Valid @RequestBody HubRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hubService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HubResponse> update(@PathVariable Long id, @Valid @RequestBody HubRequest request) {
        return ResponseEntity.ok(hubService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        hubService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
