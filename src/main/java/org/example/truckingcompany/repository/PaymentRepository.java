package org.example.truckingcompany.repository;

import org.example.truckingcompany.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByTripId(Long tripId);

    List<Payment> findByPaymentStatus(String paymentStatus);
}
