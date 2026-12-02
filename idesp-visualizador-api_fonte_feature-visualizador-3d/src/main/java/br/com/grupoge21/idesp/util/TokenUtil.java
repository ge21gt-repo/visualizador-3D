package br.com.grupoge21.idesp.util;

import br.com.grupoge21.idesp.constant.token.TokenConstant;
import br.com.grupoge21.idesp.enums.UserRoleEnum;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;

import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.stream.Collectors;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
@Slf4j
public class TokenUtil {

    public static final String SYSTEM_USER = "systemUser";
    public static final String ANONYMOUS_USER = "anonymousUser";

    public static String encodeToBase64(String value) {
        if (Objects.isNull(value)) {
            return null;
        }
        return Base64.getEncoder().encodeToString(value.getBytes());
    }

    public static Set<String> getGroupsFromContext() {
        Set<String> groups = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(role -> role.startsWith("GROUP_"))
                .map(role -> role.substring(6))
                .collect(Collectors.toSet());

        log.info("Extracted roles from context");

        return groups;
    }

    public static String getTokenFromContext() {
        log.info("Extracting token from context");
        Jwt principal = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        return principal.getTokenValue();
    }

    public static Set<String> getRolesFromContext() {
        Set<String> roles = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(role -> role.startsWith("ROLE_"))
                .map(role -> role.substring(5))
                .collect(Collectors.toSet());

        log.info("Extracted roles from context");

        return roles;
    }

    public static Set<String> getGroupsFromToken(String token) {
        token = token.replace(TokenConstant.BEARER_PREFIX_, "").trim();

        List<String> groupsAsList = JWT.decode(token).getClaim("groups").asList(String.class);

        if (Objects.isNull(groupsAsList) || groupsAsList.isEmpty()) {
            return Collections.emptySet();
        }

        Set<String> groups = new HashSet<>(groupsAsList);

        log.info("Extracted groups from token: {}", groups);

        return groups;
    }

    public static Set<String> getRolesFromToken(String token) {
        token = token.replace(TokenConstant.BEARER_PREFIX_, "").trim();

        Map<String, Object> realmAccess = JWT.decode(token).getClaim("realm_access").asMap();

        if (realmAccess == null) {
            return Collections.emptySet();
        }

        Collection<String> resourceRoles = (Collection<String>) realmAccess.get("roles");

        if (resourceRoles == null) {
            return Collections.emptySet();
        }

        Set<String> roles = new HashSet<>(resourceRoles);

        log.info("Extracted roles from token: {}", roles);

        return roles;
    }

    public static String getUserFromToken(String token) {
        token = token.replace(TokenConstant.BEARER_PREFIX_, "").trim();

        return JWT.decode(token).getClaim(TokenConstant.PREFERRED_USERNAME).asString();
    }

    public static String getUserFromToken(Jwt jwt) {
        return jwt.getClaim(TokenConstant.PREFERRED_USERNAME);
    }

    public static boolean isAdminUser() {
        Set<String> rolesFromToken = TokenUtil.getRolesFromContext();
        return rolesFromToken.contains(UserRoleEnum.ADMIN.name());
    }

    public static String getUserFromContext() {
        log.info("Extracted user from context");

        return ((Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getClaim(TokenConstant.PREFERRED_USERNAME);
    }

    public static String getUserSubFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (Objects.isNull(authentication)) {
            return SYSTEM_USER;
        }

        if (!authentication.isAuthenticated() || authentication instanceof AnonymousAuthenticationToken) {
            return ANONYMOUS_USER;
        }

        String sub = ((Jwt) authentication.getPrincipal()).getClaim(TokenConstant.USERSUB);

        log.info("Extracted user(sub) from context : {}", sub);

        return sub;
    }

    public static String getUserFullNameFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (Objects.isNull(authentication)) {
            return SYSTEM_USER;
        }

        if (!authentication.isAuthenticated() || authentication instanceof AnonymousAuthenticationToken) {
            return ANONYMOUS_USER;
        }

        String fullName = ((Jwt) authentication.getPrincipal()).getClaim(TokenConstant.FULLNAME);

        log.info("Extracted user(name) from context : {}", fullName);

        return fullName;
    }

    public static boolean isAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return Objects.nonNull(authentication) && authentication.isAuthenticated() && !(authentication instanceof AnonymousAuthenticationToken);
    }

    public static String getUserFromContextToken() {
        Jwt principal = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String tokenValue = principal.getTokenValue();

        log.info("Extracting user from token: {}", tokenValue);

        return JWT.decode(tokenValue).getClaim(TokenConstant.PREFERRED_USERNAME).asString();
    }

    public static boolean isGestorUser() {
        Set<String> rolesFromToken = TokenUtil.getRolesFromContext();
        return rolesFromToken.contains(UserRoleEnum.GESTOR.name());
    }

    public static boolean isViewerUser() {
        // Set<String> rolesFromToken = TokenUtil.getRolesFromContext();
        return Boolean.TRUE; // All user is viwer (Christian 07/01/2025) // rolesFromToken.contains(UserRoleEnum.VISUALIZADOR.name());
    }

    public static void validateTokenOrThrow(String token, String publicKey) throws NoSuchAlgorithmException, InvalidKeySpecException {
        RSAPublicKey rsaPublicKey = getPublicKeyFromString(publicKey);

        Algorithm algorithm = Algorithm.RSA256(rsaPublicKey, null);

        JWT.require(algorithm)
//                    .withIssuer("https://keycloak-idesp-stg.ge21gt.cloud/realms/idesp-realm") // Adjust as necessary
                .build()
                .verify(token);
    }

    public static RSAPublicKey getPublicKeyFromString(String key) throws NoSuchAlgorithmException, InvalidKeySpecException {
        X509EncodedKeySpec keySpec = new X509EncodedKeySpec(Base64.getDecoder().decode(key));
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");
        return (RSAPublicKey) keyFactory.generatePublic(keySpec);
    }

}
