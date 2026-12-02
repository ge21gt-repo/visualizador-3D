package br.com.grupoge21.idesp.dto.condephaat;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GeometryDto {
    private String type;
    private List<List<List<List<Double>>>> coordinates;
}
