package com.server.wehopp.controller;

import java.util.List;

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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/feedback")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class FeedbackController {
    
    @Autowired
    private FeedbackService feedbackService;

    @PostMapping()
    public ResponseEntity<Feedback> submitFeedback(@RequestBody FeedbackRequestDTO f)
    {
        Feedback feedback = feedbackService.submitFeedback(f);
        return ResponseEntity.ok(feedback);
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<List<Feedback>> getEventFeedback(@PathVariable Long eventId)
    {
        List<Feedback> feedbackList = feedbackService.getFeedbackByEventId(eventId);
        return ResponseEntity.ok(feedbackList);
    }

    
    
}
