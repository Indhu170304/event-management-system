package com.server.wehopp.controller;

import java.net.URI;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.server.wehopp.entity.Notification;
import com.server.wehopp.service.NotificationService;

import io.swagger.v3.oas.annotations.Operation;

@RestController
@RequestMapping("/notifications")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    private static final Logger logger = LoggerFactory.getLogger(NotificationController.class);

    @Operation(summary = "List all notifications for an User", description = "Get all notifications for a user")
    @GetMapping
    public ResponseEntity<List<Notification>> getForUser(@RequestParam String userId) {
        logger.debug("List notifications userId={}", userId);
        return ResponseEntity.ok(notificationService.getForUser(userId));
    }

    @Operation(summary = "List unread notifications",description = "Get all unread notifications for a user")
    @GetMapping("/unread")
    public ResponseEntity<List<Notification>> getUnread(@RequestParam String userId) {
        logger.debug("List unread notifications userId={}", userId);
        return ResponseEntity.ok(notificationService.getUnreadForUser(userId));
    }

    @Operation(description = "Get the count of unread notifications for a user", summary = "unread notification count")
    @GetMapping("/unread/count")
    public ResponseEntity<Long> getUnreadCount(@RequestParam String userId) {
        logger.debug("Unread count userId={}", userId);
        return ResponseEntity.ok(notificationService.getUnreadCount(userId));
    }

    @Operation(summary = "Create notification", description = "Create a notification")
    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody Notification req) {
        Notification saved = notificationService.create(
            req.getUserId(),
            req.getType(),
            req.getTitle(),
            req.getMessage(),
            req.getLink()
            , req.getEventId()
        );
        logger.info("Created notification id={} userId={} type={}", saved.getId(), saved.getUserId(), saved.getType());
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(saved.getId())
                .toUri();
        return ResponseEntity.created(location).body(saved);
    }

    @Operation(summary = "Mark notification read", description = "Mark a notification as read")
    @PatchMapping("/{id}/read")
    public ResponseEntity<Notification> markRead(@PathVariable Long id) {
        logger.info("Mark notification read id={}", id);
        return ResponseEntity.ok(notificationService.markRead(id));
    }

    @Operation(description = "Mark all notifications as read for a user", summary = "Mark All Notifications read")
    @PostMapping("/mark-all-read")
    public ResponseEntity<Void> markAllRead(@RequestParam String userId) {
        logger.info("Mark all notifications read userId={}", userId);
        notificationService.markAllRead(userId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Delete notification", description = "Delete a notification by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Delete notification id={}", id);
        notificationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
