package com.server.wehopp.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.server.wehopp.dto.FeedbackRequestDTO;
import com.server.wehopp.entity.Feedback;
import com.server.wehopp.service.FeedbackService;

import io.swagger.v3.oas.annotations.Operation;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/feedback")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FeedbackController {
    
    @Autowired
    private FeedbackService feedbackService;

    private static final Logger logger = LoggerFactory.getLogger(FeedbackController.class);

    @Operation(summary = "Submit feedback", description = "Submit feedback for an event")
    @PostMapping()
    public ResponseEntity<Feedback> submitFeedback(@RequestBody FeedbackRequestDTO f)
    {
        logger.warn("Feedback submitted for Event Id : {}", f.getEventId());
        Feedback feedback = feedbackService.submitFeedback(f);
        return ResponseEntity.ok(feedback);
    }

    @Operation(summary = "List feedback for event", description = "Get all feedback for a specific event")
    @GetMapping("/event/{eventId}")
    public ResponseEntity<List<Feedback>> getEventFeedback(@PathVariable Long eventId)
    {
        List<Feedback> feedbackList = feedbackService.getFeedbackByEventId(eventId);
        return ResponseEntity.ok(feedbackList);
    }

    
    
}
