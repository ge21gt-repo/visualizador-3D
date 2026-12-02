package br.com.grupoge21.idesp.dto.layer;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GeometryInfoDto implements Dto {

    private String geom;
    private String type;
    private Integer srid;

}
