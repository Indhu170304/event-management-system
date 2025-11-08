package com.server.wehopp.it;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void register_and_login_success_and_role_mismatch() throws Exception {
        // register
        String email = "it_user@example.com";
        String payload = "{" +
                "\"username\":\"it-user\"," +
                "\"email\":\"" + email + "\"," +
                "\"phone\":\"1112223333\"," +
                "\"password\":\"pass123\"," +
                "\"role\":\"USER\"" +
                "}";
        mockMvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists());

        // login success
        String login = "{" +
                "\"email\":\"" + email + "\"," +
                "\"password\":\"pass123\"," +
                "\"role\":\"USER\"" +
                "}";
        mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content(login))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jwt").exists())
                .andExpect(jsonPath("$.user.email").value(email))
                .andExpect(jsonPath("$.user.password").doesNotExist());

        // role mismatch
        String loginMismatch = "{" +
                "\"email\":\"" + email + "\"," +
                "\"password\":\"pass123\"," +
                "\"role\":\"ORGANIZER\"" +
                "}";
        mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content(loginMismatch))
                .andExpect(status().isBadRequest());
    }

    @Test
    void register_login_createEvent_flow_withRealJwt() throws Exception {
        // Use unique email to avoid collisions with other tests
        String organizerEmail = "it_organizer_flow@example.com";
        String organizerPassword = "S3cret!";

        // 1) Register organizer
        String registerPayload = "{" +
                "\"username\":\"it-organizer\"," +
                "\"email\":\"" + organizerEmail + "\"," +
                "\"phone\":\"9999999999\"," +
                "\"password\":\"" + organizerPassword + "\"," +
                "\"role\":\"ORGANIZER\"" +
                "}";

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.email").value(organizerEmail));

        // 2) Login and extract JWT
        String loginPayload = "{" +
                "\"email\":\"" + organizerEmail + "\"," +
                "\"password\":\"" + organizerPassword + "\"," +
                "\"role\":\"ORGANIZER\"" +
                "}";

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.jwt").exists())
                .andExpect(jsonPath("$.user.email").value(organizerEmail))
                .andReturn();

        String body = loginResult.getResponse().getContentAsString();
        JsonNode root = objectMapper.readTree(body);
        String jwt = root.path("jwt").asText();
        assertThat(jwt).isNotBlank();

        // 3) Call a secured organizer endpoint with Bearer token
        String newEventJson = "{" +
                "\"eventName\":\"IT Conf\"," +
                "\"organizer\":\"OrgName\"," +
                "\"organizerId\":\"org-it-1\"" +
                "}";

        mockMvc.perform(post("/events")
                .contentType(MediaType.APPLICATION_JSON)
                .content(newEventJson)
                .header("Authorization", "Bearer " + jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.eventName").value("IT Conf"))
                .andExpect(jsonPath("$.id").exists());

        // 4) List events (public)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/events"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }
}
