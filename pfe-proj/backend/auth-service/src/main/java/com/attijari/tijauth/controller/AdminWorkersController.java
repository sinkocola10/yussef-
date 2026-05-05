package com.attijari.tijauth.controller;

import com.attijari.tijauth.dto.CreateWorkerRequest;
import com.attijari.tijauth.dto.UpdateWorkerRequest;
import com.attijari.tijauth.dto.WorkerDto;
import com.attijari.tijauth.entity.AdminRole;
import com.attijari.tijauth.entity.Role;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.AgencyRepository;
import com.attijari.tijauth.repository.RoleRepository;
import com.attijari.tijauth.repository.UserRepository;
import com.attijari.tijauth.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
public class AdminWorkersController {

    private static final Set<String> CHEF_ALLOWED_ROLES = Set.of("CHARGE", "FRONT_OFFICE");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AgencyRepository agencyRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public AdminWorkersController(UserRepository userRepository,
                                  RoleRepository roleRepository,
                                  AgencyRepository agencyRepository,
                                  PasswordEncoder passwordEncoder,
                                  AuditService auditService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.agencyRepository = agencyRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    /**
     * Returns the list of available admin roles.
     */
    @GetMapping("/roles")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<String>> listRoles(@AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        List<String> roles;
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())) {
            // Chef d'Agence can only assign CHARGE or FRONT_OFFICE
            roles = CHEF_ALLOWED_ROLES.stream().sorted().collect(Collectors.toList());
        } else {
            roles = Arrays.stream(AdminRole.values())
                    .map(Enum::name)
                    .collect(Collectors.toList());
        }
        return ResponseEntity.ok(roles);
    }

    @GetMapping("/workers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<WorkerDto>> listWorkers(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        List<User> workers = userRepository.findAll().stream()
                .filter(u -> AdminRole.isAdminRole(u.getRole()))
                .collect(Collectors.toList());

        // Chef d'Agence sees only workers in their agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            Long agencyId = currentAdmin.getMasterAgency().getId();
            workers = workers.stream()
                    .filter(u -> u.getMasterAgency() != null && agencyId.equals(u.getMasterAgency().getId()))
                    .collect(Collectors.toList());
        }

        List<WorkerDto> dtos = workers.stream().map(this::toDto).collect(Collectors.toList());
        auditService.log(admin, "WORKER_LIST_VIEWED", "worker", null, null);
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/workers/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<WorkerDto> getWorker(@PathVariable Long id,
                                               @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        User worker = userRepository.findById(id).orElse(null);
        if (worker == null || !AdminRole.isAdminRole(worker.getRole())) {
            return ResponseEntity.notFound().build();
        }
        if (!canAccessWorker(currentAdmin, worker)) {
            return ResponseEntity.status(403).build();
        }
        auditService.log(admin, "WORKER_VIEWED", "worker", id, displayName(worker));
        return ResponseEntity.ok(toDto(worker));
    }

    @PostMapping("/workers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<WorkerDto> createWorker(@Valid @RequestBody CreateWorkerRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        // Validate that role is a valid admin role
        if (!AdminRole.isAdminRole(request.getRole())) {
            return ResponseEntity.badRequest().build();
        }

        // Chef d'Agence restrictions
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())) {
            if (!CHEF_ALLOWED_ROLES.contains(request.getRole())) {
                return ResponseEntity.status(403).build();
            }
            // Force agency to their own
            if (currentAdmin.getMasterAgency() != null) {
                request.setMasterAgencyId(currentAdmin.getMasterAgency().getId());
            }
        }

        // Validate role exists in roles table
        Role roleEntity = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Invalid role: " + request.getRole()));

        String email = blankToNull(request.getEmail());
        String phone = blankToNull(request.getPhone());
        if (email != null && userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email already in use");
        }
        if (phone != null && userRepository.findByPhone(phone).isPresent()) {
            throw new IllegalArgumentException("Phone already in use");
        }

        String authenticator = generateNextAuthenticator();

        User worker = new User();
        worker.setAuthenticator(authenticator);
        worker.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        worker.setRole(request.getRole());
        worker.setRoleEntity(roleEntity);
        worker.setFirstName(request.getFirstName());
        worker.setLastName(request.getLastName());
        worker.setEmail(email);
        worker.setPhone(phone);
        worker.setMasterAgency(request.getMasterAgencyId() != null
                ? agencyRepository.findById(request.getMasterAgencyId()).orElse(null)
                : null);

        worker = userRepository.save(worker);
        String details = displayName(worker) + " (" + worker.getAuthenticator() + ") role=" + worker.getRole();
        auditService.log(admin, "WORKER_CREATED", "worker", worker.getId(), details);
        return ResponseEntity.created(URI.create("/admin/workers/" + worker.getId()))
                .body(toDto(worker));
    }

    @PutMapping("/workers/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<WorkerDto> updateWorker(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateWorkerRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        User worker = userRepository.findById(id).orElse(null);
        if (worker == null || !AdminRole.isAdminRole(worker.getRole())) {
            return ResponseEntity.notFound().build();
        }

        if (!canAccessWorker(currentAdmin, worker)) {
            return ResponseEntity.status(403).build();
        }

        if (!AdminRole.isAdminRole(request.getRole())) {
            return ResponseEntity.badRequest().build();
        }

        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())) {
            if (!CHEF_ALLOWED_ROLES.contains(request.getRole())) {
                return ResponseEntity.status(403).build();
            }
        }

        Role roleEntity = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new IllegalArgumentException("Invalid role: " + request.getRole()));

        String email = blankToNull(request.getEmail());
        String phone = blankToNull(request.getPhone());
        if (email != null && userRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException("Email already in use");
        }
        if (phone != null && userRepository.existsByPhoneAndIdNot(phone, id)) {
            throw new IllegalArgumentException("Phone already in use");
        }

        worker.setFirstName(request.getFirstName());
        worker.setLastName(request.getLastName());
        worker.setEmail(email);
        worker.setPhone(phone);
        worker.setRole(request.getRole());
        worker.setRoleEntity(roleEntity);
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            worker.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        // Chef d'Agence forces their agency
        if (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null) {
            worker.setMasterAgency(currentAdmin.getMasterAgency());
        } else {
            worker.setMasterAgency(request.getMasterAgencyId() != null
                    ? agencyRepository.findById(request.getMasterAgencyId()).orElse(null)
                    : null);
        }

        worker = userRepository.save(worker);
        auditService.log(admin, "WORKER_UPDATED", "worker", id, displayName(worker));
        return ResponseEntity.ok(toDto(worker));
    }

    @DeleteMapping("/workers/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<Void> deleteWorker(@PathVariable Long id,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        User currentAdmin = userRepository.findByAuthenticator(admin).orElse(null);

        User worker = userRepository.findById(id).orElse(null);
        if (worker == null || !AdminRole.isAdminRole(worker.getRole())) {
            return ResponseEntity.notFound().build();
        }

        if (!canAccessWorker(currentAdmin, worker)) {
            return ResponseEntity.status(403).build();
        }

        // Prevent self-deletion
        if (currentAdmin != null && currentAdmin.getId().equals(worker.getId())) {
            return ResponseEntity.badRequest().build();
        }

        String details = displayName(worker) + " (" + worker.getAuthenticator() + ")";
        userRepository.delete(worker);
        auditService.log(admin, "WORKER_DELETED", "worker", id, details);
        return ResponseEntity.noContent().build();
    }

    // --- Helpers ---

    private boolean canAccessWorker(User currentAdmin, User worker) {
        if (currentAdmin == null) return false;
        if ("SUPER_ADMIN".equals(currentAdmin.getRole())) return true;
        if ("CHEF_AGENCE".equals(currentAdmin.getRole())
                && currentAdmin.getMasterAgency() != null
                && worker.getMasterAgency() != null) {
            return currentAdmin.getMasterAgency().getId().equals(worker.getMasterAgency().getId());
        }
        return false;
    }

    private String displayName(User user) {
        String first = user.getFirstName() != null ? user.getFirstName().trim() : "";
        String last = user.getLastName() != null ? user.getLastName().trim() : "";
        if (!first.isEmpty() || !last.isEmpty()) {
            return (first + " " + last).trim();
        }
        return user.getAuthenticator() != null ? user.getAuthenticator() : "Worker #" + user.getId();
    }

    private WorkerDto toDto(User u) {
        var agency = u.getMasterAgency();
        return new WorkerDto(
                u.getId(),
                u.getAuthenticator(),
                u.getRole(),
                u.getFirstName(),
                u.getLastName(),
                u.getEmail(),
                u.getPhone(),
                agency != null ? agency.getId() : null,
                agency != null ? agency.getName() : null,
                u.getCreatedAt()
        );
    }

    private static String blankToNull(String s) {
        return s != null && !s.isBlank() ? s.trim() : null;
    }

    private String generateNextAuthenticator() {
        long max = 1999;
        for (User u : userRepository.findAll()) {
            try {
                long n = Long.parseLong(u.getAuthenticator());
                if (n > max) max = n;
            } catch (NumberFormatException ignored) {
            }
        }
        return String.valueOf(max + 1);
    }
}
