package com.server.wehopp.service;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.repository.FeedbackRepository;
import com.server.wehopp.repository.UserRepository;
import com.server.wehopp.dto.FeedbackRequestDTO;
import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Feedback;
import com.server.wehopp.entity.User;


@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;

    private static final Logger logger = LoggerFactory.getLogger(FeedbackService.class);

    public Feedback submitFeedback(FeedbackRequestDTO request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(()-> new IllegalArgumentException("User not found"));
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(()-> new IllegalArgumentException("Event not found"));
        Feedback feedback = new Feedback();
        feedback.setUser(user);
        feedback.setEvent(event);
        feedback.setRating(request.getRating());
        feedback.setComments(request.getComments());
        feedback.setCreatedAt(Instant.now());

        Feedback saved = feedbackRepository.save(feedback);
        logger.info("Feedback submitted id={} eventId={} userId={} rating={}", saved.getId(), request.getEventId(), request.getUserId(), request.getRating());
        return saved;
    }

    public List<Feedback> getFeedbackByEventId(Long eventId) {
        return feedbackRepository.findByEventId(eventId);
    }

    public boolean hasAnyFeedback(Long eventId) {
        return feedbackRepository.existsByEventId(eventId);
    }

    public boolean hasFeedback(Long userId, Long eventId) {
        return feedbackRepository.existsByUserIdAndEventId(userId, eventId);
    }
}
