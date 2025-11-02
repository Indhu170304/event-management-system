package com.server.wehopp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.annotation.Description;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import com.server.wehopp.entity.User;
import com.server.wehopp.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class JpaUserDetailsTest {

    @Mock
    private UserRepository userRepository;
    
    @InjectMocks
    private JpaUserDetailService jpaUserDetailService;

    private User sampleUser;
    private User sampleOrganizer;
    private User userWithNullRole;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(1L);
        sampleUser.setEmail("user@example.com");
        sampleUser.setPassword("encodedPasswordUser");
        sampleUser.setRole("USER"); // Role in uppercase as stored in DB

        sampleOrganizer = new User();
        sampleOrganizer.setId(2L);
        sampleOrganizer.setEmail("org@example.com");
        sampleOrganizer.setPassword("encodedPasswordOrg");
        sampleOrganizer.setRole("ORGANIZER");

        userWithNullRole = new User();
        userWithNullRole.setId(3L);
        userWithNullRole.setEmail("nullrole@example.com");
        userWithNullRole.setPassword("encodedPasswordNull");
        userWithNullRole.setRole(null); // Explicitly null role
    }
    
    @Nested
    @Description("Load User by Username Tests")
    public class LoadUserByUsernameTests
    {
        @Test
        void loadUserByUsername_success_forROLE_USER()
        {
            String userEmail = sampleUser.getEmail();
            when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(sampleUser));
            
            UserDetails userDetails = jpaUserDetailService.loadUserByUsername(userEmail);

            GrantedAuthority expectedAuthority = new SimpleGrantedAuthority("ROLE_USER");

            assertNotNull(userDetails);
            assertEquals(userEmail, userDetails.getUsername());
            assertEquals(sampleUser.getPassword(), userDetails.getPassword());
            assertEquals(1, userDetails.getAuthorities().size());
            assertTrue(userDetails.getAuthorities().contains(expectedAuthority));
            verify(userRepository).findByEmail(userEmail);
        }

        @Test
        void loadUserByUsername_success_forROLE_ORGANIZER()
        {
            String orgEmail = sampleOrganizer.getEmail();
            when(userRepository.findByEmail(orgEmail)).thenReturn(Optional.of(sampleOrganizer));
            
            UserDetails userDetails = jpaUserDetailService.loadUserByUsername(orgEmail);

            GrantedAuthority expectedAuthority = new SimpleGrantedAuthority("ROLE_ORGANIZER");

            assertNotNull(userDetails);
            assertEquals(orgEmail, userDetails.getUsername());
            assertEquals(sampleOrganizer.getPassword(), userDetails.getPassword());
            assertEquals(1, userDetails.getAuthorities().size());
            assertTrue(userDetails.getAuthorities().contains(expectedAuthority));
            verify(userRepository).findByEmail(orgEmail);
        }

        @Test
        void loadUserByUsername_UserWithNullRoleFound_ReturnsUserDetailsWithEmptyAuthorities()
        {
            String nullRoleEmail = userWithNullRole.getEmail();

            when(userRepository.findByEmail(nullRoleEmail)).thenReturn(Optional.of(userWithNullRole));

            UserDetails userDetails = jpaUserDetailService.loadUserByUsername(nullRoleEmail);

            assertNotNull(userDetails);
            assertEquals(userDetails.getUsername(), nullRoleEmail);
            assertEquals(userWithNullRole.getPassword(), userDetails.getPassword());
            assertNotNull(userDetails);
            assertTrue(userDetails.getAuthorities().isEmpty());
            verify(userRepository).findByEmail(nullRoleEmail);
        }

        @Test
        void loadUserByUsername_UserNotFound_ThrowsUsernameNotFoundException()
        {
            String nonExistentEmail = "notfound@example.com";
            when(userRepository.findByEmail(nonExistentEmail)).thenReturn(Optional.empty());

            UsernameNotFoundException exception = assertThrows(UsernameNotFoundException.class, () -> {
                jpaUserDetailService.loadUserByUsername(nonExistentEmail);
            });

            assertEquals("User Not Found with email :" + nonExistentEmail, exception.getMessage());
            verify(userRepository).findByEmail(nonExistentEmail);
        }
    }
}
