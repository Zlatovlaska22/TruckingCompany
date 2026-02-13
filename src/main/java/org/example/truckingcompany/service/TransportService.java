package org.example.truckingcompany.service;
import org.example.truckingcompany.model.Transport;

import java.util.List;

public interface TransportService {

    List<Transport> getAll();

    Transport getById(Long id);

    Transport save(Transport transport);

    Transport update(Long id, Transport transport);

    void delete(Long id);

    List<Transport> getByDriverId(Integer driverId);
    Transport getDriverTransport(Integer driverId, Long transportId);
}
