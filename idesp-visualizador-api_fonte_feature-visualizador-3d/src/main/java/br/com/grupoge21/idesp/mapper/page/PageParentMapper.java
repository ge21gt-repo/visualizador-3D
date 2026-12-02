package br.com.grupoge21.idesp.mapper.page;


import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.pagelink.PageParent;
import br.com.grupoge21.idesp.dto.pagelink.PageDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PageParentMapper extends BaseMapper<PageParent, PageDto> {
    
}
