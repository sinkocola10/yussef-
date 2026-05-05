package com.attijari.tijapi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CardStatusRequest(
        @NotBlank
        @Pattern(regexp = "active|blocked|frozen", message = "status must be active, blocked, or frozen")
        String status
) {}
