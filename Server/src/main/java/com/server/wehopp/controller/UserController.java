package com.server.wehopp.controller;


import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.server.wehopp.dto.PasswordChangeReq;
import com.server.wehopp.entity.User;
import com.server.wehopp.service.UserService;

import io.swagger.v3.oas.annotations.Operation;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);


    @Operation(summary = "List all users", description = "Get all users")
    @GetMapping()
    public ResponseEntity<List<User>> getAllUsers() {
        logger.debug("List users");
        List<User> res = userService.getAllUsers();
        return ResponseEntity.ok().body(res);
    }

    @Operation(summary = "Update user", description = "Update a user by ID")
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User u)
    {
        try {
            logger.info("Update user id={} email={}", id, u.getEmail());
            User updatedUser = userService.updatUser(id, u);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            logger.warn("Update failed for user id={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
    

    @Operation(summary = "Change password", description = "Change a user's password")
    @PutMapping("/{id}/change-password")
    public ResponseEntity<?> changePassword(@PathVariable Long id, @RequestBody PasswordChangeReq newPassword)
    {
        try {
            logger.info("Change password request for user id={}", id);
            userService.changePassword(id, newPassword.getCurrentPassword(), newPassword.getNewPassword());
            return ResponseEntity.ok("Password changed successfully");
        } catch (Exception e) {
            logger.warn("Password change failed for user id={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}
