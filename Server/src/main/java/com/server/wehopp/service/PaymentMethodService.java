package com.server.wehopp.service;

import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.PaymentMethodRepository;
import com.server.wehopp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;

@Service
public class PaymentMethodService {

    @Autowired
    private PaymentMethodRepository paymentMethodRepository;
    @Autowired
    private UserRepository userRepository;

    public List<PaymentMethod> getPaymentMethodsByUserId(Long userId) {
        return paymentMethodRepository.findByUserId(userId);
    }

    public PaymentMethod addPaymentMethod(PaymentMethodRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        PaymentMethod newMethod = new PaymentMethod();
        newMethod.setUser(user);
        newMethod.setType(request.getType());
        newMethod.setBrand(request.getBrand());
        newMethod.setBank(request.getBank());
        newMethod.setAccountNumber(request.getAccountNumber());
        newMethod.setExpiry(request.getExpiry());
        newMethod.setName(request.getName());

        return paymentMethodRepository.save(newMethod);
    }

    public void deletePaymentMethod(Long id, Long userId) {
        PaymentMethod toDelete = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("PaymentMethod not found"));

        if (!toDelete.getUser().getId().equals(userId)) {
            throw new SecurityException("User not authorized to delete this payment method");
        }
        
        paymentMethodRepository.delete(toDelete);
    }
}