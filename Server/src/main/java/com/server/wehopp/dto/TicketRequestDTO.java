package com.server.wehopp.dto;

import lombok.Data;

@Data
public class TicketRequestDTO {
    private Long userId;
    private Long eventId;
    private Integer quantity;

}