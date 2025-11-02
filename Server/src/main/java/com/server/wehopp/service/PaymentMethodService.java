package com.server.wehopp.service;

import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.entity.User;
import com.server.wehopp.repository.PaymentMethodRepository;
import com.server.wehopp.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger logger = LoggerFactory.getLogger(PaymentMethodService.class);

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

        PaymentMethod saved = paymentMethodRepository.save(newMethod);
        logger.info("Payment method added id={} userId={} type={} brand={} ", saved.getId(), request.getUserId(), saved.getType(), saved.getBrand());
        return saved;
    }

    public void deletePaymentMethod(Long id, Long userId) {
        PaymentMethod toDelete = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("PaymentMethod not found"));

        if (!toDelete.getUser().getId().equals(userId)) {
            logger.warn("Unauthorized delete attempt for payment method id={} by userId={}", id, userId);
            throw new SecurityException("User not authorized to delete this payment method");
        }
        
        logger.info("Payment method deleted id={} userId={}", id, userId);
        paymentMethodRepository.delete(toDelete);
    }
}