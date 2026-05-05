package com.attijari.tijappointments.controller;

import com.attijari.tijappointments.dto.AppointmentDto;
import com.attijari.tijappointments.dto.AppointmentStatusRequest;
import com.attijari.tijappointments.entity.Appointment;
import com.attijari.tijappointments.entity.UserRef;
import com.attijari.tijappointments.repository.AppointmentRepository;
import com.attijari.tijappointments.repository.UserRefRepository;
import com.attijari.tijappointments.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminAppointmentsController {

    private final AppointmentRepository appointmentRepository;
    private final UserRefRepository userRefRepository;
    private final AuditService auditService;

    public AdminAppointmentsController(AppointmentRepository appointmentRepository,
                                       UserRefRepository userRefRepository,
                                       AuditService auditService) {
        this.appointmentRepository = appointmentRepository;
        this.userRefRepository = userRefRepository;
        this.auditService = auditService;
    }

    @GetMapping("/appointments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE', 'FRONT_OFFICE')")
    public ResponseEntity<List<AppointmentDto>> listAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        List<Appointment> appointments = appointmentRepository.findAll(
                Sort.by(Sort.Order.desc("createdAt").with(Sort.NullHandling.NULLS_LAST)));
        Map<Long, UserRef> users = userRefRepository.findAll().stream()
                .collect(Collectors.toMap(UserRef::getId, u -> u));
        List<AppointmentDto> dtos = appointments.stream()
                .map(a -> toDto(a, users.get(a.getUserId())))
                .toList();
        auditService.log(admin, "APPOINTMENT_LIST_VIEWED", "appointment", null, null);
        return ResponseEntity.ok(dtos);
    }

    @PatchMapping("/appointments/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE', 'FRONT_OFFICE')")
    public ResponseEntity<AppointmentDto> updateStatus(@PathVariable Long id,
                                                       @Valid @RequestBody AppointmentStatusRequest request,
                                                       @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return appointmentRepository.findById(id)
                .map(appointment -> {
                    appointment.setStatus(request.status());
                    appointmentRepository.save(appointment);
                    String details = "status → " + request.status();
                    auditService.log(admin, "APPOINTMENT_STATUS_UPDATED", "appointment", id, details);
                    UserRef user = userRefRepository.findById(appointment.getUserId()).orElse(null);
                    return ResponseEntity.ok(toDto(appointment, user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private AppointmentDto toDto(Appointment a, UserRef user) {
        String userName = user != null ? user.getFullName() : "User #" + a.getUserId();
        String timeStr = a.getTime().getHour() < 12
                ? String.format("%02d:%02d AM", a.getTime().getHour() == 0 ? 12 : a.getTime().getHour(), a.getTime().getMinute())
                : String.format("%02d:%02d PM", a.getTime().getHour() == 12 ? 12 : a.getTime().getHour() - 12, a.getTime().getMinute());
        return new AppointmentDto(
                a.getId(),
                a.getUserId(),
                userName,
                a.getService().getName(),
                a.getBranch().getName(),
                a.getDate().toString(),
                timeStr,
                a.getStatus()
        );
    }
}

