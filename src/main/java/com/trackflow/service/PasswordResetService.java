package com.trackflow.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.dao.UserDAO;
import com.trackflow.entity.PasswordResetToken;
import com.trackflow.entity.User;
import com.trackflow.repository.PasswordResetTokenRepository;

@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final UserDAO userDAO;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${trackflow.password-reset.expiration}")
    private long expiration;

    public PasswordResetService(
            PasswordResetTokenRepository tokenRepository,
            UserDAO userDAO,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.tokenRepository = tokenRepository;
        this.userDAO = userDAO;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // Request password reset
    @Transactional
    public void forgotPassword(String email) {

        String normalizedEmail = email.trim()
                .toLowerCase(Locale.ROOT);

        User user = userDAO.findByEmail(normalizedEmail)
                .orElse(null);

        // Only active and verified users can reset passwords.
        // Do not reveal whether an email exists.
        if (user == null ||
                !user.isAccountStatus() ||
                !user.isEmailVerified()) {
            return;
        }

        // Invalidate previously generated reset links.
        tokenRepository.deleteAllByUser_UserId(
                user.getUserId()
        );

        // Generate a secure random token.
        String rawToken = generateToken();

        // Store only its SHA-256 hash.
        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                new PasswordResetToken();

        resetToken.setUser(user);
        resetToken.setTokenHash(tokenHash);

        resetToken.setExpiryDate(
                LocalDateTime.now().plusNanos(
                        expiration * 1_000_000L
                )
        );

        tokenRepository.save(resetToken);

        // Send the original token through email.
        emailService.sendPasswordResetEmail(
                user.getEmail(),
                user.getFirstName(),
                rawToken
        );
    }

    // Reset password
    @Transactional
    public void resetPassword(
            String rawToken,
            String newPassword) {

        if (rawToken == null || rawToken.isBlank()) {
            throw invalidResetLink();
        }

        // BCrypt supports a maximum of 72 UTF-8 bytes.
        if (newPassword == null ||
                newPassword.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password is too long"
            );
        }

        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                tokenRepository.findByTokenHashForUpdate(tokenHash)
                        .orElseThrow(this::invalidResetLink);

        // Check whether the link was already used or expired.
        if (resetToken.getUsedAt() != null ||
                !resetToken.getExpiryDate().isAfter(
                        LocalDateTime.now())) {

            throw invalidResetLink();
        }

        User user = resetToken.getUser();

        if (!user.isAccountStatus()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This account is disabled"
            );
        }

        // Encrypt the new password.
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        // Invalidate all previously issued JWTs.
        user.setTokenVersion(user.getTokenVersion() + 1);

        // No save() call needed: the user is managed by this transaction,
        // so the changes are written when it commits.

        // Invalidate all outstanding reset links for this user.
        tokenRepository.deleteAllByUser_UserId(
                user.getUserId()
        );
    }

    // Generate cryptographically secure random token.
    private String generateToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Generate SHA-256 hash.
    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Unable to generate token hash",
                    exception
            );
        }
    }

    private ResponseStatusException invalidResetLink() {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid or expired reset link"
        );
    }
}