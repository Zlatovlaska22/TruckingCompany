package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Payment;
import org.example.truckingcompany.repository.PaymentRepository;
import org.example.truckingcompany.service.PaymentService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository repository;

    @Override
    public List<Payment> getAll() {
        return repository.findAll();
    }

    @Override
    public Payment getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public List<Payment> getByTripId(Long tripId) {
        return repository.findByTripId(tripId);
    }

    @Override
    public Payment save(Payment payment) {
        return repository.save(payment);
    }

    @Override
    public Payment update(Long id, Payment payment) {
        Payment existing = getById(id);

        existing.setTripId(payment.getTripId());
        existing.setPaymentAmount(payment.getPaymentAmount());
        existing.setPaymentDate(payment.getPaymentDate());
        existing.setPaymentStatus(payment.getPaymentStatus());
        existing.setTransactionId(payment.getTransactionId());
        existing.setPaymentMethod(payment.getPaymentMethod());
        existing.setNotes(payment.getNotes());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
