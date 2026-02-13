package org.example.truckingcompany;

import org.example.truckingcompany.impl.TransportServiceImpl;
import org.example.truckingcompany.model.FuelType;
import org.example.truckingcompany.model.Transport;
import org.example.truckingcompany.model.TransportStatus;
import org.example.truckingcompany.model.TransportType;
import org.example.truckingcompany.repository.TransportRepository;
import org.example.truckingcompany.service.TransportService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TransportServiceTest {

    private TransportRepository repository;
    private TransportService service;

    @BeforeEach
    void setup() {
        repository = mock(TransportRepository.class);
        service = new TransportServiceImpl(repository);
    }

    // ---------- 1. GET ALL ----------
    @Test
    void testGetAll() {
        List<Transport> transports = List.of(new Transport(), new Transport());
        when(repository.findAll()).thenReturn(transports);

        List<Transport> result = service.getAll();

        assertEquals(2, result.size());
        verify(repository).findAll();
    }

    // ---------- 2. GET BY DRIVER ID ----------
    @Test
    void testGetByDriverId() {
        List<Transport> transports = List.of(new Transport());
        when(repository.findByDriverId(7)).thenReturn(transports);

        List<Transport> result = service.getByDriverId(7);

        assertEquals(1, result.size());
        verify(repository).findByDriverId(7);
    }

    // ---------- 3. GET BY ID (SUCCESS) ----------
    @Test
    void testGetByIdSuccess() {
        Transport transport = new Transport();
        transport.setId(10L);

        when(repository.findById(10L)).thenReturn(Optional.of(transport));

        Transport result = service.getById(10L);

        assertEquals(10L, result.getId());
        verify(repository).findById(10L);
    }

    // ---------- 4. GET BY ID (NOT FOUND) ----------
    @Test
    void testGetByIdNotFound() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.getById(1L));
        verify(repository).findById(1L);
    }

    // ---------- 5. GET DRIVER TRANSPORT ----------
    @Test
    void testGetDriverTransport() {
        Transport transport = new Transport();
        transport.setId(3L);
        transport.setDriverId(5);

        when(repository.findByDriverIdAndId(5, 3L)).thenReturn(Optional.of(transport));

        Transport result = service.getDriverTransport(5, 3L);

        assertEquals(3L, result.getId());
        assertEquals(5, result.getDriverId());
        verify(repository).findByDriverIdAndId(5, 3L);
    }

    // ---------- 6. SAVE ----------
    @Test
    void testSave() {
        Transport transport = new Transport();
        transport.setModel("Volvo");

        when(repository.save(transport)).thenReturn(transport);

        Transport result = service.save(transport);

        assertEquals("Volvo", result.getModel());
        verify(repository).save(transport);
    }

    // ---------- 7. UPDATE ----------
    @Test
    void testUpdate() {
        Transport existing = new Transport();
        existing.setId(1L);
        existing.setModel("Old");
        existing.setDriverId(1);

        Transport updateData = new Transport();
        updateData.setModel("New");
        updateData.setYear(2020);
        updateData.setDriverId(99);
        updateData.setCapacity(BigDecimal.valueOf(5000.0));
        updateData.setFuelType(FuelType.DIESEL);
        updateData.setStatus(TransportStatus.AVAILABLE);
        updateData.setType(TransportType.TRUCK);
        updateData.setLicensePlate("AA1234BB");
        updateData.setNotes("Updated");

        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        Transport result = service.update(1L, updateData);

        assertEquals("New", result.getModel());
        assertEquals(2020, result.getYear());
        assertEquals(FuelType.DIESEL, result.getFuelType());
        assertEquals(TransportType.TRUCK, result.getType());
        assertEquals(TransportStatus.AVAILABLE, result.getStatus());
        assertEquals("AA1234BB", result.getLicensePlate());
        assertEquals("Updated", result.getNotes());
        assertEquals(99, result.getDriverId());

        verify(repository).findById(1L);
        verify(repository).save(existing);
    }


    // ---------- 8. DELETE ----------
    @Test
    void testDelete() {
        service.delete(15L);

        verify(repository).deleteById(15L);
    }
}
