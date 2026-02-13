package org.example.truckingcompany;

import org.example.truckingcompany.impl.TripServiceImpl;
import org.example.truckingcompany.model.Trip;
import org.example.truckingcompany.model.TripStatus;
import org.example.truckingcompany.repository.TripRepository;
import org.example.truckingcompany.service.TripService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TripServiceTest {

    private TripRepository repository;
    private TripService service;

    @BeforeEach
    void setup() {
        repository = mock(TripRepository.class);
        service = new TripServiceImpl(repository);
    }

    // ---------- 1. GET ALL ----------
    @Test
    void testGetAll() {
        List<Trip> trips = List.of(new Trip(), new Trip());

        when(repository.findAll()).thenReturn(trips);

        List<Trip> result = service.getAll();

        assertEquals(2, result.size());
        verify(repository).findAll();
    }

    // ---------- 2. GET BY DRIVER ID ----------
    @Test
    void testGetByDriverId() {
        List<Trip> trips = List.of(new Trip());
        when(repository.findByDriverId(10)).thenReturn(trips);

        List<Trip> result = service.getByDriverId(10);

        assertEquals(1, result.size());
        verify(repository).findByDriverId(10);
    }

    // ---------- 3. GET BY ID (SUCCESS) ----------
    @Test
    void testGetByIdSuccess() {
        Trip trip = new Trip();
        trip.setId(1L);

        when(repository.findById(1L)).thenReturn(Optional.of(trip));

        Trip result = service.getById(1L);

        assertEquals(1L, result.getId());
        verify(repository).findById(1L);
    }

    // ---------- 4. GET BY ID (NOT FOUND) ----------
    @Test
    void testGetByIdNotFound() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.getById(1L));
        verify(repository).findById(1L);
    }

    // ---------- 5. SAVE ----------
    @Test
    void testSave() {
        Trip trip = new Trip();
        trip.setRequestId(100L);

        when(repository.save(trip)).thenReturn(trip);

        Trip result = service.save(trip);

        assertEquals(100L, result.getRequestId());
        verify(repository).save(trip);
    }

    // ---------- 6. UPDATE ----------
    @Test
    void testUpdate() {
        Trip existing = new Trip(
                1L,         // id
                10L,        // requestId
                20L,        // transportId
                LocalDateTime.now(),
                LocalDateTime.now(),
                BigDecimal.ONE,
                BigDecimal.ONE,
                TripStatus.SCHEDULED,
                "old",
                "old notes"
        );

        Trip updateData = new Trip(
                null,
                99L,
                88L,
                LocalDateTime.now(),
                LocalDateTime.now(),
                new BigDecimal("123.45"),
                new BigDecimal("5.55"),
                TripStatus.COMPLETED,
                "new coords",
                "new notes"
        );

        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        Trip updated = service.update(1L, updateData);

        assertEquals(99L, updated.getRequestId());
        assertEquals(88L, updated.getTransportId());
        assertEquals(TripStatus.COMPLETED, updated.getStatus());
        assertEquals("new coords", updated.getRouteCoordinates());
        assertEquals("new notes", updated.getNotes());

        verify(repository).findById(1L);
        verify(repository).save(existing);
    }

    // ---------- 7. DELETE ----------
    @Test
    void testDelete() {
        service.delete(5L);

        verify(repository).deleteById(5L);
    }
}
