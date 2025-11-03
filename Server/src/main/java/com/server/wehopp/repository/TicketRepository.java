package com.server.wehopp.repository;

import com.server.wehopp.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    
    List<Ticket> findByUserId(Long userId);
    
    List<Ticket> findByUserIdAndEventIdAndStatus(Long userId, Long eventId, String status);

    List<Ticket> findByEventId(Long eventId);
}