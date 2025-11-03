package com.server.wehopp.dto;

import lombok.Data;

@Data
public class FeedbackRequestDTO {
    
    private Long userId;
    private Long eventId;
    private String comments;
    private int rating; 
}
