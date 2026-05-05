package com.attijari.tijappointments.dto;

import jakarta.validation.constraints.NotNull;

public record AppointmentCreateRequest(
        @NotNull Long serviceId,
        @NotNull Long branchId,
        @NotNull String date,
        @NotNull String time
) {}

