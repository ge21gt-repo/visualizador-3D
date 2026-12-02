package br.com.grupoge21.idesp.core.dto.retorno;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class ThreeDLayerDto {

    private UUID id;
    private String name;
    private String title;
    private int buildingCount;
    private int skippedFeatureCount;
    private String heightSource;
    private LocalDateTime creation;

}
