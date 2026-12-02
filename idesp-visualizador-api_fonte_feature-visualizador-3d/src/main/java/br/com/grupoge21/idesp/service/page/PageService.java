package br.com.grupoge21.idesp.service.page;

import br.com.grupoge21.idesp.domain.pagelink.PageParent;
import br.com.grupoge21.idesp.dto.pagelink.PageDto;
import br.com.grupoge21.idesp.mapper.page.PageParentMapper;
import br.com.grupoge21.idesp.repository.page.PageParentRepository;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RequiredArgsConstructor
@Slf4j
@Service
public class PageService {

    private final PageParentRepository repository;
    @Getter
    private final PageParentMapper mapper;

    @Transactional
    public List<PageDto> findAll() {
        List<PageParent> pages = repository.findAll();
        return mapper.toDtoList(pages);
    }

    @Transactional
    public PageDto findBySlug(String slug) {
        PageParent page = repository.findBySlug(slug);
        return mapper.toDto(page);
    }

    @Transactional
    public void saveByPage(PageDto dto) {
        PageParent page = mapper.toEntity(dto);

        page.setLinks(
                page.getLinks().stream().peek(link -> link.setPageParent(page)).toList()
        );

        repository.save(page);
    }

    public void deleteBySlug(String slug) {
        var page = repository.findBySlug(slug);
        repository.delete(page);
    }

    @Transactional
    public void saveAll(List<PageDto> dtos) {
        List<PageParent> pages = mapper.toEntityList(dtos);

        repository.saveAll(pages);
    }
    
}
