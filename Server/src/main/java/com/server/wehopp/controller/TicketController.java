package com.server.wehopp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.server.wehopp.dto.TicketRequestDTO;
import com.server.wehopp.entity.Ticket;
import com.server.wehopp.service.TicketService;

import io.swagger.v3.oas.annotations.Operation;

import java.util.List;

@RestController
@RequestMapping("/users/{userId}/tickets")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TicketController {

    @Autowired 
    private TicketService ticketService;

    private Logger logger = LoggerFactory.getLogger(TicketController.class);

    @Operation(summary = "Book ticket", description = "Create a ticket for an event")
    @PostMapping
    public ResponseEntity<List<Ticket>> createTicket(@PathVariable Long userId, @RequestBody TicketRequestDTO request) {
        Integer quantity = request.getQuantity();
        logger.info("Create ticket(s) userId={} eventId={} quantity={}", userId, request.getEventId(), quantity);
        List<Ticket> newTickets = ticketService.createTicket(userId, request.getEventId(), quantity);
        return new ResponseEntity<>(newTickets, HttpStatus.CREATED);
    }

    @Operation(summary = "List user tickets", description = "Get all tickets for a user")
    @GetMapping
    public ResponseEntity<List<Ticket>> getTickets(
            @PathVariable Long userId,
            @RequestParam(required = false) Long eventId,
            @RequestParam(required = false) String status) {
        
        logger.debug("List tickets userId={} eventId={} status={}", userId, eventId, status);
        List<Ticket> tickets;
        if (eventId != null && status != null) {
            tickets = ticketService.getTicketsByUserAndEventAndStatus(userId, eventId, status);
        } else {
            tickets = ticketService.getTicketsByUserId(userId);
        }
        return ResponseEntity.ok(tickets);
    }

    @Operation(summary = "Cancel ticket", description = "Cancel a ticket by ID")
    @PatchMapping("/{ticketId}/cancel")
    public ResponseEntity<Ticket> cancelTicket(@PathVariable Long userId, @PathVariable Long ticketId) {
        logger.warn("Cancel ticket ticketId={} userId={}", ticketId, userId);
        Ticket cancelledTicket = ticketService.cancelTicket(ticketId, userId);
        return ResponseEntity.ok(cancelledTicket);
    }
}