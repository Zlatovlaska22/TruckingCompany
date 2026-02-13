package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Trip;
import org.example.truckingcompany.repository.TripRepository;
import org.example.truckingcompany.service.TripService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TripServiceImpl implements TripService {

    private final TripRepository repository;

    @Override
    public List<Trip> getAll() {
        return repository.findAll();
    }

    @Override
    public List<Trip> getByDriverId(Integer driverId) {
        return repository.findByDriverId(driverId);
    }

    @Override
    public Trip getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
    }

    @Override
    public Trip save(Trip trip) {
        return repository.save(trip);
    }

    @Override
    public Trip update(Long id, Trip trip) {
        Trip existing = getById(id);

        existing.setRequestId(trip.getRequestId());
        existing.setTransportId(trip.getTransportId());
        existing.setActualStartTime(trip.getActualStartTime());
        existing.setActualEndTime(trip.getActualEndTime());
        existing.setDistanceKm(trip.getDistanceKm());
        existing.setFuelConsumed(trip.getFuelConsumed());
        existing.setStatus(trip.getStatus());
        existing.setRouteCoordinates(trip.getRouteCoordinates());
        existing.setNotes(trip.getNotes());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
