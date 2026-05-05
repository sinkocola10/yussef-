package com.attijari.tijappointments.controller;

import com.attijari.tijappointments.dto.ServiceCreateRequest;
import com.attijari.tijappointments.dto.ServiceDto;
import com.attijari.tijappointments.entity.Service;
import com.attijari.tijappointments.repository.ServiceRepository;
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
public class AdminServicesController {

    private final ServiceRepository serviceRepository;
    private final AuditService auditService;

    public AdminServicesController(ServiceRepository serviceRepository, AuditService auditService) {
        this.serviceRepository = serviceRepository;
        this.auditService = auditService;
    }

    @GetMapping("/services")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<ServiceDto>> listServices(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        List<ServiceDto> dtos = serviceRepository.findAll().stream()
                .map(this::toDto)
                .toList();
        auditService.log(admin, "SERVICE_LIST_VIEWED", "service", null, null);
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/services")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ServiceDto> createService(@Valid @RequestBody ServiceCreateRequest request,
                                                    @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Service service = new Service();
        service.setKey(request.key());
        service.setName(request.name());
        service = serviceRepository.save(service);
        auditService.log(admin, "SERVICE_CREATED", "service", service.getId(), service.getName());
        return ResponseEntity.created(URI.create("/api/admin/services/" + service.getId()))
                .body(toDto(service));
    }

    @PutMapping("/services/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ServiceDto> updateService(@PathVariable Long id,
                                                    @Valid @RequestBody ServiceCreateRequest request,
                                                    @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return serviceRepository.findById(id)
                .map(service -> {
                    service.setKey(request.key());
                    service.setName(request.name());
                    serviceRepository.save(service);
                    auditService.log(admin, "SERVICE_UPDATED", "service", id, service.getName());
                    return ResponseEntity.ok(toDto(service));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/services/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteService(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        Optional<Service> opt = serviceRepository.findById(id);
        if (opt.isPresent()) {
            Service service = opt.get();
            String name = service.getName();
            serviceRepository.delete(service);
            auditService.log(admin, "SERVICE_DELETED", "service", id, name);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private ServiceDto toDto(Service s) {
        return new ServiceDto(s.getId(), s.getKey(), s.getName());
    }
}

