package br.com.grupoge21.idesp.mapper.group;

import br.com.grupoge21.idesp.core.dto.group.PermissionGroupDto;
import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.group.PermissionGroup;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PermissionGroupMapper extends BaseMapper<PermissionGroup, PermissionGroupDto> {
}
