package com.trackflow.service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.trackflow.entity.User;

/** Mails the dashboard contact form to the support inbox. */
@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private static final int MAX_PER_HOUR = 5;

    private final JavaMailSender mailSender;

    // Recent send times per user, so the form cannot flood the inbox.
    private final Map<Integer, Deque<Instant>> recent = new ConcurrentHashMap<>();

    @Value("${trackflow.mail.from}")
    private String senderEmail;

    @Value("${trackflow.contact.email:hellotrackflow@gmail.com}")
    private String supportEmail;

    public ContactService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void send(User user, String subject, String text) {

        checkLimit(user.getUserId());

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(supportEmail);
        // Pressing Reply in the inbox answers the user directly.
        message.setReplyTo(user.getEmail());
        message.setSubject("[TrackFlow Contact] "
                + subject.replaceAll("[\\r\\n]+", " ").strip());
        message.setText(
                "Name: " + user.getFirstName() + " " + user.getLastName() + "\n"
                + "Account email: " + user.getEmail() + "\n\n"
                + text.strip());

        try {
            mailSender.send(message);
        } catch (MailException exception) {
            log.error("Contact message could not be sent", exception);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to send your message right now. Please try again later.");
        }
    }

    private void checkLimit(int userId) {
        Deque<Instant> times = recent.computeIfAbsent(userId, id -> new ArrayDeque<>());

        synchronized (times) {
            Instant cutoff = Instant.now().minus(Duration.ofHours(1));
            while (!times.isEmpty() && times.peekFirst().isBefore(cutoff)) {
                times.pollFirst();
            }
            if (times.size() >= MAX_PER_HOUR) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                        "Too many messages. Please try again after some time.");
            }
            times.addLast(Instant.now());
        }
    }
}
