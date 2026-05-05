package com.attijari.tijauth.controller;

import com.attijari.tijauth.dto.AgencyCreateRequest;
import com.attijari.tijauth.dto.AgencyDto;
import com.attijari.tijauth.dto.GovernorateDto;
import com.attijari.tijauth.entity.Agency;
import com.attijari.tijauth.repository.AgencyRepository;
import com.attijari.tijauth.repository.UserRepository;
import com.attijari.tijauth.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/admin")
public class AdminAgenciesController {

    private static final List<GovernorateDto> GOVERNORATES = List.of(
            new GovernorateDto("11", "Tunis"),
            new GovernorateDto("12", "Ariana"),
            new GovernorateDto("13", "Ben Arous"),
            new GovernorateDto("14", "La Manouba"),
            new GovernorateDto("21", "Nabeul"),
            new GovernorateDto("22", "Zaghouan"),
            new GovernorateDto("23", "Bizerte"),
            new GovernorateDto("31", "Beja"),
            new GovernorateDto("32", "Jendouba"),
            new GovernorateDto("33", "Le Kef"),
            new GovernorateDto("34", "Siliana"),
            new GovernorateDto("41", "Kairouan"),
            new GovernorateDto("42", "Kasserine"),
            new GovernorateDto("43", "Sidi Bouzid"),
            new GovernorateDto("51", "Sousse"),
            new GovernorateDto("52", "Monastir"),
            new GovernorateDto("53", "Mahdia"),
            new GovernorateDto("61", "Sfax"),
            new GovernorateDto("71", "Gafsa"),
            new GovernorateDto("72", "Tozeur"),
            new GovernorateDto("73", "Kebili"),
            new GovernorateDto("81", "Gabes"),
            new GovernorateDto("82", "Medenine"),
            new GovernorateDto("83", "Tataouine")
    );

    private final AgencyRepository agencyRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public AdminAgenciesController(AgencyRepository agencyRepository,
                                   UserRepository userRepository,
                                   AuditService auditService) {
        this.agencyRepository = agencyRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @GetMapping("/governorates")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE', 'FRONT_OFFICE')")
    public ResponseEntity<List<GovernorateDto>> listGovernorates() {
        return ResponseEntity.ok(GOVERNORATES);
    }

    @GetMapping("/agencies")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE', 'FRONT_OFFICE')")
    public ResponseEntity<List<AgencyDto>> listAgencies(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        List<AgencyDto> dtos = agencyRepository.findAll().stream()
                .map(this::toDto)
                .toList();
        auditService.log(admin, "AGENCY_LIST_VIEWED", "agency", null, null);
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/agencies/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AgencyDto> getAgency(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return agencyRepository.findById(id)
                .map(agency -> {
                    auditService.log(admin, "AGENCY_VIEWED", "agency", id, agency.getName());
                    return ResponseEntity.ok(toDto(agency));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/agencies")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AgencyDto> createAgency(@Valid @RequestBody AgencyCreateRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Agency agency = new Agency();
        agency.setCode(request.getCode());
        agency.setName(request.getName());
        agency.setGovernorateCode(request.getGovernorateCode());
        agency.setAddress(request.getAddress() != null ? request.getAddress() : "");
        agency = agencyRepository.save(agency);
        auditService.log(admin, "AGENCY_CREATED", "agency", agency.getId(), agency.getName());
        return ResponseEntity.created(URI.create("/admin/agencies/" + agency.getId()))
                .body(toDto(agency));
    }

    @PutMapping("/agencies/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AgencyDto> updateAgency(@PathVariable Long id,
                                                  @Valid @RequestBody AgencyCreateRequest request,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return agencyRepository.findById(id)
                .map(agency -> {
                    agency.setCode(request.getCode());
                    agency.setName(request.getName());
                    agency.setGovernorateCode(request.getGovernorateCode());
                    agency.setAddress(request.getAddress() != null ? request.getAddress() : "");
                    agencyRepository.save(agency);
                    auditService.log(admin, "AGENCY_UPDATED", "agency", id, agency.getName());
                    return ResponseEntity.ok(toDto(agency));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/agencies/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteAgency(@PathVariable Long id,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Agency agency = agencyRepository.findById(id).orElse(null);
        if (agency == null) {
            return ResponseEntity.notFound().build();
        }
        long usersWithAgency = userRepository.countByMasterAgency_Id(id);
        if (usersWithAgency > 0) {
            return ResponseEntity.status(409).build();
        }
        String name = agency.getName();
        agencyRepository.delete(agency);
        auditService.log(admin, "AGENCY_DELETED", "agency", id, name);
        return ResponseEntity.noContent().build();
    }

    private AgencyDto toDto(Agency a) {
        return new AgencyDto(
                a.getId(),
                a.getCode(),
                a.getName(),
                a.getGovernorateCode(),
                a.getAddress()
        );
    }
}
