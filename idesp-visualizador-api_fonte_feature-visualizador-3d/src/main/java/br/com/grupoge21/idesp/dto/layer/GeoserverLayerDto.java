package br.com.grupoge21.idesp.dto.layer;

import br.com.grupoge21.idesp.core.dto.Dto;
import br.com.grupoge21.idesp.enums.TableTypeEnum;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

@Getter
@Setter
public class GeoserverLayerDto implements Dto {

    @NotNull(message = "name cannot be null")
    @NotBlank(message = "name cannot be empty")
    private String name;
    private String title;
    @NotNull(message = "typeEnum cannot be null")
    private TableTypeEnum typeEnum;

}
