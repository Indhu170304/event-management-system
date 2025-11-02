package com.server.wehopp.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.JpaUserDetailService;
import com.server.wehopp.service.PaymentMethodService;
import com.server.wehopp.util.JwtUtil;



@WebMvcTest(PaymentMethodController.class)
@Import(SecurityConfig.class)
public class PaymentMethodControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PaymentMethodService paymentMethodService;

    @MockitoBean
    private JpaUserDetailService jpaUserDetailService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private User testUser;
    private PaymentMethod paymentMethod1;
    private PaymentMethodRequest paymentMethodRequest;
    
    private final Long testUserId = 1L;
    private final Long testPaymentMethodId = 10L;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(testUserId);
        testUser.setUsername("test-user");

        paymentMethodRequest = new PaymentMethodRequest();
        paymentMethodRequest.setUserId(testUserId);
        paymentMethodRequest.setType("CARD");
        paymentMethodRequest.setBrand("Visa");
        paymentMethodRequest.setAccountNumber("1234...5678");
        paymentMethodRequest.setName("Test User");

        paymentMethod1 = new PaymentMethod();
        paymentMethod1.setId(testPaymentMethodId);
        paymentMethod1.setUser(testUser);
        paymentMethod1.setType("CARD");
        paymentMethod1.setBrand("Visa");
        paymentMethod1.setAccountNumber("1234...5678");
        paymentMethod1.setName("Test User");
    }

    @Test
    @WithMockUser(roles = "USER")
    void testGetPaymentMethods_asUser_shouldReturnList() throws Exception {
        when(paymentMethodService.getPaymentMethodsByUserId(testUserId)).thenReturn(List.of(paymentMethod1));

        mockMvc.perform(get("/paymentMethods")
                .param("userId", testUserId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(testPaymentMethodId.intValue())))
                .andExpect(jsonPath("$[0].brand", is("Visa")));
    }

    @Test
    void testGetPaymentMethods_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/paymentMethods").param("userId", testUserId.toString()))
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testAddPaymentMethod_asUser_shouldReturnCreated() throws Exception {
        when(paymentMethodService.addPaymentMethod(any(PaymentMethodRequest.class))).thenReturn(paymentMethod1);

        mockMvc.perform(post("/paymentMethods")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(paymentMethodRequest)))
                .andExpect(status().isCreated()) // 201
                .andExpect(jsonPath("$.id", is(testPaymentMethodId.intValue())))
                .andExpect(jsonPath("$.account", is("1234...5678")));
    }

    @Test
    void testAddPaymentMethod_unauthenticated_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(post("/paymentMethods")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(paymentMethodRequest)))
                .andExpect(status().isForbidden()); 
    }

    @Test
    @WithMockUser(roles = "USER")
    void testDeletePaymentMethod_asUser_shouldReturnNoContent() throws Exception {
        doNothing().when(paymentMethodService).deletePaymentMethod(testPaymentMethodId, testUserId);

        mockMvc.perform(delete("/paymentMethods/{id}", testPaymentMethodId)
                .param("userId", testUserId.toString()))
                .andExpect(status().isNoContent()); 
    }
}
