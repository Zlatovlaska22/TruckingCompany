package org.example.truckingcompany.service;

import org.example.truckingcompany.model.TransportRequest;

import java.util.List;

public interface TransportRequestService {

    List<TransportRequest> getAll();

    TransportRequest getById(Long id);

    TransportRequest save(TransportRequest transportRequest);

    TransportRequest update(Long id, TransportRequest transportRequest);

    List<TransportRequest> getByClientId(Long clientId);

    void delete(Long id);
}
