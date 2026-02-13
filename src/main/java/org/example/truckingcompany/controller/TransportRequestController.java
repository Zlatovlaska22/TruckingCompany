package org.example.truckingcompany.controller;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.TransportRequest;
import org.example.truckingcompany.service.TransportRequestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transport-request")
@CrossOrigin(origins = "http://localhost:3001")
@RequiredArgsConstructor
public class TransportRequestController {

    private final TransportRequestService service;

    @GetMapping
    public List<TransportRequest> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public TransportRequest getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public TransportRequest create(@RequestBody TransportRequest transportRequest) {
        return service.save(transportRequest);
    }

    @GetMapping("/client/{clientId}")
    public List<TransportRequest> getByClientId(@PathVariable Long clientId) {
        return service.getByClientId(clientId);
    }

    @PutMapping("/{id}")
    public TransportRequest update(@PathVariable Long id,
                                   @RequestBody TransportRequest transportRequest) {
        return service.update(id, transportRequest);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
