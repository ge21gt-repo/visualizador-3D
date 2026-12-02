package br.com.grupoge21.idesp.repository;

import br.com.grupoge21.idesp.core.dto.retorno.ContextMiniDto;
import br.com.grupoge21.idesp.domain.Annotation;
import br.com.grupoge21.idesp.domain.Context;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AnnotationRepository extends JpaRepository<Annotation, UUID> {
    List<Annotation> findAnnotationByContextId(UUID contextId);
}
