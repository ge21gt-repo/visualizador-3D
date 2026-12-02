package br.com.grupoge21.idesp.mapper.conection;

import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.connection.GeoserverConnection;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface GeoserverConnectionMapper extends BaseMapper<GeoserverConnection, GeoserverConnectionDto> {

}
