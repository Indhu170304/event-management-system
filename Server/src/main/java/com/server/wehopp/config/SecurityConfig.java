package com.server.wehopp.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.server.wehopp.filter.JwtRequestFilter;

@Configuration
@EnableWebSecurity 
public class SecurityConfig {

    @Autowired
    private JwtRequestFilter jwtRequestFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception
    {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {}) 
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth", "/auth/**").permitAll()
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .requestMatchers(HttpMethod.GET, "/users").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.PUT, "/users/{id}").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.PUT, "/users/{id}/change-password").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.GET, "/events").permitAll()
                .requestMatchers(HttpMethod.GET, "/events.{id}").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/events").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.PUT, "/events/{id}").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.PATCH, "/events/{id}").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.DELETE, "/events/{id}").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/events/{id}/cancel").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.GET, "/paymentMethods").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/paymentMethods").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.DELETE, "/paymentMethods/{id}").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.GET, "/users/{userId}/tickets").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/users/{userId}/tickets").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.PATCH, "/users/{userId}/tickets/{ticketId}/cancel").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.GET,"/notifications").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.GET,"/notifications/unread").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.GET,"/notifications/unread/count").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST,"/notifications").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.PATCH,"/notifications/{id}/read").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST,"/notifications/mark-all-read").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.DELETE,"/notifications/{id}").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/feedback/event/{eventId}").hasAnyRole("USER", "ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/feedback").hasAnyRole("USER", "ORGANIZER")
                .anyRequest().authenticated()

            )
            .addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);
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