package com.server.wehopp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.server.wehopp.dto.AuthRequest;
import com.server.wehopp.dto.AuthResponse;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.UserRepository;
import com.server.wehopp.util.JwtUtil;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JpaUserDetailService jpaUserDetailService;

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    public User registerUser(User u)
    {
        if(userRepository.findByEmail(u.getEmail()).isPresent())
        {
            logger.warn("Register attempt with existing email={}", u.getEmail());
            throw new RuntimeException("Email is already in use.");
        }
        u.setPassword(passwordEncoder.encode(u.getPassword()));
        User user = userRepository.save(u);
        logger.info("User registered id={} email={}", user.getId(), user.getEmail());
        return user;

    }

    public AuthResponse loginUser(AuthRequest authRequest) throws Exception
    {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getEmail(), authRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            logger.warn("Incorrect email={} or Password", authRequest.getEmail());
            throw new Exception("Incorrect Username and Password", e);
        }

        final UserDetails userDetails = jpaUserDetailService.loadUserByUsername(authRequest.getEmail());
        final String jwt = jwtUtil.generateToken(userDetails);
        User user = userRepository.findByEmail(authRequest.getEmail())
                        .orElseThrow(()-> new RuntimeException("User Email Not Found."));
        if (authRequest.getRole() != null && !authRequest.getRole().isBlank()) {
            String expected = authRequest.getRole().trim().toUpperCase();
            String actual = user.getRole() == null ? "" : user.getRole().trim().toUpperCase();
            if (!expected.equals(actual)) {
                throw new IllegalArgumentException("Invalid role for this portal");
            }
        }
        user.setPassword(null);
        logger.info("Login success email={}", authRequest.getEmail());
        return new AuthResponse(jwt, user); 
    }
}
