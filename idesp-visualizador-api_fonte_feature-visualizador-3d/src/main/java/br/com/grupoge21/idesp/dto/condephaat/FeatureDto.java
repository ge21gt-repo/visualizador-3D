package br.com.grupoge21.idesp.dto.condephaat;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class FeatureDto {
    private String type;
    private String id;
    private GeometryDto geometry;

    @JsonProperty("geometry_name")
    private String geometryName;

    private PropertiesDto properties;
    private List<Double> bbox;

}
