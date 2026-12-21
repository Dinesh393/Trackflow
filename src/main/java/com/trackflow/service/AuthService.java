package com.trackflow.service;

import java.util.Locale;
import java.time.LocalDate;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.trackflow.exception.EmailAlreadyExistsException;
import com.trackflow.dao.UserDAO;
import com.trackflow.dto.AuthResponse;
import com.trackflow.dto.LoginRequest;
import com.trackflow.dto.RegisterRequest;
import com.trackflow.dto.UserResponse;
import com.trackflow.entity.User;
import com.trackflow.exception.InvalidCredentialsException;
import com.trackflow.exception.AccountDisabledException;
@Service
public class AuthService {

    @Autowired
    private UserDAO userDAO;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private static final Set<String> ALLOWED_USER_TYPES = Set.of(
            "STUDENT",
            "FREELANCER",
            "EMPLOYEE",
            "SOFTWARE ENGINEER",
            "DENTIST"
    );

    // User Registration
    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userDAO.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("Email already registered");
        }

        System.out.println("3. Email is available!");
        
        String userType = request.getUserType()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!ALLOWED_USER_TYPES.contains(userType)) {
            throw new RuntimeException("Invalid user type");
        }

        User user = new User();

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(email);
        user.setPhone(request.getPhone());
        user.setUserType(userType);
        user.setOrganization(request.getOrganization());
        user.setJobTitle(request.getJobTitle());

        // Encrypt password using BCrypt
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setAccountStatus(true);
        user.setApplicationStartDate(LocalDate.now());
        // Save user in database
        User savedUser = userDAO.saveUser(user);

        // Generate JWT
        String token = jwtService.generateToken(savedUser);

        UserResponse userResponse = convertToUserResponse(savedUser);

        return new AuthResponse(token, "Bearer", userResponse);
    }

    // User Login
    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userDAO.findByEmail(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password");
        }

        if (!user.isAccountStatus()) {
            throw new AccountDisabledException(
                    "Your account is disabled");
        }

        String token = jwtService.generateToken(user);

        UserResponse userResponse = convertToUserResponse(user);

        return new AuthResponse(token, "Bearer", userResponse);
    }

    // Convert User Entity into UserResponse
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