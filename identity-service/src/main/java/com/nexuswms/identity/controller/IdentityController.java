package com.nexuswms.identity.controller;

import com.nexuswms.identity.dto.IdentityResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/identity")
public class IdentityController {

    @GetMapping("/me")
    public IdentityResponse me(@AuthenticationPrincipal Jwt jwt) {
        List<String> roles = new ArrayList<>();
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        if (realmAccess != null) {
            Object claimRoles = realmAccess.get("roles");
            if (claimRoles instanceof List<?> roleList) {
                for (Object role : roleList) {
                    roles.add(String.valueOf(role));
                }
            }
        }

        return new IdentityResponse(
                jwt.getSubject(),
                jwt.getClaimAsString("preferred_username"),
                jwt.getClaimAsString("email"),
                roles,
                jwt.getClaims());
    }
}