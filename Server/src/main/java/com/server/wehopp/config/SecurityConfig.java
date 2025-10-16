package com.server.wehopp.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@EnableWebSecurity 
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {}) 
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/users", "/users/**").permitAll()
                .requestMatchers( "/events", "/events/**").permitAll() 
                .requestMatchers( "/paymentMethods", "/paymentMethods/**").permitAll()
                .requestMatchers( "/tickets", "/tickets/**").authenticated()
                .requestMatchers("/users/{userId}/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/users/{userId}/tickets").authenticated()
                .requestMatchers("/notifications", "/notifications/**").permitAll()
                .requestMatchers("/feedback", "/feedback/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/feedback").authenticated()
                .anyRequest().authenticated()

            );

        return http.build();
    }
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**") 
                        .allowedOrigins("http://localhost:5173") 
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") 
                        .allowedHeaders("*") 
                        .allowCredentials(true);
            }
        };
    }
}