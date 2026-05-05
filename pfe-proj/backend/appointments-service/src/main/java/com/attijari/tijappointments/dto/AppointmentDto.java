package com.attijari.tijappointments.dto;

public record AppointmentDto(
        Long id,
        Long userId,
        String userName,
        String service,
        String branch,
        String date,
        String time,
        String status
) {}

