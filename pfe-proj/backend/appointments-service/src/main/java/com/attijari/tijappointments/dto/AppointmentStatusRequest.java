package com.attijari.tijappointments.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AppointmentStatusRequest(
        @NotBlank
        @Pattern(regexp = "awaiting|upcoming|completed|cancelled", message = "Status must be awaiting, upcoming, completed, or cancelled")
        String status
) {}

