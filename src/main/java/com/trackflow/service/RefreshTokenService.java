package com.trackflow.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.dao.UserDAO;
import com.trackflow.entity.RefreshToken;
import com.trackflow.entity.User;
import com.trackflow.repository.RefreshTokenRepository;

/**
 * Refresh sessions. A session lasts a fixed period from the moment of login.
 * The refresh token is deliberately not rotated on each use: a tab closed
 * mid-request, or two tabs refreshing together, would otherwise lose the session.
 * Only a SHA-256 hash is stored, and every session can be revoked server side.
 */
@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repository;
    private final UserDAO userDAO;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${trackflow.refresh-token.expiration:604800000}")
    private long expirationMs;

    public RefreshTokenService(RefreshTokenRepository repository, UserDAO userDAO) {
        this.repository = repository;
        this.userDAO = userDAO;
    }

    public Duration lifetime() {
        return Duration.ofMillis(expirationMs);
    }

    @Transactional
    public String issueForEmail(String email) {
        User user = userDAO.findByEmail(email)
                .orElseThrow(this::invalidSession);
        if (!user.isAccountStatus() || !user.isEmailVerified()) throw invalidSession();

        repository.deleteExpired(user.getUserId(), LocalDateTime.now());

        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken entity = new RefreshToken();
        entity.setTokenHash(hash(rawToken));
        entity.setUser(user);
        entity.setTokenVersion(user.getTokenVersion());
        entity.setExpiresAt(LocalDateTime.now().plus(lifetime()));
        repository.save(entity);
        return rawToken;
    }

    /**
     * Returns the fully loaded owner of a valid refresh token.
     * An unusable token is removed; noRollbackFor keeps that removal.
     */
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public User authenticate(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) throw invalidSession();

        RefreshToken stored = repository.findByTokenHash(hash(rawToken))
                .orElseThrow(this::invalidSession);
        User user = stored.getUser();

        if (!stored.getExpiresAt().isAfter(LocalDateTime.now())
                || stored.getTokenVersion() != user.getTokenVersion()
                || !user.isAccountStatus()
                || !user.isEmailVerified()) {
            repository.delete(stored);
            throw invalidSession();
        }
        return user;
    }

    @Transactional
    public void revoke(String rawToken) {
        if (rawToken != null && !rawToken.isBlank()) {
            repository.deleteByTokenHash(hash(rawToken));
        }
    }

    @Transactional
    public void revokeAllForUser(int userId) {
        repository.deleteAllByUserId(userId);
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private ResponseStatusException invalidSession() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Session expired. Please log in again.");
    }
}
