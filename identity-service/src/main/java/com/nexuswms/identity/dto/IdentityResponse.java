package com.nexuswms.identity.dto;

import java.util.List;
import java.util.Map;

public record IdentityResponse(
        String subject,
        String username,
        String email,
        List<String> roles,
        Map<String, Object> claims) {
}