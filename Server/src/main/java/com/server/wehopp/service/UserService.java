package com.server.wehopp.service;

import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.server.wehopp.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;

import com.server.wehopp.entity.User;
import com.server.wehopp.exception.InvalidCredentialsException;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;


    private static final Logger logger = LoggerFactory.getLogger(UserService.class); 

    public User createUser(User user) {
        if(userRepository.findByEmail(user.getEmail()).isPresent())
        {
            throw new RuntimeException("Email already in use");
        }else{
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            return userRepository.save(user);
        }

    }
    public User loginUser(String email, String password, String role)
    {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials"));
        if(!passwordEncoder.matches(password, user.getPassword()) || !user.getRole().equals(role))
        {
            throw new InvalidCredentialsException("Invalid credentials");
        }
        return user;

    }

    public List<User> getAllUsers(){
        return userRepository.findAll();
    }


    public User updatUser(Long id, User u)
    {
        User existingUser = userRepository.findById(id)
            .orElseThrow(()-> new EntityNotFoundException( "User not found with id: " + id));
        
        Optional<User> userWithEmail = userRepository.findByEmail(u.getEmail());
        if(userWithEmail.isPresent() && !userWithEmail.get().getId().equals(id))
        {
            throw new RuntimeException("Email already in use");
        }

        existingUser.setUsername(u.getUsername());
        existingUser.setEmail(u.getEmail());
        existingUser.setPhone(u.getPhone());

        User saved = userRepository.save(existingUser);
        logger.info("User updated id={} email={}", saved.getId(), saved.getEmail());
        return saved;

    }


    public boolean changePassword(Long id, String currentPassword, String newPassword)
    {
        User u = userRepository.findById(id)
            .orElseThrow(()-> new EntityNotFoundException( "User not found with id: " + id));
        
        if(!passwordEncoder.matches(currentPassword, u.getPassword()))
        {
            logger.warn("Password change rejected (wrong current password) userId={}", id);
            throw new InvalidCredentialsException("Current password is incorrect");
        }


        u.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(u);
        logger.info("Password changed userId={}", id);
        return true;
    }
}
