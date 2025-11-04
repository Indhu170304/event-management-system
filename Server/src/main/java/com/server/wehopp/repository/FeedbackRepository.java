package com.server.wehopp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.server.wehopp.entity.Feedback;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    
    List<Feedback> findByEventId(Long eventId);

    boolean existsByEventId(Long eventId);

    boolean existsByUserIdAndEventId(Long userId, Long eventId);

    
}
