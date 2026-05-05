package com.attijari.tijauth.service;

import com.attijari.tijauth.dto.CreateUserRequest;
import com.attijari.tijauth.dto.UpdateUserRequest;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.AgencyRepository;
import com.attijari.tijauth.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminUserService {

    private static final long START_AUTHENTICATOR = 1000;

    private final UserRepository userRepository;
    private final AgencyRepository agencyRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    public AdminUserService(UserRepository userRepository,
                            AgencyRepository agencyRepository,
                            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.agencyRepository = agencyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User createUser(CreateUserRequest request) {
        String email = blankToNull(request.getEmail());
        String phone = blankToNull(request.getPhone());
        if (email != null && userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email already in use");
        }
        if (phone != null && userRepository.findByPhone(phone).isPresent()) {
            throw new IllegalArgumentException("Phone already in use");
        }

        String authenticator = generateNextAuthenticator();

        User user = new User();
        user.setAuthenticator(authenticator);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null && !request.getRole().isBlank() ? request.getRole() : "USER");
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(email);
        user.setPhone(phone);
        user.setAddress(blankToNull(request.getAddress()));
        user.setMasterAgency(request.getMasterAgencyId() != null
                ? agencyRepository.findById(request.getMasterAgencyId()).orElse(null)
                : null);

        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        String email = blankToNull(request.getEmail());
        String phone = blankToNull(request.getPhone());
        if (email != null && userRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException("Email already in use");
        }
        if (phone != null && userRepository.existsByPhoneAndIdNot(phone, id)) {
            throw new IllegalArgumentException("Phone already in use");
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(email);
        user.setPhone(phone);
        user.setAddress(blankToNull(request.getAddress()));
        if (request.getRole() != null && !request.getRole().isBlank()) {
            user.setRole(request.getRole());
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        user.setMasterAgency(request.getMasterAgencyId() != null
                ? agencyRepository.findById(request.getMasterAgencyId()).orElse(null)
                : null);
        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id, String currentAuthenticator) {
        User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getAuthenticator().equals(currentAuthenticator)) {
            throw new IllegalArgumentException("Cannot delete your own account");
        }
        userRepository.delete(user);
    }

    private static String blankToNull(String s) {
        return s != null && !s.isBlank() ? s.trim() : null;
    }

    /**
     * Generates next unique numeric authenticator (1000, 1001, 1002, ...).
     */
    private String generateNextAuthenticator() {
        List<User> all = userRepository.findAll();
        long max = START_AUTHENTICATOR - 1;
        for (User u : all) {
            try {
                long n = Long.parseLong(u.getAuthenticator());
                if (n > max) max = n;
            } catch (NumberFormatException ignored) {
            }
        }
        return String.valueOf(max + 1);
    }
}
