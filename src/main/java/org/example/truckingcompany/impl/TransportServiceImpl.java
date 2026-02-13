package org.example.truckingcompany.impl;
import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Transport;
import org.example.truckingcompany.repository.TransportRepository;
import org.example.truckingcompany.service.TransportService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TransportServiceImpl implements TransportService {

    private final TransportRepository transportRepository;

    @Override
    public List<Transport> getAll() {
        return transportRepository.findAll();
    }

    @Override
    public List<Transport> getByDriverId(Integer driverId) {
        return transportRepository.findByDriverId(driverId);
    }

    @Override
    public Transport getById(Long id) {
        return transportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transport not found"));
    }

    @Override
    public Transport getDriverTransport(Integer driverId, Long transportId) {
        return transportRepository.findByDriverIdAndId(driverId, transportId)
                .orElseThrow(() -> new RuntimeException("Transport not found for this driver"));
    }

    @Override
    public Transport save(Transport transport) {
        return transportRepository.save(transport);
    }

    @Override
    public Transport update(Long id, Transport transport) {
        Transport existing = getById(id);

        existing.setLicensePlate(transport.getLicensePlate());
        existing.setModel(transport.getModel());
        existing.setType(transport.getType());
        existing.setCapacity(transport.getCapacity());
        existing.setStatus(transport.getStatus());
        existing.setYear(transport.getYear());
        existing.setFuelType(transport.getFuelType());
        existing.setDriverId(transport.getDriverId());
        existing.setNotes(transport.getNotes());

        return transportRepository.save(existing);
    }

    @Override
    public void delete(Long id) {
        transportRepository.deleteById(id);
    }

}
