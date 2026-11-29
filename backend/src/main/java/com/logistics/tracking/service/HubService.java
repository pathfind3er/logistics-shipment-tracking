package com.logistics.tracking.service;

import com.logistics.tracking.dto.HubRequest;
import com.logistics.tracking.dto.HubResponse;
import com.logistics.tracking.entity.Hub;
import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.DuplicateResourceException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.repository.HubRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import com.logistics.tracking.repository.TrackingEventRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class HubService {

    private final HubRepository hubRepository;
    private final ShipmentRepository shipmentRepository;
    private final TrackingEventRepository trackingEventRepository;

    public HubService(
            HubRepository hubRepository,
            ShipmentRepository shipmentRepository,
            TrackingEventRepository trackingEventRepository) {
        this.hubRepository = hubRepository;
        this.shipmentRepository = shipmentRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Transactional(readOnly = true)
    public List<HubResponse> getAll(String search) {
        return hubRepository.searchHubs(search).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public HubResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    public HubResponse create(HubRequest request) {
        String code = request.hubCode().trim().toUpperCase();
        if (hubRepository.existsByHubCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Hub code already exists: " + code);
        }

        Hub hub = new Hub();
        applyRequest(hub, code, request);
        return toResponse(hubRepository.save(hub));
    }

    public HubResponse update(Long id, HubRequest request) {
        Hub hub = findEntity(id);
        String code = request.hubCode().trim().toUpperCase();
        if (hubRepository.existsByHubCodeIgnoreCaseAndHubIdNot(code, id)) {
            throw new DuplicateResourceException("Hub code already exists: " + code);
        }

        applyRequest(hub, code, request);
        return toResponse(hubRepository.save(hub));
    }

    public void delete(Long id) {
        Hub hub = findEntity(id);
        if (shipmentRepository.existsByOriginHubHubId(id) || trackingEventRepository.existsByHubHubId(id)) {
            throw new BusinessRuleException(
                    "Cannot delete hub '" + hub.getHubName() + "' because it is referenced by shipments or tracking events.",
                    HttpStatus.CONFLICT
            );
        }
        hubRepository.delete(hub);
    }

    @Transactional(readOnly = true)
    public Hub findEntity(Long id) {
        return hubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hub not found with ID: " + id));
    }

    private void applyRequest(Hub hub, String code, HubRequest request) {
        hub.setHubCode(code);
        hub.setHubName(request.hubName().trim());
        hub.setCity(request.city().trim());
        hub.setAddress(request.address().trim());
        hub.setContactNumber(request.contactNumber().trim());
    }

    private HubResponse toResponse(Hub h) {
        return new HubResponse(
                h.getHubId(),
                h.getHubCode(),
                h.getHubName(),
                h.getCity(),
                h.getAddress(),
                h.getContactNumber()
        );
    }
}
