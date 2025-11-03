package com.server.wehopp.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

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
import com.server.wehopp.entity.Event;
import com.server.wehopp.service.EventService;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.util.JwtUtil;

@WebMvcTest(EventController.class)
@Import(SecurityConfig.class)
public class EventControllerTest {
    
    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EventService eventService;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean 
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Event event1;
    private Event event2;

    @BeforeEach
    void setUp() {
        event1 = new Event();
        event1.setId(1L);
        event1.setEventName("Spring Boot Conference");
        event1.setOrganizer("TechEvents");
        event1.setOrganizerId("org123");
        event1.setCreatedAt(Instant.now());
        event1.setStatus("ACTIVE");

        event2 = new Event();
        event2.setId(2L);
        event2.setEventName("React Summit");
        event2.setOrganizer("WebDev");
        event2.setOrganizerId("org456");
        event2.setCreatedAt(Instant.now());
        event2.setStatus("ACTIVE");
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testCreateEvent_asOrganizer_shouldReturnCreatedEvent() throws Exception
    {
        when(eventService.create(any(Event.class))).thenReturn(event1);

        mockMvc.perform(post("/events")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(event1)))
                            .andExpect(status().isOk())
                            .andExpect(jsonPath("$.eventName", is("Spring Boot Conference")));
                            
        verify(eventService).create(any(Event.class));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testCreateEvent_asUser_shouldBeForbidden() throws Exception
    {
        mockMvc.perform(post("/events")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(event1)))
                            .andExpect(status().isForbidden());

        verify(eventService, never()).create(any(Event.class));
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testUpdateEvent_asOrganizer_shouldReturnUpdatedEvent() throws Exception
    {
        when(eventService.update(eq(1L), any(Event.class))).thenReturn(event1);
        mockMvc.perform(put("/events/1")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(event1)))
                            .andExpect(status().isOk())
                            .andExpect(jsonPath("$.id", is(1)));

        verify(eventService, times(1)).update(eq(1L), any(Event.class));

    }

    @Test
    @WithMockUser(roles = "USER")
    void testUpdateEvent_asUser_shouldBeForbidden() throws Exception {
        mockMvc.perform(put("/events/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(event1)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testPatchEvent_asOrganizer_shouldReturnPatchedEvent() throws Exception {

        when(eventService.partialUpdate(eq(1L), any(Event.class))).thenReturn(event1);

        mockMvc.perform(patch("/events/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"eventName\": \"New Name\"}")) 
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)));
    }

    @Test
    void testGetAllEvents_unauthenticated_shouldReturnList() throws Exception {

        when(eventService.getAll()).thenReturn(List.of(event1, event2));

        mockMvc.perform(get("/events")) 
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].eventName", is("Spring Boot Conference")));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetById_asUser_shouldReturnEvent() throws Exception {
        when(eventService.getById(1L)).thenReturn(Optional.of(event1));

        mockMvc.perform(get("/events/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.eventName", is("Spring Boot Conference")));
    }

    @Test
    void testGetById_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/events/1")) 
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetById_notFound_shouldReturn404() throws Exception {
        when(eventService.getById(99L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/events/99"))
                .andExpect(status().isNotFound()); 
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testDeleteEvent_asOrganizer_shouldReturnNoContent() throws Exception {
        
        eventService.delete(1L);

        mockMvc.perform(delete("/events/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = "USER")
    void testDeleteEvent_asUser_shouldBeForbidden() throws Exception 
    {
        mockMvc.perform(delete("/events/1"))
                .andExpect(status().isForbidden()); 
        verify(eventService, never()).delete(any(Long.class));
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testCancelEvent_asOrganizer_shouldReturnCancelledEvent() throws Exception {

        event1.setStatus("CANCELLED");
        when(eventService.cancel(1L)).thenReturn(event1);

        mockMvc.perform(post("/events/1/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CANCELLED")));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testCancelEvent_asUser_shouldBeForbidden() throws Exception {
        mockMvc.perform(post("/events/1/cancel"))
                .andExpect(status().isForbidden()); 
        verify(eventService, never()).cancel(anyLong());
    }
}
