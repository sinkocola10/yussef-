package com.attijari.tijapi.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record IssueCardRequest(
        @NotNull(message = "userId is required")
        Long userId,
        @NotNull(message = "type is required")
        @Pattern(regexp = "physical|virtual", message = "type must be physical or virtual")
        String type
) {}
