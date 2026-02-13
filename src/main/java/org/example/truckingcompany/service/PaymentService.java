package org.example.truckingcompany.service;

import org.example.truckingcompany.model.Payment;

import java.util.List;

public interface PaymentService {

    List<Payment> getAll();

    Payment getById(Long id);

    Payment save(Payment payment);

    Payment update(Long id, Payment payment);

    List<Payment> getByTripId(Long tripId);

    void delete(Long id);
}
