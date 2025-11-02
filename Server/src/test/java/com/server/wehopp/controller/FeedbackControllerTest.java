package com.server.wehopp.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.server.wehopp.config.SecurityConfig;
import com.server.wehopp.dto.FeedbackRequestDTO;
import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Feedback;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.FeedbackService;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.util.JwtUtil;

@WebMvcTest(FeedbackController.class)
@Import(SecurityConfig.class)
public class FeedbackControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private FeedbackService feedbackService;

    @MockitoBean
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private User testUser;
    private Event testEvent;
    private Feedback feedback1;
    private FeedbackRequestDTO feedbackRequest;

    private final Long testUserId = 1L;
    private final Long testEventId = 50L;
    private final Long testFeedbackId = 200L;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(testUserId);
        testUser.setUsername("test-user");

        testEvent = new Event();
        testEvent.setId(testEventId);
        testEvent.setEventName("Test Event");

        feedbackRequest = new FeedbackRequestDTO();
        feedbackRequest.setUserId(testUserId);
        feedbackRequest.setEventId(testEventId);
        feedbackRequest.setRating(5);
        feedbackRequest.setComments("Great event!");

        feedback1 = new Feedback();
        feedback1.setId(testFeedbackId);
        feedback1.setUser(testUser);
        feedback1.setEvent(testEvent);
        feedback1.setRating(5);
        feedback1.setComments("Great event!");
        feedback1.setCreatedAt(Instant.now());
    }

    @Test
    @WithMockUser(roles = "USER")
    void testSubmitFeedback_asUser_shouldReturnOk() throws Exception {
        when(feedbackService.submitFeedback(any(FeedbackRequestDTO.class))).thenReturn(feedback1);

        mockMvc.perform(post("/feedback")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(feedbackRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(testFeedbackId.intValue())))
                .andExpect(jsonPath("$.rating", is(5)))
                .andExpect(jsonPath("$.comments", is("Great event!")));
    }

    @Test
    void testSubmitFeedback_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(post("/feedback")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(feedbackRequest)))
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testSubmitFeedback_userNotFound_shouldReturnBadRequest() throws Exception {
        when(feedbackService.submitFeedback(any(FeedbackRequestDTO.class)))
            .thenThrow(new IllegalArgumentException("User not found"));

        mockMvc.perform(post("/feedback")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(feedbackRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testGetEventFeedback_asUser_shouldReturnList() throws Exception {
        Feedback feedback2 = new Feedback(); 
        feedback2.setId(201L);
        feedback2.setRating(3);
        when(feedbackService.getFeedbackByEventId(testEventId)).thenReturn(List.of(feedback1, feedback2));

        mockMvc.perform(get("/feedback/event/{eventId}", testEventId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(testFeedbackId.intValue())))
                .andExpect(jsonPath("$[1].rating", is(3)));
    }

    @Test
    void testGetEventFeedback_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/feedback/event/{eventId}", testEventId))
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetEventFeedback_noFeedback_shouldReturnOkWithEmptyList() throws Exception {
        when(feedbackService.getFeedbackByEventId(testEventId)).thenReturn(List.of());

        mockMvc.perform(get("/feedback/event/{eventId}", testEventId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

}
