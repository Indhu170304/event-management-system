package com.server.wehopp.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Arrays;
import java.util.List;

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
import com.server.wehopp.dto.PasswordChangeReq;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.service.UserService;
import com.server.wehopp.util.JwtUtil;

@WebMvcTest(UserController.class)
@Import(SecurityConfig.class)
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;
    
    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean 
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;    

    private User user1;
    private User user2;

    @BeforeEach
    void setUp() {
        user1 = new User();
        user1.setId(1L);
        user1.setUsername("userone");
        user1.setEmail("userone@example.com");
        user1.setPassword("hashed_pass_1"); 
        user1.setRole("ROLE_USER");
        user1.setPhone("1112223333");

        user2 = new User();
        user2.setId(2L);
        user2.setUsername("usertwo");
        user2.setEmail("usertwo@example.com");
        user2.setPassword("hashed_pass_2");
        user2.setRole("ROLE_ORGANIZER");
        user2.setPhone("4445556666");
    }

    @Test
    @WithMockUser(roles = "ORGANIZER")
    void testGetAllUsers_shouldReturnUserList() throws Exception {
        List<User> userList = Arrays.asList(user1, user2);
        when(userService.getAllUsers()).thenReturn(userList);

        mockMvc.perform(get("/users"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].username").value("userone"));
    }

    @Test
    void testGetAllUsers_whenUnauthenticated_shouldBeForbidden() throws Exception
    {
        mockMvc.perform(get("/users"))
                    .andExpect(status().isForbidden());

        verify(userService, never()).getAllUsers();
    }

    @Test
    @WithMockUser(roles = "USER")
    void testUpdateUser_whenAuthenticatedAsSelf_shouldReturnUpdatedUser() throws Exception
    {
        User updatedUser = new User();
        updatedUser.setUsername("updated_username");
        updatedUser.setPhone("6677445500");

        User reaturnedUser = new User(1L, "updated_username", "userone@example.com", "hashed_pass_1" , "ROLE_USER", "1234567890");
        
        when(userService.updatUser(eq(1L), any(User.class))).thenReturn(reaturnedUser);

        mockMvc.perform(put("/users/1")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(updatedUser)))
                            .andExpect(status().isOk())
                            .andExpect(jsonPath("$.username").value("updated_username"))
                            .andExpect(jsonPath("$.phone").value("1234567890"));
    }

    @Test
    void testUpdateUser_whenUnauthenticated_shouldBeUnauthorized() throws Exception
    {
        User updatedDetails = new User();
        updatedDetails.setUsername("userone_updated");

        mockMvc.perform(put("/users/1") 
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedDetails)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "USER")
    void testChangePassword_whenAuthenticated_shouldReturnSuccess() throws Exception
    {
        PasswordChangeReq passwordReq = new PasswordChangeReq();
        passwordReq.setCurrentPassword("oldPass");
        passwordReq.setNewPassword("newPass");

        userService.changePassword(1L, "oldPass", "newPass");

        mockMvc.perform(put("/users/1/change-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(passwordReq)))
                .andExpect(status().isOk())
                .andExpect(content().string("Password changed successfully"));
    }

    @Test
    @WithMockUser(roles = "USER")
    void testChangePassword_whenInvalidCurrentPassword_shouldReturnBadRequest() throws Exception
    {
        PasswordChangeReq passwordReq = new PasswordChangeReq();
        passwordReq.setCurrentPassword("wrongPassword");
        passwordReq.setNewPassword("newPass");

        when(userService.changePassword(1L, "wrongPassword", "newPass"))
            .thenThrow(new RuntimeException("Incorrect current password"));

        mockMvc.perform(put("/users/1/change-password")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(passwordReq)))
                            .andExpect(status().isBadRequest())
                            .andExpect(content().string("Incorrect current password"));
    }



}
