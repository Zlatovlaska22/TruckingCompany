package org.example.truckingcompany.impl;

import lombok.RequiredArgsConstructor;
import org.example.truckingcompany.model.Notification;
import org.example.truckingcompany.model.NotificationStatus;
import org.example.truckingcompany.repository.NotificationRepository;
import org.example.truckingcompany.service.NotificationService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    @Override
    public List<Notification> getAll() {
        return repository.findAll();
    }

    @Override
    public Notification getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
    }

    @Override
    public List<Notification> getByUser(Long userId) {
        return repository.findByUserId(userId);
    }

    @Override
    public Notification save(Notification notification) {
        return repository.save(notification);
    }

    @Override
    public Notification markAsRead(Long id) {
        Notification notif = getById(id);
        notif.setStatus(NotificationStatus.READ);
        return repository.save(notif);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
