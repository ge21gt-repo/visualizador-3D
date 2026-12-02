package br.com.grupoge21.idesp.dto.condephaat;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class WmsResponseDto {
    private String type;
    private List<FeatureDto> features;

    @JsonProperty("totalFeatures")
    private String totalFeatures;

    @JsonProperty("numberReturned")
    private int numberReturned;

    @JsonProperty("timeStamp")
    private String timeStamp;

    private CrsDto crs;

    private List<Double> bbox;

}
