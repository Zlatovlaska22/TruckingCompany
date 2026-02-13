package org.example.truckingcompany.controller;
import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Transport;
import org.example.truckingcompany.service.TransportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transport")
@CrossOrigin(origins = "http://localhost:3001") // для React
@RequiredArgsConstructor
public class TransportController {

    private final TransportService transportService;

    @GetMapping
    public List<Transport> getAll() {
        return transportService.getAll();
    }

    @GetMapping("/{id}")
    public Transport getById(@PathVariable Long id) {
        return transportService.getById(id);
    }

    @GetMapping("/driver/{driverId}")
    public List<Transport> getByDriverId(@PathVariable Integer driverId) {
        return transportService.getByDriverId(driverId);
    }

    @PostMapping
    public Transport create(@RequestBody Transport transport) {
        return transportService.save(transport);
    }

    @PutMapping("/{id}")
    public Transport update(@PathVariable Long id,
                            @RequestBody Transport transport) {
        return transportService.update(id, transport);
    }


    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        System.out.println("DELETE: " + id);
        transportService.delete(id);
    }

}