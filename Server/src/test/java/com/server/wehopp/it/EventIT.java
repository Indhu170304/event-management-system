package com.server.wehopp.it;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.server.wehopp.it.support.ItTestHelper;
import com.server.wehopp.it.support.ItTestHelper.AuthResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EventIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void public_list_events_should_work_without_auth() throws Exception {
        mockMvc.perform(get("/events").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    void organizer_can_crud_and_cancel_event_and_user_is_forbidden() throws Exception {
        AuthResult org = ItTestHelper.registerAndLoginGetAuth(mockMvc, "org1", "org1@example.com", "9991112222", "orgpass", "ORGANIZER");
        AuthResult user = ItTestHelper.registerAndLoginGetAuth(mockMvc, "user1", "user1@example.com", "9993334444", "userpass", "USER");

        // Create by organizer
        String createJson = "{" +
            "\"eventName\":\"Spring Conf\"," +
            "\"organizer\":\"OrgName\"," +
            "\"organizerId\":\""+org.userId+"\"," +
            "\"description\":\"desc\"," +
            "\"location\":\"Hall\"," +
            "\"category\":\"CONFERENCE\"," +
            "\"locationType\":\"VENUE\"," +
            "\"ticketPrice\":100," +
            "\"capacityValue\":50" +
        "}";

        mockMvc.perform(post("/events")
                .contentType(MediaType.APPLICATION_JSON)
                .content(createJson)
                .header("Authorization", "Bearer " + org.jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.organizerId", is(String.valueOf(org.userId))));

        // List is public
        mockMvc.perform(get("/events"))
            .andExpect(status().isOk());

        // Update by organizer
        String updateJson = "{" +
            "\"eventName\":\"Spring Conf 2\"," +
            "\"organizer\":\"OrgName\"," +
            "\"organizerId\":\""+org.userId+"\"," +
            "\"description\":\"desc2\"" +
        "}";

        mockMvc.perform(put("/events/1")
            .contentType(MediaType.APPLICATION_JSON)
            .content(updateJson)
            .header("Authorization", "Bearer " + org.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.eventName", is("Spring Conf 2")));

        // User forbidden to create
        mockMvc.perform(post("/events")
            .contentType(MediaType.APPLICATION_JSON)
            .content(createJson)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isForbidden());

        // Cancel by organizer
        mockMvc.perform(post("/events/1/cancel")
            .header("Authorization", "Bearer " + org.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("CANCELLED")));
    }
}
