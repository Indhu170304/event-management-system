package com.server.wehopp.controller;

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.server.wehopp.config.SecurityConfig;
import com.server.wehopp.dto.AuthRequest;
import com.server.wehopp.dto.AuthResponse;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.AuthService;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.util.JwtUtil;

@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
public class AuthControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private User newUser;
    private User savedUser;
    private AuthRequest loginRequest;
    private AuthResponse authResponse;

    @BeforeEach
    void setUp() {

        newUser = new User();
        newUser.setUsername("testuser");
        newUser.setEmail("test@example.com");
        newUser.setPassword("password123");
        newUser.setRole("USER");

        savedUser = new User(1L, "testuser", "test@example.com", "encodedPassword", "USER", "1234567890");

        loginRequest = new AuthRequest();
        loginRequest.setEmail("test@example.com");
        loginRequest.setPassword("password123");

        User loggedInUser = new User(1L, "testuser", "test@example.com", null, "USER", "1234567890");
        authResponse = new AuthResponse("test.jwt.token", loggedInUser);
    }

    @Test
    void testRegisterUser_Success() throws Exception
    {
        when(authService.registerUser(any(User.class))).thenReturn(savedUser);

        mockMvc.perform(post("/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(newUser)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.id", is(1)))
                                .andExpect(jsonPath("$.email", is("test@example.com")))
                                .andExpect(jsonPath("$.password", is("encodedPassword")));

        verify(authService).registerUser(any(User.class));
    }

    @Test
    void testRegisterUser_EmailAlreadyInUse() throws Exception {
        when(authService.registerUser(any(User.class)))
            .thenThrow(new RuntimeException("Email is already in use."));

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newUser)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Email is already in use."));
    }

    @Test
    void testLoginUser_Success() throws Exception {
        when(authService.loginUser(any(AuthRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.jwt", is("test.jwt.token")))
                .andExpect(jsonPath("$.user.id", is(1)))
                .andExpect(jsonPath("$.user.email", is("test@example.com")))
                .andExpect(jsonPath("$.user.password").doesNotExist()); 
    }

    @Test
    void testLoginUser_BadCredentials() throws Exception {
        when(authService.loginUser(any(AuthRequest.class)))
            .thenThrow(new Exception("Incorrect Username and Password"));

        mockMvc.perform(post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Incorrect Username and Password"));
    }
    
}
