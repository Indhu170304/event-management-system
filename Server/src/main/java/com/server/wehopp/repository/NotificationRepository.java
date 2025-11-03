package com.server.wehopp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.server.wehopp.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);
    // New helpers
    List<Notification> findByUserIdAndReadFalseOrderByCreatedAtDesc(String userId);
    long countByUserIdAndReadFalse(String userId);
    boolean existsByUserIdAndTypeAndLink(String userId, String type, String link);
    boolean existsByUserIdAndTypeAndEventId(String userId, String type, String eventId);
}
