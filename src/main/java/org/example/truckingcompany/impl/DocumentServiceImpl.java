package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Document;
import org.example.truckingcompany.repository.DocumentRepository;
import org.example.truckingcompany.service.DocumentService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentServiceImpl implements DocumentService {

    private final DocumentRepository repository;

    @Override
    public List<Document> getAll() {
        return repository.findAll();
    }

    @Override
    public Document getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));
    }

    @Override
    public Document save(Document document) {
        return repository.save(document);
    }

    @Override
    public Document update(Long id, Document document) {
        Document existing = getById(id);

        existing.setDocumentNumber(document.getDocumentNumber());
        existing.setTripId(document.getTripId());
        existing.setType(document.getType());
        existing.setTitle(document.getTitle());
        existing.setFilePath(document.getFilePath());
        existing.setFileSize(document.getFileSize());
        existing.setMimeType(document.getMimeType());
        existing.setStatus(document.getStatus());
        existing.setSignedByClient(document.getSignedByClient());
        existing.setSignatureDate(document.getSignatureDate());
        existing.setCreatedBy(document.getCreatedBy());
        existing.setUpdatedAt(document.getUpdatedAt());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }

    public List<Document> findByTripId(Long tripId) {
        return repository.findByTripId(tripId);
    }
}
