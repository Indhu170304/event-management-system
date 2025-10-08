package com.server.wehopp.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.server.wehopp.repository.UserRepository;
import com.server.wehopp.entity.User;
import com.server.wehopp.exception.InvalidCredentialsException;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;

    public User createUser(User user) {
        if(userRepository.findByEmail(user.getEmail()).isPresent())
        {
            throw new RuntimeException("Email already in use");
        }else{
            return userRepository.save(user);
        }

    }
    public User loginUser(String email, String password, String role)
    {
            Optional<User> userOptional = userRepository.findByEmailAndPasswordAndRole(email, password, role);
            return userOptional.orElseThrow(() -> new InvalidCredentialsException("Invalid credentials"));

    }

    public List<User> getAllUsers(){
        return userRepository.findAll();
    }
}
