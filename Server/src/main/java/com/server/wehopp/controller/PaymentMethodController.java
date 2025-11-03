package com.server.wehopp.controller;

import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.service.PaymentMethodService;

import io.swagger.v3.oas.annotations.Operation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/paymentMethods")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PaymentMethodController {

    @Autowired
    private PaymentMethodService paymentMethodService;

    private Logger logger = LoggerFactory.getLogger(PaymentMethodController.class);

    @Operation(summary = "List user payment methods", description = "Get all payment methods for a user")
    @GetMapping
    public ResponseEntity<List<PaymentMethod>> getPaymentMethods(@RequestParam Long userId) {
        logger.debug("List payment methods userId={}", userId);
        return ResponseEntity.ok(paymentMethodService.getPaymentMethodsByUserId(userId));
    }

    @Operation(summary = "Add payment method", description = "Add a new payment method for a user")
    @PostMapping
    public ResponseEntity<PaymentMethod> addPaymentMethod(@RequestBody PaymentMethodRequest request) {
        logger.info("Add payment method userId={} type={} brand={}", request.getUserId(), request.getType(), request.getBrand());
        PaymentMethod savedMethod = paymentMethodService.addPaymentMethod(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedMethod);
    }

    @Operation(summary = "Delete payment method", description = "Delete a payment method by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePaymentMethod(@PathVariable Long id, @RequestParam Long userId) {
        logger.warn("Delete payment method id={} userId={}", id, userId);
        paymentMethodService.deletePaymentMethod(id, userId);
        return ResponseEntity.noContent().build();
    }
}