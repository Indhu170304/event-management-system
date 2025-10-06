package com.server.wehopp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.server.wehopp.repository.UserRepository;
import com.server.wehopp.entity.User;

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


}
