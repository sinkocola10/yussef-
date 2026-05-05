package com.attijari.tijauth.controller;

import com.attijari.tijauth.dto.LoginResponse;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class MeController {

    private final UserRepository userRepository;

    public MeController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<LoginResponse.UserDto> me(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).build();
        }
        String authenticator = userDetails.getUsername();
        User user = userRepository.findByAuthenticator(authenticator)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(toDto(user));
    }

    @org.springframework.web.bind.annotation.PutMapping("/me")
    public ResponseEntity<LoginResponse.UserDto> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody com.attijari.tijauth.dto.UpdateProfileRequest request) {
        if (userDetails == null) {
            return ResponseEntity.status(401).build();
        }
        String authenticator = userDetails.getUsername();
        User user = userRepository.findByAuthenticator(authenticator)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());

        userRepository.save(user);

        return ResponseEntity.ok(toDto(user));
    }

    @org.springframework.web.bind.annotation.PutMapping("/me/avatar")
    public ResponseEntity<LoginResponse.UserDto> updateAvatar(
            @AuthenticationPrincipal UserDetails userDetails,
            @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody com.attijari.tijauth.dto.UpdateProfilePictureRequest request) {
        if (userDetails == null) {
            return ResponseEntity.status(401).build();
        }
        String authenticator = userDetails.getUsername();
        User user = userRepository.findByAuthenticator(authenticator)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setProfilePicture(request.getBase64Image());
        userRepository.save(user);

        return ResponseEntity.ok(toDto(user));
    }

    private LoginResponse.UserDto toDto(User user) {
        String masterAgencyName = user.getMasterAgency() != null ? user.getMasterAgency().getName() : null;
        return new LoginResponse.UserDto(
                user.getId(),
                user.getAuthenticator(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getProfilePicture(),
                masterAgencyName
        );
    }
}
