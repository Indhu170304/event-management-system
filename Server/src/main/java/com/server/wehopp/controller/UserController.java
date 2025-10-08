package com.server.wehopp.controller;


import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.server.wehopp.entity.User;
import com.server.wehopp.exception.InvalidCredentialsException;
import com.server.wehopp.service.UserService;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;



@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;


    @PostMapping("/register")
    public ResponseEntity<?> RegisterUser(@RequestBody User u) {
          try {
            User registeredUser = userService.createUser(u);
            return ResponseEntity.status(HttpStatus.CREATED).body(registeredUser);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }


    @GetMapping()
    public List<User> getMethodName() {
        return userService.getAllUsers();
    }
    

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User u) {
        try {
            User loggedInUser = userService.loginUser(u.getEmail(), u.getPassword(), u.getRole());
            return ResponseEntity.ok(loggedInUser);
        } catch (InvalidCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }
    
    
}
