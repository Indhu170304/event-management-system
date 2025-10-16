package com.server.wehopp.service;

import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Ticket;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.repository.TicketRepository;
import com.server.wehopp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TicketService {

    @Autowired private TicketRepository ticketRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EventRepository eventRepository;

    @Transactional
    public Ticket createTicket(Long userId, Long eventId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found"));
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new EntityNotFoundException("Event not found"));

        // Business Rule: Prevent booking a confirmed ticket twice

        // Business Rule: Check if the event is sold out
        
        if(event.getStatus() != null && "CANCELLED".equals(event.getStatus())) {
            throw new IllegalStateException("Cannot book ticket for a cancelled event.");
        }

        // if (event.getTicketsSold() >= event.getCapacityValue()) {
        //     throw new IllegalStateException("Event is sold out.");
        // }

        Ticket ticket = new Ticket();
        ticket.setUser(user);
        ticket.setEvent(event);
        ticket.setBookingDate(Instant.now());
        ticket.setStatus("Confirmed");
        
        event.setTicketsSold(event.getTicketsSold() + 1);
        eventRepository.save(event);

        return ticketRepository.save(ticket);
    }
    
    @Transactional
    public Ticket cancelTicket(Long ticketId, Long userId) {
        Ticket ticket = ticketRepository.findById(ticketId).orElseThrow(() -> new EntityNotFoundException("Ticket not found"));

        // Security Check: Ensure the user owns this ticket
        if (!ticket.getUser().getId().equals(userId)) {
            throw new SecurityException("User is not authorized to cancel this ticket.");
        }
        
        // Business Rule: Do nothing if already cancelled
        if ("Cancelled".equals(ticket.getStatus())) {
            return ticket;
        }

        ticket.setStatus("Cancelled");

        Event event = ticket.getEvent();
        event.setTicketsSold(Math.max(0, event.getTicketsSold() - 1));
        eventRepository.save(event);

        return ticketRepository.save(ticket);
    }

    public List<Ticket> getTicketsByUserId(Long userId) {
        return ticketRepository.findByUserId(userId);
    }
    
    public List<Ticket> getTicketsByUserAndEventAndStatus(Long userId, Long eventId, String status) {
        return ticketRepository.findByUserIdAndEventIdAndStatus(userId, eventId, status);
    }

    public List<String> findUserIdsByEventId(Long eventId) {
        return ticketRepository.findByEventId(eventId)
                .stream()
                .map(ticket -> ticket.getUser().getId()) // Get the User object from the ticket, then its ID
                .distinct() 
                .map(String::valueOf)// Ensure each user ID appears only once
                .collect(Collectors.toList());
    }
}