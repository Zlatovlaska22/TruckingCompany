package org.example.truckingcompany.controller;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.VehicleInspectionInsurance;
import org.example.truckingcompany.service.VehicleInspectionInsuranceService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicle-inspection-insurance")
@CrossOrigin(origins = "http://localhost:3001")
@RequiredArgsConstructor
public class VehicleInspectionInsuranceController {

    private final VehicleInspectionInsuranceService service;

    @GetMapping
    public List<VehicleInspectionInsurance> getAll() {
        return service.getAll();
    }

    @GetMapping("/transport/{transportId}")
    public List<VehicleInspectionInsurance> getByTransportId(@PathVariable Long transportId) {
        return service.getByTransportId(transportId);
    }

    @GetMapping("/transport/{transportId}/latest")
    public VehicleInspectionInsurance getLatestByTransportId(@PathVariable Long transportId) {
        return service.getLatestByTransportId(transportId);
    }

    @GetMapping("/{id}")
    public VehicleInspectionInsurance getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public VehicleInspectionInsurance create(
            @RequestBody VehicleInspectionInsurance entity) {
        return service.save(entity);
    }

    @PutMapping("/{id}")
    public VehicleInspectionInsurance update(
            @PathVariable Long id,
            @RequestBody VehicleInspectionInsurance entity) {
        return service.update(id, entity);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}