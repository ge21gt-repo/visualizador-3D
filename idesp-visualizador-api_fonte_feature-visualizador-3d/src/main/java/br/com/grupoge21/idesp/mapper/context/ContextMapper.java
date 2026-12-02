package br.com.grupoge21.idesp.mapper.context;

import br.com.grupoge21.idesp.core.dto.retorno.ContextDto;
import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.Context;
import org.mapstruct.IterableMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ContextMapper extends BaseMapper<Context, ContextDto> {

    @Named("toDtoWithoutAuditFields")
    //@Mapping(target = "creation", ignore = true)
    //@Mapping(target = "lastModification", ignore = true)
    //@Mapping(target = "changedBy", ignore = true)
    ContextDto toDtoWithoutAuditFields(Context context);

    @IterableMapping(qualifiedByName = "toDtoWithoutAuditFields")
    List<ContextDto> toDtoWithoutAuditFieldsList(List<Context> list);

}
