package org.example.truckingcompany.controller;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Trip;
import org.example.truckingcompany.service.TripService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trip")
@CrossOrigin(origins = "http://localhost:3001")
@RequiredArgsConstructor
public class TripController {

    private final TripService service;

    @GetMapping
    public List<Trip> getAll() {
        return service.getAll();
    }

    @GetMapping("/driver/{driverId}")
    public List<Trip> getByDriverId(@PathVariable Integer driverId) {
        return service.getByDriverId(driverId);
    }

    @GetMapping("/{id}")
    public Trip getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public Trip create(@RequestBody Trip trip) {
        return service.save(trip);
    }

    @PutMapping("/{id}")
    public Trip update(@PathVariable Long id,
                       @RequestBody Trip trip) {
        return service.update(id, trip);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
