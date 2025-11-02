package com.server.wehopp.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.List;
import java.util.NoSuchElementException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.server.wehopp.config.SecurityConfig;
import com.server.wehopp.entity.Notification;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.service.NotificationService;
import com.server.wehopp.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(NotificationController.class)
@Import(SecurityConfig.class)
public class NotificationControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private NotificationService notificationService;

    @MockitoBean
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Notification notif1;
    private Notification notif2;
    private String testUserId = "123";

    @BeforeEach
    void setUp() {
        notif1 = new Notification();
        notif1.setId(1L);
        notif1.setUserId(testUserId);
        notif1.setTitle("Event Updated");
        notif1.setMessage("Your event was updated.");
        notif1.setRead(false);
        notif1.setCreatedAt(Instant.now());

        notif2 = new Notification();
        notif2.setId(2L);
        notif2.setUserId(testUserId);
        notif2.setTitle("Event Cancelled");
        notif2.setMessage("Your event was cancelled.");
        notif2.setRead(true);
        notif2.setCreatedAt(Instant.now().minusSeconds(3600));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetForUser_asUser_shouldReturnList() throws Exception {

        when(notificationService.getForUser(testUserId)).thenReturn(List.of(notif1, notif2));

        mockMvc.perform(get("/notifications")
                .param("userId", testUserId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].title", is("Event Updated")));
    }

    @Test
    void testGetForUser_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/notifications").param("userId", testUserId))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetUnread_asUser_shouldReturnUnreadList() throws Exception {
        when(notificationService.getUnreadForUser(testUserId)).thenReturn(List.of(notif1));

        mockMvc.perform(get("/notifications/unread")
                .param("userId", testUserId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetUnreadCount_asUser_shouldReturnCount() throws Exception {
        when(notificationService.getUnreadCount(testUserId)).thenReturn(1L);

        mockMvc.perform(get("/notifications/unread/count")
                .param("userId", testUserId))
                .andExpect(status().isOk())
                .andExpect(content().string("1"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testCreateNotification_asUser_shouldReturnCreated() throws Exception {
        when(notificationService.create(any(), any(), any(), any(), any(), any())).thenReturn(notif1);

        mockMvc.perform(post("/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(notif1)))
                .andExpect(status().isCreated()) 
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(header().string("Location", is("http://localhost/notifications/1")));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testMarkRead_asUser_shouldReturnUpdatedNotification() throws Exception {
 
        notif1.setRead(true); 
        when(notificationService.markRead(1L)).thenReturn(notif1);

        mockMvc.perform(patch("/notifications/1/read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read", is(true)));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testMarkAllRead_asUser_shouldReturnNoContent() throws Exception {

        doNothing().when(notificationService).markAllRead(testUserId);
        mockMvc.perform(post("/notifications/mark-all-read")
                .param("userId", testUserId))
                .andExpect(status().isNoContent()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testDeleteNotification_asUser_shouldReturnNoContent() throws Exception {

        doNothing().when(notificationService).delete(1L);

        mockMvc.perform(delete("/notifications/1"))
                .andExpect(status().isNoContent()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testDeleteNotification_notFound_shouldReturnNotFound() throws Exception {
        doThrow(new NoSuchElementException("Notification not found")).when(notificationService).delete(99L);

        mockMvc.perform(delete("/notifications/99"))
                .andExpect(status().isNotFound()); 
    }
}
