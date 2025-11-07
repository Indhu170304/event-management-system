package com.server.wehopp.it.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

public final class ItTestHelper {

    private ItTestHelper() {}

    public static String registerAndLogin(MockMvc mockMvc, String username, String email, String phone, String password, String role) throws Exception {
        String registerPayload = String.format("{\n  \"username\": \"%s\",\n  \"email\": \"%s\",\n  \"phone\": \"%s\",\n  \"password\": \"%s\",\n  \"role\": \"%s\"\n}",
                username, email, phone, password, role);

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
                .andExpect(status().isOk());

        String loginPayload = String.format("{\n  \"email\": \"%s\",\n  \"password\": \"%s\",\n  \"role\": \"%s\"\n}", email, password, role);

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
                .andExpect(status().isOk())
                .andReturn();

        String response = loginResult.getResponse().getContentAsString();
        ObjectMapper om = new ObjectMapper();
        JsonNode root = om.readTree(response);
        String jwt = root.path("jwt").asText();
        if (jwt == null || jwt.isBlank()) throw new IllegalStateException("JWT not found in login response");
        return jwt;
    }

    public static class AuthResult {
        public final String jwt;
        public final long userId;
        public AuthResult(String jwt, long userId) { this.jwt = jwt; this.userId = userId; }
    }

    public static AuthResult registerAndLoginGetAuth(MockMvc mockMvc, String username, String email, String phone, String password, String role) throws Exception {
        String registerPayload = String.format("{\n  \"username\": \"%s\",\n  \"email\": \"%s\",\n  \"phone\": \"%s\",\n  \"password\": \"%s\",\n  \"role\": \"%s\"\n}",
                username, email, phone, password, role);

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
                .andExpect(status().isOk());

        String loginPayload = String.format("{\n  \"email\": \"%s\",\n  \"password\": \"%s\",\n  \"role\": \"%s\"\n}", email, password, role);

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
                .andExpect(status().isOk())
                .andReturn();

        String response = loginResult.getResponse().getContentAsString();
        ObjectMapper om = new ObjectMapper();
        JsonNode root = om.readTree(response);
        String jwt = root.path("jwt").asText();
        long userId = root.path("user").path("id").asLong();
        if (jwt == null || jwt.isBlank()) throw new IllegalStateException("JWT not found in login response");
        return new AuthResult(jwt, userId);
    }
}
