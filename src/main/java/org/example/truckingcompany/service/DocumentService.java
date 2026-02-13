package org.example.truckingcompany.service;

import org.example.truckingcompany.model.Document;

import java.util.List;

public interface DocumentService {

    List<Document> getAll();

    Document getById(Long id);

    Document save(Document document);

    Document update(Long id, Document document);

    void delete(Long id);
}
