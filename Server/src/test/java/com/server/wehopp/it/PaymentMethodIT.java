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
class PaymentMethodIT {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void user_can_add_list_and_delete_payment_methods() throws Exception {
        AuthResult user = ItTestHelper.registerAndLoginGetAuth(mockMvc, "pmuser", "pmuser@example.com", "9990001111", "pass123", "USER");

        String addPayload = "{" +
            "\"userId\": "+user.userId+"," +
            "\"type\": \"CARD\"," +
            "\"brand\": \"Visa\"," +
            "\"bank\": \"TestBank\"," +
            "\"account\": \"4111111111111111\"," +
            "\"expiry\": \"12/29\"," +
            "\"name\": \"Test User\"" +
        "}";

        // Add
        MvcResult addResult = mockMvc.perform(post("/paymentMethods")
            .contentType(MediaType.APPLICATION_JSON)
            .content(addPayload)
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").exists())
            .andExpect(jsonPath("$.brand", anyOf(is("Visa"), is("VISA"))))
            .andReturn();
        JsonNode addJson = mapper.readTree(addResult.getResponse().getContentAsString());
        long pmId = addJson.get("id").asLong();

        // List
        mockMvc.perform(get("/paymentMethods").param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", not(empty())));
        
        // Delete created method
        mockMvc.perform(delete("/paymentMethods/{id}", pmId)
            .param("userId", String.valueOf(user.userId))
            .header("Authorization", "Bearer " + user.jwt))
            .andExpect(status().isNoContent());
    }
}
