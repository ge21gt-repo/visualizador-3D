package br.com.grupoge21.idesp.repository.page;

import br.com.grupoge21.idesp.domain.pagelink.PageLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PageLinkRepository extends JpaRepository<PageLink, UUID> {

}