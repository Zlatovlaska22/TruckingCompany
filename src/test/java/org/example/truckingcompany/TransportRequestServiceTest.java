package org.example.truckingcompany;

import org.example.truckingcompany.impl.TransportRequestServiceImpl;
import org.example.truckingcompany.model.TransportRequest;
import org.example.truckingcompany.model.TransportRequestStatus;
import org.example.truckingcompany.repository.TransportRequestRepository;
import org.example.truckingcompany.service.TransportRequestService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TransportRequestServiceTest {

    private TransportRequestRepository repository;
    private TransportRequestService service;

    @BeforeEach
    void setup() {
        repository = mock(TransportRequestRepository.class);
        service = new TransportRequestServiceImpl(repository);
    }

    // ---------- 1. GET ALL ----------
    @Test
    void testGetAll() {
        List<TransportRequest> requests = List.of(new TransportRequest(), new TransportRequest());
        when(repository.findAll()).thenReturn(requests);

        List<TransportRequest> result = service.getAll();

        assertEquals(2, result.size());
        verify(repository).findAll();
    }

    // ---------- 2. GET BY ID (SUCCESS) ----------
    @Test
    void testGetByIdSuccess() {
        TransportRequest request = new TransportRequest();
        request.setId(1L);

        when(repository.findById(1L)).thenReturn(Optional.of(request));

        TransportRequest result = service.getById(1L);

        assertEquals(1L, result.getId());
        verify(repository).findById(1L);
    }

    // ---------- 3. GET BY ID (NOT FOUND) ----------
    @Test
    void testGetByIdNotFound() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.getById(1L));
        verify(repository).findById(1L);
    }

    // ---------- 4. SAVE ----------
    @Test
    void testSave() {
        TransportRequest request = new TransportRequest();
        request.setTitle("Cargo 1");

        when(repository.save(request)).thenReturn(request);

        TransportRequest result = service.save(request);

        assertEquals("Cargo 1", result.getTitle());
        verify(repository).save(request);
    }

    // ---------- 5. UPDATE ----------
    @Test
    void testUpdate() {
        TransportRequest existing = new TransportRequest();
        existing.setId(1L);
        existing.setTitle("Old Title");

        TransportRequest updateData = new TransportRequest();
        updateData.setTitle("New Title");
        updateData.setClientId(5L);
        updateData.setCargoType("Electronics");
        updateData.setCargoWeight(BigDecimal.valueOf(1000));
        updateData.setPickupAddress("A Street");
        updateData.setDeliveryAddress("B Street");
        updateData.setPickupDate(LocalDateTime.now());
        updateData.setDeliveryDate(LocalDateTime.now().plusDays(2));
        updateData.setStatus(TransportRequestStatus.PENDING);
        updateData.setBudget(BigDecimal.valueOf(5000));


        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        TransportRequest result = service.update(1L, updateData);

        assertEquals("New Title", result.getTitle());
        assertEquals(5L, result.getClientId());
        assertEquals("Electronics", result.getCargoType());
        assertEquals(BigDecimal.valueOf(1000), result.getCargoWeight());
        assertEquals("A Street", result.getPickupAddress());
        assertEquals("B Street", result.getDeliveryAddress());
        assertEquals(TransportRequestStatus.PENDING, result.getStatus());
        assertEquals(BigDecimal.valueOf(5000), result.getBudget());

        verify(repository).findById(1L);
        verify(repository).save(existing);
    }

    // ---------- 6. DELETE ----------
    @Test
    void testDelete() {
        service.delete(10L);

        verify(repository).deleteById(10L);
    }

}
