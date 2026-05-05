package com.attijari.tijauth.controller;

import com.attijari.tijauth.dto.CreateUserRequest;
import com.attijari.tijauth.dto.UpdateUserRequest;
import com.attijari.tijauth.dto.UserListDto;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.UserRepository;
import com.attijari.tijauth.service.AdminUserService;
import com.attijari.tijauth.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
public class AdminUsersController {

    private final UserRepository userRepository;
    private final AdminUserService adminUserService;
    private final AuditService auditService;

    public AdminUsersController(UserRepository userRepository, AdminUserService adminUserService,
                                AuditService auditService) {
        this.userRepository = userRepository;
        this.adminUserService = adminUserService;
        this.auditService = auditService;
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<List<UserListDto>> listUsers(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        List<User> users = userRepository.findAll().stream()
                .filter(u -> "USER".equals(u.getRole()))
                .collect(Collectors.toList());

        if (currentAdmin != null && ("CHEF_AGENCE".equals(currentAdmin.getRole()) || "CHARGE".equals(currentAdmin.getRole()))
                && currentAdmin.getMasterAgency() != null) {
            Long agencyId = currentAdmin.getMasterAgency().getId();
            users = users.stream()
                    .filter(u -> u.getMasterAgency() != null && agencyId.equals(u.getMasterAgency().getId()))
                    .collect(Collectors.toList());
        }

        List<UserListDto> dtos = users.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        auditService.log(admin, "USER_LIST_VIEWED", "user", null, null);
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<UserListDto> getUser(@PathVariable Long id,
                                               @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        // Chef d'Agence can only view users in their agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            if (user.getMasterAgency() == null
                    || !currentAdmin.getMasterAgency().getId().equals(user.getMasterAgency().getId())) {
                return ResponseEntity.status(403).build();
            }
        }
        auditService.log(admin, "USER_VIEWED", "user", id, displayName(user));
        return ResponseEntity.ok(toDto(user));
    }

    @PostMapping("/users")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<UserListDto> createUser(@Valid @RequestBody CreateUserRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        // Chef d'Agence can only create users in their own agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            request.setMasterAgencyId(currentAdmin.getMasterAgency().getId());
        }

        User user = adminUserService.createUser(request);
        String details = displayName(user) + " (" + user.getAuthenticator() + ")";
        auditService.log(admin, "USER_CREATED", "user", user.getId(), details);
        return ResponseEntity.created(URI.create("/admin/users/" + user.getId()))
                .body(toDto(user));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<UserListDto> updateUser(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateUserRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        // Chef d'Agence can only update users in their agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            User targetUser = userRepository.findById(id).orElse(null);
            if (targetUser == null) return ResponseEntity.notFound().build();
            if (targetUser.getMasterAgency() == null
                    || !currentAdmin.getMasterAgency().getId().equals(targetUser.getMasterAgency().getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        User user = adminUserService.updateUser(id, request);
        auditService.log(admin, "USER_UPDATED", "user", id, displayName(user));
        return ResponseEntity.ok(toDto(user));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Chef d'Agence can only delete users in their agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            if (user.getMasterAgency() == null
                    || !currentAdmin.getMasterAgency().getId().equals(user.getMasterAgency().getId())) {
                return ResponseEntity.status(403).build();
            }
        }

        String details = displayName(user) + " (" + user.getAuthenticator() + ")";
        adminUserService.deleteUser(id, admin);
        auditService.log(admin, "USER_DELETED", "user", id, details);
        return ResponseEntity.noContent().build();
    }

    private String displayName(User user) {
        String first = user.getFirstName() != null ? user.getFirstName().trim() : "";
        String last = user.getLastName() != null ? user.getLastName().trim() : "";
        if (!first.isEmpty() || !last.isEmpty()) {
            return (first + " " + last).trim();
        }
        return user.getAuthenticator() != null ? user.getAuthenticator() : "User #" + user.getId();
    }

    private UserListDto toDto(User user) {
        var agency = user.getMasterAgency();
        return new UserListDto(
                user.getId(),
                user.getAuthenticator(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                agency != null ? agency.getId() : null,
                agency != null ? agency.getName() : null,
                user.getCreatedAt()
        );
    }
}
