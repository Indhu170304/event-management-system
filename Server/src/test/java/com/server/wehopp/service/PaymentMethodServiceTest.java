package com.server.wehopp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.annotation.Description;

import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.PaymentMethodRepository;
import com.server.wehopp.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;

@ExtendWith(MockitoExtension.class)
public class PaymentMethodServiceTest {
    
    @Mock 
    private PaymentMethodRepository paymentMethodRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PaymentMethodService paymentMethodService;

    @Captor 
    private ArgumentCaptor<PaymentMethod> paymentMethodCaptor;

    private User sampleUser;
    private PaymentMethod samplePaymentMethod;
    private PaymentMethodRequest sampleRequest;
    private Long sampleUserId = 1L;
    private Long samplePaymentMethodId = 10L;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(sampleUserId);
        sampleUser.setEmail("test@example.com");
        sampleUser.setUsername("tester");

        sampleRequest = new PaymentMethodRequest();
        sampleRequest.setUserId(sampleUserId);
        sampleRequest.setType("card");
        sampleRequest.setBrand("Visa");
        sampleRequest.setBank("Test Bank");
        sampleRequest.setAccountNumber("1234567890123456"); 
        sampleRequest.setExpiry("12/29");
        sampleRequest.setName("Test User");

        samplePaymentMethod = new PaymentMethod();
        samplePaymentMethod.setId(samplePaymentMethodId);
        samplePaymentMethod.setUser(sampleUser);
        samplePaymentMethod.setType("card");
        samplePaymentMethod.setBrand("Visa");
        samplePaymentMethod.setBank("Test Bank");
        samplePaymentMethod.setAccountNumber("************3456"); 
        samplePaymentMethod.setExpiry("12/29");
        samplePaymentMethod.setName("Test User");
    }

    @Nested
    @Description("Get PaymentMethods By UserId Tests")
    class GetPaymentMethodsTests {

        @Test
        void getPaymentMethodsByUserId_MethodsExist_ReturnsList() {

            List<PaymentMethod> methods = Collections.singletonList(samplePaymentMethod);
            when(paymentMethodRepository.findByUserId(sampleUserId)).thenReturn(methods);

            List<PaymentMethod> result = paymentMethodService.getPaymentMethodsByUserId(sampleUserId);

            
            assertNotNull(result);
            assertEquals(1, result.size());
            assertTrue(result.contains(samplePaymentMethod));
            verify(paymentMethodRepository).findByUserId(sampleUserId);
        }

        @Test
        void getPaymentMethodsByUserId_NoMethods_ReturnsEmptyList() {

            when(paymentMethodRepository.findByUserId(sampleUserId)).thenReturn(Collections.emptyList());

            List<PaymentMethod> result = paymentMethodService.getPaymentMethodsByUserId(sampleUserId);

            
            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(paymentMethodRepository).findByUserId(sampleUserId);
        }
    }

    @Nested
    @DisplayName("add PaymentMethod Tests")
    class AddPaymentMethodTests {

        @Test
        void addPaymentMethod_Success() {

            when(userRepository.findById(sampleRequest.getUserId())).thenReturn(Optional.of(sampleUser));

            when(paymentMethodRepository.save(any(PaymentMethod.class))).thenAnswer(invocation -> {
                PaymentMethod methodToSave = invocation.getArgument(0);
                methodToSave.setId(samplePaymentMethodId + 1); 
                assertEquals(sampleUser, methodToSave.getUser());
                return methodToSave;
            });


            PaymentMethod savedMethod = paymentMethodService.addPaymentMethod(sampleRequest);


            assertNotNull(savedMethod);
            assertEquals(samplePaymentMethodId+1, savedMethod.getId());
            assertEquals(sampleUser, savedMethod.getUser());
            assertEquals(sampleRequest.getBank(), savedMethod.getBank());
            assertEquals(sampleRequest.getExpiry(), savedMethod.getExpiry());

            verify(userRepository).findById(sampleRequest.getUserId());
            verify(paymentMethodRepository).save(paymentMethodCaptor.capture());

            PaymentMethod captured = paymentMethodCaptor.getValue();
            assertEquals(sampleUser, captured.getUser());
            assertEquals(captured.getBank(), sampleRequest.getBank());
            assertEquals(captured.getAccountNumber(), sampleRequest.getAccountNumber());
        }

        @Test
        void addPaymentMethod_UserNotFound_ThrowsException() {

            Long nonExistentUserId = 99L;
            sampleRequest.setUserId(nonExistentUserId); 
            when(userRepository.findById(nonExistentUserId)).thenReturn(Optional.empty());

            EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
                paymentMethodService.addPaymentMethod(sampleRequest);
            });

            assertEquals("User not found", exception.getMessage());
            verify(userRepository).findById(nonExistentUserId);
            verify(paymentMethodRepository, never()).save(any(PaymentMethod.class)); 
        }
    }

    @Nested
    @DisplayName("deletePaymentMethod Tests")
    class DeletePaymentMethodTests {

        @Test
        void deletePaymentMethod_Success() {

            samplePaymentMethod.setUser(sampleUser);
            when(paymentMethodRepository.findById(samplePaymentMethodId)).thenReturn(Optional.of(samplePaymentMethod));

            doNothing().when(paymentMethodRepository).delete(any(PaymentMethod.class));

            paymentMethodService.deletePaymentMethod(samplePaymentMethodId, sampleUserId);

            verify(paymentMethodRepository).findById(samplePaymentMethodId);
            verify(paymentMethodRepository).delete(samplePaymentMethod);
        }

        @Test
        @DisplayName("Should throw EntityNotFoundException when payment method does not exist")
        void deletePaymentMethod_NotFound_ThrowsException() {
  
            Long nonExistentMethodId = 99L;
            when(paymentMethodRepository.findById(nonExistentMethodId)).thenReturn(Optional.empty());

            EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
                paymentMethodService.deletePaymentMethod(nonExistentMethodId, sampleUserId);
            });

            assertEquals("PaymentMethod not found", exception.getMessage());
            verify(paymentMethodRepository).findById(nonExistentMethodId);
            verify(paymentMethodRepository, never()).delete(any(PaymentMethod.class)); 
        }

        @Test
        void deletePaymentMethod_UnauthorizedUser_ThrowsException() {

            Long unauthorizedUserId = 99L; 
            samplePaymentMethod.setUser(sampleUser); 
            when(paymentMethodRepository.findById(samplePaymentMethodId)).thenReturn(Optional.of(samplePaymentMethod));

            SecurityException exception = assertThrows(SecurityException.class, () -> {

                paymentMethodService.deletePaymentMethod(samplePaymentMethodId, unauthorizedUserId);
            });

            assertEquals("User not authorized to delete this payment method", exception.getMessage());
            verify(paymentMethodRepository).findById(samplePaymentMethodId);
            verify(paymentMethodRepository, never()).delete(any(PaymentMethod.class)); 
        }
    }
}
