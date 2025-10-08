package com.server.wehopp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.server.wehopp.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);


    Optional<User> findByEmailAndPasswordAndRole(String email, String password, String role);
}
