package com.server.wehopp.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.junit.jupiter.api.Assertions.*;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.context.annotation.Description;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.server.wehopp.entity.User;
import com.server.wehopp.exception.InvalidCredentialsException;
import com.server.wehopp.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;



@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User testUser;
    private User existingUser;

    @BeforeEach
    void setUp()
    {   
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("Sriram");
        testUser.setEmail("sriram@gmail.com");
        testUser.setPassword("Dett123@");
        testUser.setRole("ORGANIZER");
        testUser.setPhone("9840072333");

        existingUser = new User();
        existingUser.setId(2L);
        existingUser.setUsername("Bala");
        existingUser.setEmail("bala@gmail.com");
        existingUser.setPassword("Dett123@");
        existingUser.setRole("USER");
        existingUser.setPhone("9234567890");
    }
@Nested
@Description("Get All Users Tests")
public class GetAllUsersTests
{
    @Test
    void getAllUser_success()
    {
        List<User> users = Arrays.asList(testUser, existingUser);
        when(userRepository.findAll()).thenReturn(users);
        List<User> res = userService.getAllUsers();
        assertNotNull(res);
        assertSame(users, res);
        verify(userRepository).findAll();
    }
}

@Nested
@Description("Update User Tests")
public class UpdateUserTests
{
    @Test
    void updateUser_success()
    {
        User updateInfo = new User();
        updateInfo.setUsername("updatedName");
        updateInfo.setEmail("updatedmail@gmail.com");
        updateInfo.setPhone("2345678972");

        when(userRepository.findById(existingUser.getId())).thenReturn(Optional.of(existingUser));
        when(userRepository.findByEmail(updateInfo.getEmail())).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(inv->inv.getArgument(0));
        
        User updatedUser = userService.updatUser(existingUser.getId(), updateInfo);

        assertEquals(updateInfo.getUsername(), updatedUser.getUsername());
        assertEquals(updateInfo.getEmail(), updatedUser.getEmail());
        assertEquals(updateInfo.getPhone(), updatedUser.getPhone());
        assertNotNull(updatedUser);
        verify(userRepository).findById(existingUser.getId());
        verify(userRepository).findByEmail(updateInfo.getEmail());
        verify(userRepository).save(existingUser);
    }

    @Test
    void updateUser_UserNotFound_throwsException()
    {
        Long nonExistingId = 67L;
        when(userRepository.findById(nonExistingId)).thenReturn(Optional.empty());
        EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, ()->{
            userService.updatUser(nonExistingId, existingUser);
        });

        assertEquals(exception.getMessage(), "User not found with id: "+ nonExistingId);
        verify(userRepository).findById(nonExistingId);
        verify(userRepository, never()).findByEmail(anyString());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateUser_EmailInUse_throwsExceptiion()
    {
        User updateInfo = new User();
        updateInfo.setEmail(testUser.getEmail());
        updateInfo.setUsername("kaviya");
        updateInfo.setPhone("2233443311");

        when(userRepository.findById(existingUser.getId())).thenReturn(Optional.of(existingUser));
        when(userRepository.findByEmail(updateInfo.getEmail())).thenReturn(Optional.of(testUser));

        RuntimeException exception = assertThrows(RuntimeException.class, ()->{
            userService.updatUser(existingUser.getId(), updateInfo);
        });

        assertEquals(exception.getMessage(), "Email already in use");
        verify(userRepository).findById(existingUser.getId());
        verify(userRepository).findByEmail(updateInfo.getEmail());
        verify(userRepository, never()).save(any(User.class));
    }
}

@Nested
@Description("Change Password Tests")
public class ChangePasswordTests
{
    @Test
    void changePassword_success()
    {
        String currentPassword = "currentPassword";
        String newPassword = "newPass123@";
        String newEncodedPass = "newEncodedPassword";


        when(userRepository.findById(existingUser.getId())).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches(currentPassword, existingUser.getPassword())).thenReturn(true);
        when(passwordEncoder.encode(newPassword)).thenReturn(newEncodedPass);
        when(userRepository.save(any(User.class))).thenReturn(existingUser);
        
        boolean res = userService.changePassword(existingUser.getId(), currentPassword, newPassword);

        assertTrue(res);
        assertEquals(existingUser.getPassword(), newEncodedPass);
        verify(userRepository).findById(existingUser.getId());
        verify(passwordEncoder).encode(newPassword);
        verify(userRepository).save(existingUser);
    }

    @Test
    void changePassword_CurrentPassword_NotMatching_throwsException()
    {
        String wrongCurrentPassword = "wrongRawPassword";
        when(userRepository.findById(existingUser.getId())).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches(wrongCurrentPassword, existingUser.getPassword())).thenReturn(false);
        InvalidCredentialsException exception = assertThrows(InvalidCredentialsException.class, () -> {
            userService.changePassword(existingUser.getId(), wrongCurrentPassword, "newPassword");
        });

        assertEquals(exception.getMessage(), "Current password is incorrect");
        verify(userRepository).findById(existingUser.getId());
        verify(passwordEncoder).matches(wrongCurrentPassword, existingUser.getPassword());
        verify(passwordEncoder, never()).encode(anyString());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void changePassword_UserNotFound_throwsException()
    {
        Long nonExistentId = 99L;
        when(userRepository.findById(nonExistentId)).thenReturn(Optional.empty());
        EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
            userService.changePassword(nonExistentId, "current", "new");
        });

        assertEquals(exception.getMessage(), "User not found with id: " + nonExistentId);
        verify(userRepository).findById(nonExistentId);
        verify(passwordEncoder, never()).matches(anyString(), anyString());
        verify(passwordEncoder, never()).encode(anyString());
        verify(userRepository, never()).save(any(User.class));
    }
}
}
