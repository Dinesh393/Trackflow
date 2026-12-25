
package com.trackflow.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${trackflow.mail.from}")
    private String senderEmail;

    @Value("${trackflow.mail.sender-name}")
    private String senderName;

    @Value("${trackflow.frontend-url}")
    private String frontendUrl;

    @Value("${trackflow.email-verification.expiration}")
    private long verificationExpiration;

    @Value("${trackflow.password-reset.expiration}")
    private long passwordResetExpiration;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // Send email verification link
    public void sendVerificationEmail(
            String email,
            String firstName,
            String token) {

        String verificationLink =
                frontendUrl + "/verify-email?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Verify your TrackFlow account");

        message.setText(
                "Hi " + firstName + ",\n\n" +
                "Welcome to TrackFlow!\n\n" +
                "Please verify your email address using this link:\n\n" +
                verificationLink + "\n\n" +
                "This verification link expires in " +
                getExpirationMinutes(verificationExpiration) +
                " minutes.\n\n" +
                "If you didn't create this account, you can ignore this email.\n\n" +
                "Regards,\n" +
                senderName + " Team"
        );

        mailSender.send(message);
    }

    // Send password reset link
    public void sendPasswordResetEmail(
            String email,
            String firstName,
            String token) {

        String resetLink =
                frontendUrl + "/reset-password?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Reset your TrackFlow password");

        message.setText(
                "Hi " + firstName + ",\n\n" +
                "We received a request to reset your TrackFlow password.\n\n" +
                "Click the link below to reset your password:\n\n" +
                resetLink + "\n\n" +
                "This link expires in " +
                getExpirationMinutes(passwordResetExpiration) +
                " minutes and can only be used once.\n\n" +
                "If you didn't request a password reset, please ignore this email. " +
                "Your existing password will remain unchanged.\n\n" +
                "Regards,\n" +
                senderName + " Team"
        );

        mailSender.send(message);
    }

    private long getExpirationMinutes(long expirationMillis) {
        return (expirationMillis + 59_999L) / 60_000L;
    }
}
