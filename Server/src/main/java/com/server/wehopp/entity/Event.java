package com.server.wehopp.entity;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Data
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "events")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String eventName;

    
    private String startDate;
    private String startTime;
    private String endDate;
    private String endTime;

    @Column(length = 1024)
    private String description;

    private String location;

    private String category;

    
    private String locationType;

    
    private Integer ticketPrice;

    
    private int capacityValue;

    private String organizerId; 
    private String organizer;

    private Instant createdAt;

    
    private Integer ticketsSold = 0;
    private Boolean isRegistered = false;
    private int availableTickets;

    
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imageData;

    private String status = "ACTIVE";
    private Instant cancelledAt;
    private Instant updatedAt;

    

}
