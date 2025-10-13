package com.server.wehopp.controller;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.server.wehopp.dto.TicketRequestDTO;
import com.server.wehopp.entity.Ticket;
import com.server.wehopp.service.TicketService;

import java.util.List;

@RestController
@RequestMapping("/users/{userId}/tickets")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TicketController {

    @Autowired 
    private TicketService ticketService;

    @PostMapping
    public ResponseEntity<Ticket> createTicket(@PathVariable Long userId, @RequestBody TicketRequestDTO request) {
        Ticket newTicket = ticketService.createTicket(userId, request.getEventId());
        return new ResponseEntity<>(newTicket, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Ticket>> getTickets(
            @PathVariable Long userId,
            @RequestParam(required = false) Long eventId,
            @RequestParam(required = false) String status) {
        
        List<Ticket> tickets;
        if (eventId != null && status != null) {
            tickets = ticketService.getTicketsByUserAndEventAndStatus(userId, eventId, status);
        } else {
            tickets = ticketService.getTicketsByUserId(userId);
        }
        return ResponseEntity.ok(tickets);
    }

    @PatchMapping("/{ticketId}/cancel")
    public ResponseEntity<Ticket> cancelTicket(@PathVariable Long userId, @PathVariable Long ticketId) {
        Ticket cancelledTicket = ticketService.cancelTicket(ticketId, userId);
        return ResponseEntity.ok(cancelledTicket);
    }
}