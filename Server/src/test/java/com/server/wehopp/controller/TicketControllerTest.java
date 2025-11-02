package com.server.wehopp.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
import com.server.wehopp.dto.TicketRequestDTO;
import com.server.wehopp.entity.Event;
import com.server.wehopp.entity.Ticket;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.service.TicketService;
import com.server.wehopp.util.JwtUtil;

@WebMvcTest(TicketController.class)
@Import(SecurityConfig.class)
public class TicketControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TicketService ticketService;

    @MockitoBean
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Ticket ticket1;
    private Ticket ticket2;
    private TicketRequestDTO ticketRequest;
    private User testUser;
    private Event testEvent;

    private final Long testUserId = 1L;
    private final Long testEventId = 50L;
    private final Long testTicketId = 100L;
    private final Long testTicketId2 = 101L;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(testUserId);
        testUser.setUsername("test-user");

        testEvent = new Event();
        testEvent.setId(testEventId);
        testEvent.setEventName("Test Event");

        ticket1 = new Ticket();
        ticket1.setId(testTicketId);
        ticket1.setUser(testUser); 
        ticket1.setEvent(testEvent); 
        ticket1.setStatus("Confirmed");
        ticket1.setBookingDate(Instant.now());

        ticket2 = new Ticket();
        ticket2.setId(testTicketId2);
        ticket2.setUser(testUser);
        ticket2.setEvent(testEvent);
        ticket2.setStatus("Confirmed");
        ticket2.setBookingDate(Instant.now());

        ticketRequest = new TicketRequestDTO();
        ticketRequest.setEventId(testEventId);
        ticketRequest.setQuantity(2);
    }

    @Test
    @WithMockUser(roles = "USER")
    void testBookTickets_asUser_shouldReturnCreated() throws Exception {
        List<Ticket> bookedTickets = List.of(ticket1, ticket2);
        when(ticketService.createTicket(eq(testUserId), eq(testEventId), eq(2))).thenReturn(bookedTickets);


        mockMvc.perform(post("/users/{userId}/tickets", testUserId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(ticketRequest)))
                .andExpect(status().isCreated()) 
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(testTicketId.intValue())))
                .andExpect(jsonPath("$[0].status", is("Confirmed")))
                .andExpect(jsonPath("$[1].id", is(testTicketId2.intValue())))
                .andExpect(jsonPath("$[1].status", is("Confirmed")));
    }

    @Test
    void testCreateTicket_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(post("/users/{userId}/tickets", testUserId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(ticketRequest)))
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetTickets_asUser_shouldReturnList() throws Exception {
        when(ticketService.getTicketsByUserId(testUserId)).thenReturn(List.of(ticket1));

        mockMvc.perform(get("/users/{userId}/tickets", testUserId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(testTicketId.intValue())));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetTickets_withParams_shouldCallCorrectServiceMethod() throws Exception {
        when(ticketService.getTicketsByUserAndEventAndStatus(testUserId, testEventId, "Confirmed"))
            .thenReturn(List.of(ticket1));

        mockMvc.perform(get("/users/{userId}/tickets", testUserId)
                .param("eventId", testEventId.toString())
                .param("status", "Confirmed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testCancelTicket_asUser_shouldReturnCancelledTicket() throws Exception {
        
        ticket1.setStatus("Cancelled"); // This is what we expect back
        when(ticketService.cancelTicket(eq(testTicketId), eq(testUserId))).thenReturn(ticket1);
        mockMvc.perform(patch("/users/{userId}/tickets/{ticketId}/cancel", testUserId, testTicketId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("Cancelled")));
    }
}
