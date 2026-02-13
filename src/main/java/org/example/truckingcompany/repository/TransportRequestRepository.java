package org.example.truckingcompany.repository;

import org.example.truckingcompany.model.TransportRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransportRequestRepository extends JpaRepository<TransportRequest, Long> {

    List<TransportRequest> findByStatus(String status);

    List<TransportRequest> findByClientId(Long clientId);
}
