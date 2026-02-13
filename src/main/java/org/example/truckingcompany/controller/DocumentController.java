package org.example.truckingcompany.controller;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Document;
import org.example.truckingcompany.model.DocumentType;
import org.example.truckingcompany.model.DocumentStatus;
import org.example.truckingcompany.service.DocumentService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/document")
@CrossOrigin(origins = "http://localhost:3001")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService service;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    @GetMapping
    public List<Document> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Document getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/trip/{tripId}")
    public List<Document> getByTripId(@PathVariable Long tripId) {
        return service.getAll().stream()
                .filter(document -> document.getTripId().equals(tripId))
                .toList();
    }

    @PostMapping
    public Document create(@RequestBody Document document) {
        return service.save(document);
    }

    @PostMapping("/upload")
    public ResponseEntity<Document> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentNumber") String documentNumber,
            @RequestParam("tripId") Long tripId,
            @RequestParam("type") String type,
            @RequestParam("title") String title,
            @RequestParam("createdBy") Long createdBy) throws IOException {

        // Создаем директорию если не существует
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Генерируем уникальное имя файла
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null ?
                originalFilename.substring(originalFilename.lastIndexOf(".")) : ".bin";
        String fileName = UUID.randomUUID().toString() + fileExtension;

        // Сохраняем файл
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Создаем объект документа
        Document document = new Document();
        document.setDocumentNumber(documentNumber);
        document.setTripId(tripId);
        document.setType(DocumentType.valueOf(type));
        document.setTitle(title);
        document.setFilePath("/uploads/" + fileName); // Относительный путь для фронтенда
        document.setFileSize((int) file.getSize());
        document.setMimeType(file.getContentType());
        document.setStatus(DocumentStatus.PENDING_SIGNATURE);
        document.setSignedByClient(false);
        document.setCreatedBy(createdBy);
        document.setCreatedAt(LocalDateTime.now());
        document.setUpdatedAt(LocalDateTime.now());

        Document savedDocument = service.save(document);
        return ResponseEntity.ok(savedDocument);
    }

    @PostMapping("/create-without-file")
    public ResponseEntity<Document> createWithoutFile(
            @RequestParam("documentNumber") String documentNumber,
            @RequestParam("tripId") Long tripId,
            @RequestParam("type") String type,
            @RequestParam("title") String title,
            @RequestParam("createdBy") Long createdBy) {

        Document document = new Document();
        document.setDocumentNumber(documentNumber);
        document.setTripId(tripId);
        document.setType(DocumentType.valueOf(type));
        document.setTitle(title);
        document.setFilePath(null);
        document.setFileSize(0);
        document.setMimeType(null);
        document.setStatus(DocumentStatus.PENDING_SIGNATURE);
        document.setSignedByClient(false);
        document.setCreatedBy(createdBy);
        document.setCreatedAt(LocalDateTime.now());
        document.setUpdatedAt(LocalDateTime.now());

        Document savedDocument = service.save(document);
        return ResponseEntity.ok(savedDocument);
    }

    @PutMapping("/{id}")
    public Document update(@PathVariable Long id,
                           @RequestBody Document document) {
        return service.update(id, document);
    }

    @PutMapping("/{id}/status")
    public Document updateStatus(
            @PathVariable Long id,
            @RequestParam("status") String status,
            @RequestParam(value = "signedByClient", required = false) Boolean signedByClient) {

        Document document = service.getById(id);
        document.setStatus(DocumentStatus.valueOf(status));

        if (signedByClient != null) {
            document.setSignedByClient(signedByClient);
        }

        if (status.equals("SIGNED")) {
            document.setSignatureDate(LocalDateTime.now());
        }

        document.setUpdatedAt(LocalDateTime.now());
        return service.update(id, document);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}