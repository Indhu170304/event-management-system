package com.server.wehopp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.annotation.Description;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.server.wehopp.dto.AuthRequest;
import com.server.wehopp.dto.AuthResponse;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.UserRepository;
import com.server.wehopp.util.JwtUtil;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private JpaUserDetailService jpaUserDetailService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;
    private User existingUser;
    private AuthRequest authRequest;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setEmail("newuser@example.com");
        sampleUser.setUsername("newbie");
        sampleUser.setPassword("rawPassword123"); 
        sampleUser.setRole("USER");
        sampleUser.setPhone("1122334455");

        existingUser = new User();
        existingUser.setId(1L);
        existingUser.setEmail("existing@example.com");
        existingUser.setUsername("tester");
        existingUser.setPassword("encodedPassword123"); 
        existingUser.setRole("USER");
        existingUser.setPhone("0099887766");

        authRequest = new AuthRequest();
        authRequest.setEmail(existingUser.getEmail());
        authRequest.setPassword("rawPassword123");

        userDetails = new org.springframework.security.core.userdetails.User(
                existingUser.getEmail(),
                existingUser.getPassword(),
                new ArrayList<>() // Empty authorities list for simplicity, or add specific ones if needed
        );
    }

    @Nested
    @Description("Register User Tests")
    public class RegisterUserTests
    {
        @Test
        void registerUser_success()
        {
            String rawPassword = sampleUser.getPassword();
            String encodedPassword = "encodedPasswordForNewUser";
            when(userRepository.findByEmail(sampleUser.getEmail())).thenReturn(Optional.empty());
            when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);
            when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
                User userToSave = invocation.getArgument(0);
                userToSave.setId(2L); 
                assertEquals(encodedPassword, userToSave.getPassword()); 
                return userToSave;
            });

            User registeredUser = authService.registerUser(sampleUser);

            assertNotNull(registeredUser);
            assertEquals(2L, registeredUser.getId());
            assertEquals(sampleUser.getEmail(), registeredUser.getEmail());
            assertEquals(encodedPassword, registeredUser.getPassword());
            verify(userRepository).findByEmail(sampleUser.getEmail());
            verify(passwordEncoder).encode(rawPassword);
            verify(userRepository).save(any(User.class));
        }

        @Test
        void registerUser_EmailExists_ThrowsException()
        {
            when(userRepository.findByEmail(sampleUser.getEmail())).thenReturn(Optional.of(sampleUser));

            RuntimeException exception = assertThrows(RuntimeException.class, () -> {
                authService.registerUser(sampleUser);
            });

            assertEquals("Email is already in use.", exception.getMessage());
            verify(userRepository).findByEmail(sampleUser.getEmail());
            verify(passwordEncoder, never()).encode(anyString());
            verify(userRepository, never()).save(any(User.class));
        }
    }

    @Nested
    @Description("Login User Tests")
    public class LoginUsersTests{

        @Test
        void loginUser_success() throws Exception
        {
            String expectedJwt = "mockJwtToken123";
            Authentication mockAuthentication = mock(Authentication.class);
            when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(mockAuthentication);

            when(jpaUserDetailService.loadUserByUsername(authRequest.getEmail())).thenReturn(userDetails);
            when(jwtUtil.generateToken(userDetails)).thenReturn(expectedJwt);
            when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.of(existingUser));

            AuthResponse authResponse = authService.loginUser(authRequest);

            assertNotNull(authResponse);
            assertEquals(expectedJwt, authResponse.getJwt());
            assertEquals(existingUser.getEmail(), authResponse.getUser().getEmail());
            assertNull(authResponse.getUser().getPassword());

            verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
            verify(jpaUserDetailService).loadUserByUsername(authRequest.getEmail());
            verify(jwtUtil).generateToken(userDetails);
            verify(userRepository).findByEmail(authRequest.getEmail());
        }

        @Test
        void loginUser_BadCredentials_ThrowsException()
        {
            when(authenticationManager.authenticate(
                any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials provided"));

            Exception exception = assertThrows(Exception.class, () -> {
                authService.loginUser(authRequest);
            });

            assertEquals("Incorrect Username and Password", exception.getMessage());
            assertTrue(exception.getCause() instanceof BadCredentialsException);

            verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
            verify(jpaUserDetailService, never()).loadUserByUsername(anyString()); 
            verify(jwtUtil, never()).generateToken(any(UserDetails.class));
            verify(userRepository, never()).findByEmail(anyString());
        }

        @Test
        void loginUser_AuthSuccessUserNotFound_ThrowsException()
        {
            String expectedJwt = "mockJwtToken123";
            Authentication mockAuthentication = mock(Authentication.class);
            when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                 .thenReturn(mockAuthentication);
            when(jpaUserDetailService.loadUserByUsername(authRequest.getEmail())).thenReturn(userDetails);
            when(jwtUtil.generateToken(userDetails)).thenReturn(expectedJwt);

            when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.empty());

            RuntimeException exception = assertThrows(RuntimeException.class, () -> {
                authService.loginUser(authRequest);
            });
            assertEquals("User Email Not Found.", exception.getMessage());

            verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
            verify(jpaUserDetailService).loadUserByUsername(authRequest.getEmail());
            verify(jwtUtil).generateToken(userDetails);
            verify(userRepository).findByEmail(authRequest.getEmail());
        }
    }
}
