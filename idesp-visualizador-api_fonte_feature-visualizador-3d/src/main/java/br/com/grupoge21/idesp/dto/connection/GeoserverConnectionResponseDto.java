package br.com.grupoge21.idesp.dto.connection;

import br.com.grupoge21.idesp.dto.BaseEntityDto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GeoserverConnectionResponseDto extends BaseEntityDto {

    private String name;
    private String url;
    private String workspace;
    private String datastore;
}
