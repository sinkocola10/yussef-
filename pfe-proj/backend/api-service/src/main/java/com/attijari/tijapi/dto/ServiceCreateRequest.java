package com.attijari.tijapi.dto;

import jakarta.validation.constraints.NotBlank;

public record ServiceCreateRequest(
        @NotBlank String key,
        @NotBlank String name
) {}
