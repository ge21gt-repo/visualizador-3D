package br.com.grupoge21.idesp.repository.page;

import br.com.grupoge21.idesp.domain.pagelink.PageParent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PageParentRepository extends JpaRepository<PageParent, UUID> {

    PageParent findBySlug(String slug);

    boolean existsBySlug(String slug);

}