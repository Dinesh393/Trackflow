package com.trackflow.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.dao.UserDAO;
import com.trackflow.entity.EmailVerificationToken;
import com.trackflow.entity.User;
import com.trackflow.repository.EmailVerificationTokenRepository;

@Service
public class EmailVerificationService {

    private final EmailVerificationTokenRepository tokenRepository;
    private final EmailService emailService;
    private final UserDAO userDAO;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${trackflow.email-verification.expiration}")
    private long expiration;

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            EmailService emailService,
            UserDAO userDAO) {

        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.userDAO = userDAO;
    }

    // Generate secure random token
    private String generateToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Convert original token into SHA-256 hash
    private String hashToken(String token) {

        try {

            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (Exception exception) {

            throw new IllegalStateException(
                    "Unable to generate verification token hash"
            );
        }
    }

    // Create token and send verification email
    @Transactional
    public void sendVerificationEmail(User user) {

        String rawToken = generateToken();

        String tokenHash = hashToken(rawToken);

        // Invalidate previous tokens
        List<EmailVerificationToken> oldTokens =
                tokenRepository.findAllByUser_UserId(user.getUserId());

        LocalDateTime now = LocalDateTime.now();

        for (EmailVerificationToken oldToken : oldTokens) {
            oldToken.setUsedAt(now);
        }

        tokenRepository.saveAll(oldTokens);

        EmailVerificationToken verificationToken =
                new EmailVerificationToken();

        verificationToken.setUser(user);
        verificationToken.setTokenHash(tokenHash);

        verificationToken.setExpiryDate(
                now.plusNanos(expiration * 1_000_000L)
        );

        tokenRepository.save(verificationToken);

        // Send original token, never the hash
        emailService.sendVerificationEmail(
                user.getEmail(),
                user.getFirstName(),
                rawToken
        );
    }

    // Verify email
    @Transactional
    public void verifyEmail(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Verification token is required"
            );
        }

        String tokenHash = hashToken(rawToken);

        EmailVerificationToken verificationToken =
                tokenRepository.findByTokenHash(tokenHash)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid verification link"
                                )
                        );

        User user = verificationToken.getUser();

        // Handle repeated verification requests
        if (verificationToken.getUsedAt() != null) {

            if (user.isEmailVerified()) {
                return;
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This verification link has already been used"
            );
        }

        // Check expiration
        if (verificationToken.getExpiryDate()
                .isBefore(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Verification link has expired"
            );
        }

        // Verify user email
        if (!user.isEmailVerified()) {

            user.setEmailVerified(true);

            userDAO.saveUser(user);
        }

        // Mark token as used
        verificationToken.setUsedAt(LocalDateTime.now());

        tokenRepository.save(verificationToken);
    }

    // Resend verification email
    @Transactional
    public void resendVerificationEmail(String email) {

        if (email == null || email.isBlank()) {
            return;
        }

        String normalizedEmail = email.trim().toLowerCase();

        User user = userDAO.findByEmail(normalizedEmail)
                .orElse(null);

        // Generic response prevents account enumeration
        if (user == null ||
                user.isEmailVerified() ||
                !user.isAccountStatus()) {

            return;
        }

        sendVerificationEmail(user);
    }
}