package br.com.grupoge21.idesp.component.security;

import br.com.grupoge21.idesp.component.jwt.JwtConverter;
import br.com.grupoge21.idesp.enums.UserRoleEnum;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

// "!local": essa segurança real (JWT/Keycloak) continua valendo em dev/stg/prod,
// igual sempre foi. Só fica de fora no profile "local" (ver LocalSecurityComponent),
// que existe só pra testes isolados na máquina do dev, sem depender do Keycloak.
@EnableWebSecurity
@Profile("!local")
@RequiredArgsConstructor
public class WebSecurityComponent {

    private final JwtConverter jwtConverter;

    @SuppressWarnings("all")
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception {
        httpSecurity.cors();
        httpSecurity.csrf().disable();

        httpSecurity.authorizeHttpRequests(auth -> auth
                // Enviar camada 3D grava o arquivo inteiro no banco (até 300 MB):
                // só com login e os mesmos perfis que editam contexto. Precisa vir
                // ANTES do "/api/upload/**" liberado abaixo (vale a primeira regra
                // que casar). Ler a camada (GET /api/upload/layer3d/{id}) continua
                // público, como os contextos.
                .antMatchers(HttpMethod.POST, "/api/upload/layer3d").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())

                .antMatchers("/swagger/**", "/swagger-ui/**", "/v3/api-docs/**", "/api-docs/**",
                        "/swagger-ui.html", "/api/condephaat/*", "/api/upload/**").permitAll()

                // tiles de terreno/ortofoto self-hosted — arquivo estático público,
                // fora do namespace /api/** de propósito (não é a REST API)
                .antMatchers("/tiles/**").permitAll()

                // annotations
                // .antMatchers("/api/annotations/**").permitAll()

                // contexto
                .antMatchers(HttpMethod.POST, "/api/contexto/*").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())
                .antMatchers(HttpMethod.PUT, "/api/contexto/*").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())
                .antMatchers(HttpMethod.GET, "/api/contexto/institution/*").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())
                .antMatchers(HttpMethod.GET, "/api/contexto/*/default").permitAll()
                .antMatchers(HttpMethod.GET, "/api/contexto/*/*").permitAll()
                .antMatchers(HttpMethod.GET, "/api/contexto/*").permitAll()
                .antMatchers(HttpMethod.DELETE, "/api/contexto/*").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())
                .antMatchers("/api/contexto/**").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name(), UserRoleEnum.EDITOR.name(), UserRoleEnum.PUBLICADOR.name())

                // dialog
                // .antMatchers("/api/dialog/**").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name())

                // comment
                // .antMatchers("/api/comment/**").hasAnyRole(UserRoleEnum.ADMIN.name(), UserRoleEnum.GESTOR.name())

                // admin
                .antMatchers("/api/admin/**").hasAnyRole(UserRoleEnum.ADMIN.name())


                .anyRequest()
                .authenticated());

        httpSecurity.sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        httpSecurity.oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtConverter)));

        return httpSecurity.build();
    }

}
