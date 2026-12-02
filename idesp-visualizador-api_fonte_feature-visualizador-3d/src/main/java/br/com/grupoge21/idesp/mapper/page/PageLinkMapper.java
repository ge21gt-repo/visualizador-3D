package br.com.grupoge21.idesp.mapper.page;

import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.pagelink.PageLink;
import br.com.grupoge21.idesp.dto.pagelink.PageLinkDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PageLinkMapper extends BaseMapper<PageLink, PageLinkDto> {
}
