package com.server.wehopp.it;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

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
class UserIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void update_self_and_change_password() throws Exception {
        AuthResult auth = ItTestHelper.registerAndLoginGetAuth(mockMvc, "it-user3", "it_user3@example.com", "9000000001", "pass123", "USER");

        // update self (preserve email/phone so auth still works for next call)
        String update = "{" +
            "\"username\":\"newname\"," +
            "\"email\":\"it_user3@example.com\"," +
            "\"phone\":\"9000000001\"" +
        "}";
        mockMvc.perform(put("/users/{id}", auth.userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(update)
                .header("Authorization", "Bearer " + auth.jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("newname"));

        // change password
        String changePwd = "{" +
            "\"currentPassword\":\"pass123\",\n\"newPassword\":\"pass456\"" +
        "}";
        mockMvc.perform(put("/users/{id}/change-password", auth.userId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(changePwd)
                .header("Authorization", "Bearer " + auth.jwt))
                .andExpect(status().isOk())
                .andExpect(content().string("Password changed successfully"));
    }
}
