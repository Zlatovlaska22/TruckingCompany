package org.example.truckingcompany.service;

import org.example.truckingcompany.model.Trip;

import java.util.List;

public interface TripService {

    List<Trip> getAll();

    List<Trip> getByDriverId(Integer driverId);

    Trip getById(Long id);

    Trip save(Trip trip);

    Trip update(Long id, Trip trip);

    void delete(Long id);
}
