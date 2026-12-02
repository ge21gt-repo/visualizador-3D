package br.com.grupoge21.idesp.component.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Segurança "aberta" só pro profile "local" — uso isolado em máquina de
 * desenvolvimento, sem Keycloak real (application-local.yml exclui o
 * OAuth2ResourceServerAutoConfiguration, então não dá pra montar o
 * SecurityFilterChain real do WebSecurityComponent aqui mesmo se quisesse).
 * Nunca ativa em dev/stg/prod.
 */
@Configuration
@Profile("local")
public class LocalSecurityComponent {

    @SuppressWarnings("all")
    @Bean
    public SecurityFilterChain localSecurityFilterChain(HttpSecurity httpSecurity) throws Exception {
        httpSecurity.cors();
        httpSecurity.csrf().disable();
        httpSecurity.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return httpSecurity.build();
    }
}
