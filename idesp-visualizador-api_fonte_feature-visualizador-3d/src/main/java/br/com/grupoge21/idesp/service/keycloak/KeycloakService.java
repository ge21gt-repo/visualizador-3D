package br.com.grupoge21.idesp.service.keycloak;

import lombok.extern.log4j.Log4j2;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.representations.idm.UserRepresentation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Log4j2
@Service
public class KeycloakService {

    private final Keycloak keycloak;
    private final String realm;

    public KeycloakService(Keycloak keycloak, @Value("${keycloak.realm}") String realm) {
        this.keycloak = keycloak;
        this.realm = realm;
    }

    private static final Map<String, String> ANONYMOUS_USER = Map.of("id", "anonymousUser", "fullName", "anonymousUser");

    public Map<String, String> getUserFullNameByUsername(String username) {
        if (username == null || username.isBlank()) return ANONYMOUS_USER;
        List<UserRepresentation> users = keycloak.realm(realm)
                .users()
                .searchByUsername(username, true);
        if (users == null || users.isEmpty()) return ANONYMOUS_USER;
        UserRepresentation user = users.get(0);
        String firstName = user.getFirstName() != null ? user.getFirstName().trim() : "";
        String lastName  = user.getLastName()  != null ? user.getLastName().trim()  : "";
        String fullName  = (firstName + " " + lastName).trim();
        if (fullName.isBlank()) return ANONYMOUS_USER;
        return Map.of("id", user.getId(), "fullName", fullName);
    }

}
