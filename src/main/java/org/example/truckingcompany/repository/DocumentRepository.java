package org.example.truckingcompany.repository;

import org.example.truckingcompany.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    List<Document> findByTripId(Long tripId);

    List<Document> findByType(String type);

    List<Document> findByStatus(String status);
}
