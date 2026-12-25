
package com.trackflow.service;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.trackflow.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    // Generate signing key
    private SecretKey getSigningKey() {

        byte[] keyBytes = Decoders.BASE64.decode(secret);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate JWT token
    public String generateToken(User user) {

        Date issuedAt = new Date();

        Date expiryDate = new Date(
                issuedAt.getTime() + expiration
        );

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("userId", user.getUserId())
                .claim("userType", user.getUserType())
                .claim("tokenVersion", user.getTokenVersion())
                .issuedAt(issuedAt)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    // Extract email from token
    public String extractEmail(String token) {

        return extractAllClaims(token).getSubject();
    }

    // Extract claims after signature verification
    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Validate token
    public boolean isTokenValid(String token, User user) {

        Claims claims = extractAllClaims(token);

        String email = claims.getSubject();

        Integer tokenUserId =
                claims.get("userId", Integer.class);

        Integer tokenVersion =
                claims.get("tokenVersion", Integer.class);

        Date expiryDate = claims.getExpiration();

        return email != null
                && email.equals(user.getEmail())

                && tokenUserId != null
                && tokenUserId.equals(user.getUserId())

                && tokenVersion != null
                && tokenVersion.equals(user.getTokenVersion())

                && expiryDate != null
                && expiryDate.after(new Date());
    }
}
