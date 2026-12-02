package br.com.grupoge21.idesp.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;

@Configuration
public class OpenApiSwaggerConfig {

    @Bean
    public OpenAPI openAPiConfig() {
        ArrayList<Server> servers = new ArrayList<>();
        servers.add(new Server().url("http://localhost:8080").description("dev"));
        servers.add(new Server().url("https://production.idesp.sp.gov.br/visualizador").description("production"));
        servers.add(new Server().url("https://development.idesp.sp.gov.br/visualizador").description("development"));
        servers.add(new Server().url("https://homologa.idesp.sp.gov.br/visualizador").description("homol"));
        return new OpenAPI().servers(servers);
    }

}