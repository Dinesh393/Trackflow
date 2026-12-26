package com.trackflow.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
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

    @Transactional
    public String issueForEmail(String email) {
        User user = userDAO.findByEmail(email)
                .orElseThrow(this::invalidSession);
        return createToken(user);
    }

    @Transactional
    public String rotate(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) throw invalidSession();

        String tokenHash = hash(rawToken);
        RefreshToken stored = repository.findByTokenHash(tokenHash)
                .orElseThrow(this::invalidSession);
        User user = stored.getUser();

        if (!stored.getExpiresAt().isAfter(LocalDateTime.now())
                || stored.getTokenVersion() != user.getTokenVersion()
                || !user.isAccountStatus()
                || !user.isEmailVerified()) {
            repository.delete(stored);
            throw invalidSession();
        }

        // Remove the old credential before issuing its replacement.
        repository.delete(stored);
        repository.flush();
        return createToken(user);
    }

    @Transactional(readOnly = true)
    public User findUserForIssuedToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) throw invalidSession();
        return repository.findByTokenHash(hash(rawToken))
                .map(RefreshToken::getUser)
                .orElseThrow(this::invalidSession);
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

    private String createToken(User user) {
        if (!user.isAccountStatus() || !user.isEmailVerified()) throw invalidSession();

        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken entity = new RefreshToken();
        entity.setTokenHash(hash(rawToken));
        entity.setUser(user);
        entity.setTokenVersion(user.getTokenVersion());
        entity.setExpiresAt(LocalDateTime.now().plusNanos(expirationMs * 1_000_000L));
        repository.save(entity);
        return rawToken;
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
