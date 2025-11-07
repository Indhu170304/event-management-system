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
class TicketIT {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void user_can_book_list_and_cancel_ticket_and_access_is_restricted() throws Exception {
        // Create organizer and event
        AuthResult organizer = ItTestHelper.registerAndLoginGetAuth(mockMvc, "org2", "org2@example.com", "9990003333", "pass123", "ORGANIZER");
        String eventPayload = "{" +
            "\"organizerId\": \""+organizer.userId+"\"," +
            "\"eventName\": \"Concert\"," +
            "\"description\": \"Live\"," +
            "\"location\": \"Hall A\"," +
            "\"ticketPrice\": 1000," +
            "\"capacityValue\": 50" +
        "}";
        MvcResult evResult = mockMvc.perform(post("/events")
            .contentType(MediaType.APPLICATION_JSON)
            .content(eventPayload)
            .header("Authorization", "Bearer " + organizer.jwt))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode evJson = mapper.readTree(evResult.getResponse().getContentAsString());
        long eventId = evJson.get("id").asLong();

        // Create two users
        AuthResult userA = ItTestHelper.registerAndLoginGetAuth(mockMvc, "alice", "alice@example.com", "9990004444", "pass123", "USER");
        AuthResult userB = ItTestHelper.registerAndLoginGetAuth(mockMvc, "bob", "bob@example.com", "9990005555", "pass123", "USER");

        // User A books tickets (quantity 2)
        String ticketPayload = "{" +
            "\"eventId\": "+eventId+"," +
            "\"quantity\": 2" +
        "}";
        MvcResult tResult = mockMvc.perform(post("/users/{userId}/tickets", userA.userId)
            .contentType(MediaType.APPLICATION_JSON)
            .content(ticketPayload)
            .header("Authorization", "Bearer " + userA.jwt))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$", hasSize(2)))
            .andReturn();
        JsonNode tJsonArr = mapper.readTree(tResult.getResponse().getContentAsString());
        long ticketId = tJsonArr.get(0).get("id").asLong();

        // List own tickets
        mockMvc.perform(get("/users/{userId}/tickets", userA.userId)
            .header("Authorization", "Bearer " + userA.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));

        // User B cannot cancel User A's ticket (now mapped to 403 Forbidden)
        mockMvc.perform(patch("/users/{userId}/tickets/{ticketId}/cancel", userB.userId, ticketId)
            .header("Authorization", "Bearer " + userB.jwt))
            .andExpect(status().isForbidden());

        // User A cancels their ticket
        mockMvc.perform(patch("/users/{userId}/tickets/{ticketId}/cancel", userA.userId, ticketId)
            .header("Authorization", "Bearer " + userA.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", containsStringIgnoringCase("cancel")));
    }
}
