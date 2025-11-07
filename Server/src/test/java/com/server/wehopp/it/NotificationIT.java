package com.server.wehopp.it;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.server.wehopp.it.support.ItTestHelper;
import com.server.wehopp.it.support.ItTestHelper.AuthResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NotificationIT {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void user_can_crud_notification_and_mark_read_flows() throws Exception {
        AuthResult user = ItTestHelper.registerAndLoginGetAuth(mockMvc, "noteuser", "noteuser@example.com", "9990002222", "pass123", "USER");

        String createPayload = "{" +
            "\"userId\": \""+user.userId+"\"," +
            "\"type\": \"INFO\"," +
            "\"title\": \"Welcome\"," +
            "\"message\": \"Hello from system\"" +
        "}";

        // Create
        MvcResult createRes = mockMvc.perform(post("/notifications")
            .contentType(MediaType.APPLICATION_JSON)
            .content(createPayload)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").exists())
            .andReturn();
        JsonNode created = mapper.readTree(createRes.getResponse().getContentAsString());
        long notifId = created.get("id").asLong();

        // List all
        mockMvc.perform(get("/notifications").param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].title", is("Welcome")));

        // List unread
        mockMvc.perform(get("/notifications/unread").param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        // Unread count
        mockMvc.perform(get("/notifications/unread/count").param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(content().string(not("0")));

        // Mark created as read
        mockMvc.perform(patch("/notifications/{id}/read", notifId)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.read", is(true)));

        // Mark all as read -> controller returns 204
        mockMvc.perform(post("/notifications/mark-all-read").param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isNoContent());

        // Delete created notification
        mockMvc.perform(delete("/notifications/{id}", notifId)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isNoContent());
    }
}
