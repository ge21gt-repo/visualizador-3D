package br.com.grupoge21.idesp.dto.condephaat;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class CrsDto {
    private String type;
    private CrsPropertiesDto properties;

    // Getters and Setters
}
