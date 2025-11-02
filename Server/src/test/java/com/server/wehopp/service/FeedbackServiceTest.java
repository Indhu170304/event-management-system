package com.server.wehopp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.annotation.Description;

import com.server.wehopp.dto.FeedbackRequestDTO;
import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Feedback;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.repository.FeedbackRepository;
import com.server.wehopp.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class FeedbackServiceTest {

    @Mock 
    private FeedbackRepository feedbackRepository;
    @Mock
    private EventRepository eventRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private FeedbackService feedbackService;

    @Captor 
    private ArgumentCaptor<Feedback> feedbackArgumentCaptor;

    private User sampleUser;
    private Event sampleEvent;
    private FeedbackRequestDTO feedbackRequest;
    private Feedback sampleFeedback;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(1L);
        sampleUser.setEmail("user@example.com");

        sampleEvent = new Event();
        sampleEvent.setId(10L);
        sampleEvent.setEventName("Test Event");

        feedbackRequest = new FeedbackRequestDTO();
        feedbackRequest.setUserId(sampleUser.getId());
        feedbackRequest.setEventId(sampleEvent.getId());
        feedbackRequest.setRating(4);
        feedbackRequest.setComments("Good event!");

        sampleFeedback = new Feedback();
        sampleFeedback.setId(100L);
        sampleFeedback.setUser(sampleUser);
        sampleFeedback.setEvent(sampleEvent);
        sampleFeedback.setRating(4);
        sampleFeedback.setComments("Good event!");
        sampleFeedback.setCreatedAt(Instant.now());
    }

    @Nested
    @Description("submit feedback tests")
    public class submitFeedbackTests
    {
        @Test
        void submitFeedback_Success()
        {
            when(userRepository.findById(feedbackRequest.getUserId())).thenReturn(Optional.of(sampleUser));
            when(eventRepository.findById(feedbackRequest.getEventId())).thenReturn(Optional.of(sampleEvent));

            when(feedbackRepository.save(any(Feedback.class))).thenAnswer(invocation -> {
                Feedback feedbackToSave = invocation.getArgument(0);
                feedbackToSave.setId(101L);
                assertNotNull(feedbackToSave.getCreatedAt());
                return feedbackToSave;
            });

            Feedback savedFeedback = feedbackService.submitFeedback(feedbackRequest);

            assertNotNull(savedFeedback);
            assertEquals(sampleUser, savedFeedback.getUser());
            assertEquals(sampleEvent, savedFeedback.getEvent());
            assertEquals(savedFeedback.getRating(), feedbackRequest.getRating());
            assertEquals(savedFeedback.getComments(), feedbackRequest.getComments());

            verify(userRepository).findById(feedbackRequest.getUserId());
            verify(eventRepository).findById(feedbackRequest.getEventId());
            verify(feedbackRepository).save(feedbackArgumentCaptor.capture());

            Feedback capturedFeedback = feedbackArgumentCaptor.getValue();
            assertEquals(sampleUser, capturedFeedback.getUser());
            assertEquals(sampleEvent, capturedFeedback.getEvent());
            assertEquals(4, capturedFeedback.getRating());
        }

        @Test
        void submitFeedback_UserNotFound_ThrowsException() {

            when(userRepository.findById(feedbackRequest.getUserId())).thenReturn(Optional.empty());

            IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
                feedbackService.submitFeedback(feedbackRequest);
            });

            assertEquals("User not found", exception.getMessage());
            verify(userRepository).findById(feedbackRequest.getUserId());
            verify(eventRepository, never()).findById(anyLong()); 
            verify(feedbackRepository, never()).save(any(Feedback.class));
        }

        @Test
        void submitFeedback_EventNotFound_ThrowsException() {
            // Arrange
            when(userRepository.findById(feedbackRequest.getUserId())).thenReturn(Optional.of(sampleUser));
            when(eventRepository.findById(feedbackRequest.getEventId())).thenReturn(Optional.empty());

            // Act & Assert
            IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
                feedbackService.submitFeedback(feedbackRequest);
            });

            assertEquals("Event not found", exception.getMessage());
            verify(userRepository).findById(feedbackRequest.getUserId());
            verify(eventRepository).findById(feedbackRequest.getEventId());
            verify(feedbackRepository, never()).save(any(Feedback.class)); // Verify save not called
        }
    }

    @Nested
    @DisplayName("Get Feedback By EventId Tests")
    public class GetFeedbackByEventIdTests {
        @Test
        void getFeedbackByEventId_FeedbackExists_ReturnsList() {
  
            List<Feedback> feedbackList = Collections.singletonList(sampleFeedback);
            when(feedbackRepository.findByEventId(sampleEvent.getId())).thenReturn(feedbackList);

            List<Feedback> result = feedbackService.getFeedbackByEventId(sampleEvent.getId());

            assertNotNull(result);
            assertEquals(1, result.size());
            assertTrue(result.contains(sampleFeedback));
            verify(feedbackRepository).findByEventId(sampleEvent.getId());
        }

        @Test
        void getFeedbackByEventId_NoFeedback_ReturnsEmptyList() {

            when(feedbackRepository.findByEventId(sampleEvent.getId())).thenReturn(Collections.emptyList());

            List<Feedback> result = feedbackService.getFeedbackByEventId(sampleEvent.getId());

            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(feedbackRepository).findByEventId(sampleEvent.getId());
        }
    }

    @Nested
    @Description("has any feedback tests")
    public class hasAnyFeedback_NotExists_ReturnsFalse{

        @Test
        void hasAnyFeedback_Exists_ReturnsTrue() {
 
            when(feedbackRepository.existsByEventId(sampleEvent.getId())).thenReturn(true);

            boolean result = feedbackService.hasAnyFeedback(sampleEvent.getId());


            assertTrue(result);
            verify(feedbackRepository).existsByEventId(sampleEvent.getId());
        }


        @Test
        void hasAnyFeedback_notExists_ReturnsFalse() {

            when(feedbackRepository.existsByEventId(sampleEvent.getId())).thenReturn(false);

            boolean result = feedbackService.hasAnyFeedback(sampleEvent.getId());

            assertFalse(result);
            verify(feedbackRepository).existsByEventId(sampleEvent.getId());
        }
    }
    
}
