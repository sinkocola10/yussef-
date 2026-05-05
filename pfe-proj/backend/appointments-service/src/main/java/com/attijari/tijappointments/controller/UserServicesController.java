package com.attijari.tijappointments.controller;

import com.attijari.tijappointments.dto.ServiceDto;
import com.attijari.tijappointments.entity.Service;
import com.attijari.tijappointments.repository.ServiceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserServicesController {

    private final ServiceRepository serviceRepository;

    public UserServicesController(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @GetMapping("/services")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<ServiceDto>> listServices() {
        List<ServiceDto> dtos = serviceRepository.findAll().stream()
                .map(s -> new ServiceDto(s.getId(), s.getKey(), s.getName()))
                .toList();
        return ResponseEntity.ok(dtos);
    }
}

