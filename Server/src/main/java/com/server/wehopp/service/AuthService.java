package com.server.wehopp.service;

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

    public User registerUser(User u)
    {
        if(userRepository.findByEmail(u.getEmail()).isPresent())
        {
            throw new RuntimeException("Email is already in use.");
        }
        u.setPassword(passwordEncoder.encode(u.getPassword()));
        User user = userRepository.save(u);
        return user;

    }

    public AuthResponse loginUser(AuthRequest authRequest) throws Exception
    {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getEmail(), authRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new Exception("Incorrect Username and Password", e);
        }

        final UserDetails userDetails = jpaUserDetailService.loadUserByUsername(authRequest.getEmail());
        final String jwt = jwtUtil.generateToken(userDetails);
        User user = userRepository.findByEmail(authRequest.getEmail())
                        .orElseThrow(()-> new RuntimeException("User Email Not Found."));
        user.setPassword(null);
        return new AuthResponse(jwt, user); 
    }
}
