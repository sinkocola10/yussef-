package com.attijari.tijapi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AppointmentStatusRequest(
        @NotBlank
        @Pattern(regexp = "upcoming|completed|cancelled", message = "Status must be upcoming, completed, or cancelled")
        String status
) {}
