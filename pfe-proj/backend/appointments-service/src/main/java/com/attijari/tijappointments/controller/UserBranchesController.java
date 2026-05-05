package com.attijari.tijappointments.controller;

import com.attijari.tijappointments.dto.BranchDto;
import com.attijari.tijappointments.entity.Branch;
import com.attijari.tijappointments.repository.BranchRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserBranchesController {

    private final BranchRepository branchRepository;

    public UserBranchesController(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @GetMapping("/branches")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<BranchDto>> listBranches() {
        List<BranchDto> dtos = branchRepository.findAll().stream()
                .map(b -> new BranchDto(b.getId(), b.getCode(), b.getName(), b.getAddress()))
                .toList();
        return ResponseEntity.ok(dtos);
    }
}

