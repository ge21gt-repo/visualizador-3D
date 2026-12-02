package br.com.grupoge21.idesp.component.jwt;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.convert.converter.Converter;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Component
public class JwtConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private final JwtGrantedAuthoritiesConverter jwtGrantedAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();
    private final JwtConverterProperties properties;

    public JwtConverter(JwtConverterProperties properties) {
        this.properties = properties;
    }

    @Override
    public AbstractAuthenticationToken convert(@NonNull Jwt jwt) {
        Collection<GrantedAuthority> convertedAuthorities = Objects.requireNonNull(
                jwtGrantedAuthoritiesConverter.convert(jwt),
                "Converted authorities should not be null"
        );

        Collection<GrantedAuthority> authoritiesRoles = Stream.concat(convertedAuthorities.stream(),
                extractResourceAccessRoles(jwt).stream()).collect(Collectors.toSet());

        Collection<GrantedAuthority> groupsAuthorities = Stream.concat(convertedAuthorities.stream(),
                extractGroups(jwt).stream()).collect(Collectors.toSet());

        Collection<GrantedAuthority> authorities = Stream.of(authoritiesRoles, groupsAuthorities)
                .flatMap(Collection::stream)
                .collect(Collectors.toSet());

        return new JwtAuthenticationToken(jwt, authorities, getPrincipalClaimName(jwt));
    }

    private String getPrincipalClaimName(Jwt jwt) {
        String claimName = JwtClaimNames.SUB;

        if (properties.getPrincipalAttribute() != null) {
            claimName = properties.getPrincipalAttribute();
        }

        return jwt.getClaim(claimName);
    }

    @SuppressWarnings("unchecked")
    private Collection<? extends GrantedAuthority> extractResourceAccessRoles(Jwt jwt) {
        Collection<GrantedAuthority> authorities = new ArrayList<>();
        Map<String, Object> resourceAccess = jwt.getClaim("resource_access");

        if (Objects.isNull(resourceAccess)) {
            return Collections.emptySet();
        }

        resourceAccess.forEach((client, access) -> {
            Map<String, Object> rolesMap = (Map<String, Object>) access;
            List<String> roles = (List<String>) rolesMap.get("roles");

            if (Objects.isNull(roles)) {
                return;
            }

            for (String role : roles) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
            }
        });

        return authorities;
    }

    private Collection<? extends GrantedAuthority> extractGroups(Jwt jwt) {
        Collection<String> groups = jwt.getClaim("groups");

        if (groups == null) {
            return Collections.emptySet();
        }

        return groups.stream()
                .map(group -> new SimpleGrantedAuthority("GROUP_" + group))
                .collect(Collectors.toSet());
    }

}
