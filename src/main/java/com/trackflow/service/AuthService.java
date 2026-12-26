package com.trackflow.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Set;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.UserDAO;
import com.trackflow.dto.AuthResponse;
import com.trackflow.dto.LoginRequest;
import com.trackflow.dto.RegisterRequest;
import com.trackflow.dto.RegistrationResponse;
import com.trackflow.dto.UserResponse;
import com.trackflow.entity.User;
import com.trackflow.exception.AccountDisabledException;
import com.trackflow.exception.EmailAlreadyExistsException;
import com.trackflow.exception.InvalidCredentialsException;

@Service
public class AuthService {

    private final UserDAO userDAO;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailVerificationService emailVerificationService;

    private static final Set<String> ALLOWED_USER_TYPES = Set.of(
            "STUDENT",
            "FREELANCER",
            "EMPLOYEE",
            "SOFTWARE ENGINEER",
            "DENTIST"
    );

    public AuthService(
            UserDAO userDAO,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailVerificationService emailVerificationService) {

        this.userDAO = userDAO;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailVerificationService = emailVerificationService;
    }

    // Registration
    @Transactional
    public RegistrationResponse register(RegisterRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userDAO.existsByEmail(email)) {
            throw new EmailAlreadyExistsException(
                    "Email already registered"
            );
        }

        String userType = request.getUserType()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!ALLOWED_USER_TYPES.contains(userType)) {
            throw new IllegalArgumentException("Invalid user type");
        }

        User user = new User();

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(email);
        user.setPhone(request.getPhone());
        user.setUserType(userType);
        user.setOrganization(request.getOrganization());
        user.setJobTitle(request.getJobTitle());

        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setAccountStatus(true);

        user.setEmailVerified(false);

        user.setTermsAccepted(request.isTermsAccepted());
        user.setTermsAcceptedAt(LocalDateTime.now());
        user.setTermsVersion("1.0");

        user.setApplicationStartDate(LocalDate.now());

        User savedUser = userDAO.saveUser(user);

        emailVerificationService.sendVerificationEmail(savedUser);

        return new RegistrationResponse(
                "Registration successful. Please check your email to verify your account.",
                savedUser.getEmail()
        );
    }

    // Login
    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userDAO.findByEmail(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        if (!user.isAccountStatus()) {
            throw new AccountDisabledException(
                    "Your account is disabled"
            );
        }

        if (!user.isEmailVerified()) {
            throw new InvalidCredentialsException(
                    "Please verify your email before logging in."
            );
        }

        String token = jwtService.generateToken(user);

        UserResponse userResponse = convertToUserResponse(user);

        return new AuthResponse(
                token,
                "Bearer",
                userResponse
        );
    }

    /** Creates the same authentication payload used by the normal login flow. */
    public AuthResponse createAuthResponse(User user) {
        if (user == null || !user.isAccountStatus() || !user.isEmailVerified()) {
            throw new InvalidCredentialsException("Account is not eligible for login.");
        }
        return new AuthResponse(jwtService.generateToken(user), "Bearer", convertToUserResponse(user));
    }

    // Convert User entity into UserResponse
    private UserResponse convertToUserResponse(User user) {

        UserResponse response = new UserResponse();

        response.setUserId(user.getUserId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setApplicationStartDate(user.getApplicationStartDate());
        response.setUserType(user.getUserType());
        response.setOrganization(user.getOrganization());
        response.setJobTitle(user.getJobTitle());
        response.setAccountStatus(user.isAccountStatus());
        response.setCreatedAt(user.getCreatedAt());

        return response;
    }
}