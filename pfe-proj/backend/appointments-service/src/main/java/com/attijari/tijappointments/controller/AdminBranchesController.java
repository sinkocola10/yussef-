package com.attijari.tijappointments.controller;

import com.attijari.tijappointments.dto.BranchCreateRequest;
import com.attijari.tijappointments.dto.BranchDto;
import com.attijari.tijappointments.entity.Branch;
import com.attijari.tijappointments.repository.BranchRepository;
import com.attijari.tijappointments.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
public class AdminBranchesController {

    private final BranchRepository branchRepository;
    private final AuditService auditService;

    public AdminBranchesController(BranchRepository branchRepository,
                                   AuditService auditService) {
        this.branchRepository = branchRepository;
        this.auditService = auditService;
    }

    @GetMapping("/branches")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<BranchDto>> listBranches(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        List<BranchDto> dtos = branchRepository.findAll().stream()
                .map(this::toDto)
                .toList();
        auditService.log(admin, "BRANCH_LIST_VIEWED", "branch", null, null);
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/branches")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<BranchDto> createBranch(@Valid @RequestBody BranchCreateRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Branch branch = new Branch();
        branch.setCode(request.code());
        branch.setName(request.name());
        branch.setAddress(request.address() != null ? request.address() : "");
        branch = branchRepository.save(branch);
        auditService.log(admin, "BRANCH_CREATED", "branch", branch.getId(), branch.getName());
        return ResponseEntity.created(URI.create("/api/admin/branches/" + branch.getId()))
                .body(toDto(branch));
    }

    @PutMapping("/branches/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<BranchDto> updateBranch(@PathVariable Long id,
                                                  @Valid @RequestBody BranchCreateRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return branchRepository.findById(id)
                .map(branch -> {
                    branch.setCode(request.code());
                    branch.setName(request.name());
                    branch.setAddress(request.address() != null ? request.address() : "");
                    branchRepository.save(branch);
                    auditService.log(admin, "BRANCH_UPDATED", "branch", id, branch.getName());
                    return ResponseEntity.ok(toDto(branch));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/branches/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteBranch(@PathVariable Long id,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Optional<Branch> opt = branchRepository.findById(id);
        if (opt.isPresent()) {
            Branch branch = opt.get();
            String name = branch.getName();
            branchRepository.delete(branch);
            auditService.log(admin, "BRANCH_DELETED", "branch", id, name);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private BranchDto toDto(Branch b) {
        return new BranchDto(b.getId(), b.getCode(), b.getName(), b.getAddress());
    }
}


