package org.example.truckingcompany.service;

import org.example.truckingcompany.model.Notification;

import java.util.List;

public interface NotificationService {

    List<Notification> getAll();

    Notification getById(Long id);

    List<Notification> getByUser(Long userId);

    Notification save(Notification notification);

    Notification markAsRead(Long id);

    void delete(Long id);
}
