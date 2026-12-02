package br.com.grupoge21.idesp.mapper.conection;

import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionDto;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionResponseDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface GeoserverConnectionResponseMapper extends BaseMapper<GeoserverConnectionDto, GeoserverConnectionResponseDto> {

}
