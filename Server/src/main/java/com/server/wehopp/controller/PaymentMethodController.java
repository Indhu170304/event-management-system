package com.server.wehopp.controller;

import com.server.wehopp.dto.PaymentMethodRequest;
import com.server.wehopp.entity.PaymentMethod;
import com.server.wehopp.service.PaymentMethodService;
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

    @GetMapping
    public ResponseEntity<List<PaymentMethod>> getPaymentMethods(@RequestParam Long userId) {
        return ResponseEntity.ok(paymentMethodService.getPaymentMethodsByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<PaymentMethod> addPaymentMethod(@RequestBody PaymentMethodRequest request) {
        PaymentMethod savedMethod = paymentMethodService.addPaymentMethod(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedMethod);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePaymentMethod(@PathVariable Long id, @RequestParam Long userId) {
        paymentMethodService.deletePaymentMethod(id, userId);
        return ResponseEntity.noContent().build();
    }
}