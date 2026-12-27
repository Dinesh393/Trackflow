package com.trackflow.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.ContactRequest;
import com.trackflow.entity.User;
import com.trackflow.service.ContactService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    // Signed-in users only; name and email come from the account.
    @PostMapping
    public ResponseEntity<Map<String, String>> contact(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ContactRequest request) {

        contactService.send(user, request.getSubject(), request.getMessage());

        return ResponseEntity.ok(Map.of("message", "Your message has been sent."));
    }
}
