package br.com.grupoge21.idesp.dto.condephaat;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class PropertiesDto {
    private String nome;
    private int ano;

    @JsonProperty("anodereferencia")
    private int anoDeReferencia;

    private String geocodigo;

    @JsonProperty("geocod_uf")
    private String geocodUf;
}

