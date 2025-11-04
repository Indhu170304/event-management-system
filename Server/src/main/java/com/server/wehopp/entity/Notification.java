package com.server.wehopp.entity;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;


@Data
@Entity
@Table(name = "notifications")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userId;

    private String type;

    @Column(nullable = false)
    private String title;

    @Column(length = 2048)
    private String message;

    private String link;

    @Column(name = "is_read", nullable = false)
    private Boolean read = false;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();


    private String eventId;

    // Getters & Setters
    // public Long getId() { return id; }
    // public void setId(Long id) { this.id = id; }

    // public String getUserId() { return userId; }
    // public void setUserId(String userId) { this.userId = userId; }

    // public String getType() { return type; }
    // public void setType(String type) { this.type = type; }

    // public String getTitle() { return title; }
    // public void setTitle(String title) { this.title = title; }

    // public String getMessage() { return message; }
    // public void setMessage(String message) { this.message = message; }

    // public String getLink() { return link; }
    // public void setLink(String link) { this.link = link; }

    // public Boolean getRead() { return read; }
    // public void setRead(Boolean read) { this.read = read; }

    // public Instant getCreatedAt() { return createdAt; }
    // public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
