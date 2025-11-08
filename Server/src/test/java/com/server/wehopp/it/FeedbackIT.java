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
class FeedbackIT {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void user_can_submit_feedback_and_fetch_for_event() throws Exception {
        // Organizer and event
        AuthResult organizer = ItTestHelper.registerAndLoginGetAuth(mockMvc, "orgfb", "orgfb@example.com", "9990010000", "pass123", "ORGANIZER");
        String eventPayload = "{" +
            "\"organizerId\": \""+organizer.userId+"\"," +
            "\"eventName\": \"Tech Talk\"," +
            "\"description\": \"Insights\"," +
            "\"location\": \"Room 1\"," +
            "\"ticketPrice\": 0," +
            "\"capacityValue\": 100" +
        "}";
        MvcResult evResult = mockMvc.perform(post("/events")
            .contentType(MediaType.APPLICATION_JSON)
            .content(eventPayload)
            .header("Authorization", "Bearer " + organizer.jwt))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode evJson = mapper.readTree(evResult.getResponse().getContentAsString());
        long eventId = evJson.get("id").asLong();

        // User submits feedback
        AuthResult user = ItTestHelper.registerAndLoginGetAuth(mockMvc, "fbuser", "fbuser@example.com", "9990011111", "pass123", "USER");
        String fbPayload = "{" +
            "\"userId\": "+user.userId+"," +
            "\"eventId\": "+eventId+"," +
            "\"comments\": \"Great event!\"," +
            "\"rating\": 5" +
        "}";

        mockMvc.perform(post("/feedback")
            .contentType(MediaType.APPLICATION_JSON)
            .content(fbPayload)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").exists())
            .andExpect(jsonPath("$.rating", is(5)));

        // Fetch feedback for event
        mockMvc.perform(get("/feedback/event/{eventId}", eventId)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));
    }
}
