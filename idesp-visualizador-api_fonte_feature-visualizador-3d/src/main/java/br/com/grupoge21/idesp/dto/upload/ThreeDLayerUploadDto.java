package br.com.grupoge21.idesp.dto.upload;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

@Getter
@Setter
public class ThreeDLayerUploadDto implements Dto {

    @NotNull(message = "name cannot be null")
    @NotBlank(message = "name cannot be empty")
    private String name;

    private String title;

    // Nome do atributo do arquivo a usar como altura (m). Se não informado,
    // tenta descobrir automaticamente por nomes comuns (height, altura, ...).
    private String heightAttribute;

    // Altura (m) aplicada às feições sem o atributo de altura. Sem isso (e
    // sem heightAttribute resolvido), o upload é rejeitado — não inventamos
    // altura pra dado real de edificação sem fonte nenhuma.
    private Double defaultHeightMeters;

    // ---- parâmetros específicos de upload .laz (nuvem de pontos LiDAR) ----
    // Todos opcionais; quando nulos, LazBuildingExtractionService aplica os
    // valores padrão (classificação ASPRS 6=edificação/2=solo).

    // Código de classificação ASPRS considerado "edificação". Padrão: 6.
    private Integer buildingClassCode;

    // Código de classificação ASPRS considerado "solo". Padrão: 2.
    private Integer groundClassCode;

    // Tamanho da célula (m) do grid usado pra clusterizar pontos de
    // edificação em prédios individuais. Padrão: 1.0.
    private Double gridResolutionMeters;

    // Nº mínimo de pontos num cluster pra ser considerado um prédio de
    // verdade (descarta ruído). Padrão: 20.
    private Integer minClusterPoints;

}
