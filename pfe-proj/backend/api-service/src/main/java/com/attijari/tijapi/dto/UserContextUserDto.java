package com.attijari.tijapi.dto;

/**
 * User summary for AI context / knowledge injection.
 */
public record UserContextUserDto(
        Long id,
        String fullName,
        String authenticator,
        String role,
        String email,
        String phone,
        String agencyName
) {}
