package com.server.wehopp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.server.wehopp.dto.AuthRequest;
import com.server.wehopp.dto.AuthResponse;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    @Autowired
    private AuthService authService;

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Operation(summary = "Register User/Organizer" , description = "Register a new user and return the created user")
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User u)
    {
        try {
            logger.info("Register user email={}", u.getEmail());
            User user = authService.registerUser(u);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            logger.warn("Registration conflict for email={}: {}", u.getEmail(), e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @Operation(summary = "Login User/Organizer", description = "Authenticate user and return JWT along with user details")
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody AuthRequest u)
    {
        try {
            logger.info("Login attempt email={}", u.getEmail());
            AuthResponse authUser = authService.loginUser(u);
            return ResponseEntity.ok(authUser);
        } catch (Exception e) {
            logger.warn("Login failed for email={}: {}", u.getEmail(), e.getMessage());
                return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
