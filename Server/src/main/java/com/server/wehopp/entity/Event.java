package com.server.wehopp.entity;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
@Table(name = "events")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String eventName;

    // Dates and times are kept as strings to match the React payload directly
    private String startDate;
    private String startTime;
    private String endDate;
    private String endTime;

    @Column(length = 1024)
    private String description;

    private String location;

    private String category;

    // Optional: "physical" or "virtual"
    private String locationType;

    // ticketPrice is an integer amount in INR (e.g., 499). Can be null for free events.
    private Integer ticketPrice;

    // capacityValue is null when unlimited
    private Integer capacityValue;

    private String organizerId; // changed from Long -> String
    private String organizer;

    private Instant createdAt;

    // Runtime fields used by UI
    private Integer ticketsSold = 0;
    private Boolean isRegistered = false;

    // Store base64 image or URL if provided
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imageData;

    // New cancellation fields
    // status: ACTIVE or CANCELLED
    private String status = "ACTIVE";
    private Instant cancelledAt;
    private Instant updatedAt; // new

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getLocationType() { return locationType; }
    public void setLocationType(String locationType) { this.locationType = locationType; }

    public Integer getTicketPrice() { return ticketPrice; }
    public void setTicketPrice(Integer ticketPrice) { this.ticketPrice = ticketPrice; }

    public Integer getCapacityValue() { return capacityValue; }
    public void setCapacityValue(Integer capacityValue) { this.capacityValue = capacityValue; }

    public String getOrganizerId() { return organizerId; }
    public void setOrganizerId(String organizerId) { this.organizerId = organizerId; }

    public String getOrganizer() { return organizer; }
    public void setOrganizer(String organizer) { this.organizer = organizer; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Integer getTicketsSold() { return ticketsSold; }
    public void setTicketsSold(Integer ticketsSold) { this.ticketsSold = ticketsSold; }

    public Boolean getIsRegistered() { return isRegistered; }
    public void setIsRegistered(Boolean isRegistered) { this.isRegistered = isRegistered; }

    public String getImageData() { return imageData; }
    public void setImageData(String imageData) { this.imageData = imageData; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(Instant cancelledAt) { this.cancelledAt = cancelledAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
