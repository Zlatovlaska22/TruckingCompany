package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.TransportRequest;
import org.example.truckingcompany.repository.TransportRequestRepository;
import org.example.truckingcompany.service.TransportRequestService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TransportRequestServiceImpl implements TransportRequestService {

    private final TransportRequestRepository repository;

    @Override
    public List<TransportRequest> getAll() {
        return repository.findAll();
    }

    @Override
    public TransportRequest getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("TransportRequest not found"));
    }

    @Override
    public TransportRequest save(TransportRequest transportRequest) {
        return repository.save(transportRequest);
    }

    @Override
    public TransportRequest update(Long id, TransportRequest transportRequest) {
        TransportRequest existing = getById(id);

        existing.setRequestNumber(transportRequest.getRequestNumber());
        existing.setClientId(transportRequest.getClientId());
        existing.setTitle(transportRequest.getTitle());
        existing.setDescription(transportRequest.getDescription());
        existing.setCargoType(transportRequest.getCargoType());
        existing.setCargoWeight(transportRequest.getCargoWeight());
        existing.setPickupAddress(transportRequest.getPickupAddress());
        existing.setDeliveryAddress(transportRequest.getDeliveryAddress());
        existing.setPickupDate(transportRequest.getPickupDate());
        existing.setDeliveryDate(transportRequest.getDeliveryDate());
        existing.setStatus(transportRequest.getStatus());
        existing.setBudget(transportRequest.getBudget());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public List<TransportRequest> getByClientId(Long clientId) {
        return repository.findByClientId(clientId);
    }

}
