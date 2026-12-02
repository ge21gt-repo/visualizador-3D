package br.com.grupoge21.idesp.dto.layer;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ColumnInfoDto implements Dto {

    private String columnName;
    private String dataType;

}
