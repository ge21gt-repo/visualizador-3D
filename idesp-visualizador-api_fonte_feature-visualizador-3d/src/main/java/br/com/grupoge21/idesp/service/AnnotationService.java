package br.com.grupoge21.idesp.service;

import br.com.grupoge21.idesp.domain.Annotation;
import br.com.grupoge21.idesp.repository.AnnotationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class AnnotationService {
    private final AnnotationRepository repository;

    @Transactional
    public List<Annotation> findAll(UUID contextId) {
        return repository.findAnnotationByContextId(contextId);
    }
    @Transactional
    public Optional<Annotation> findById(UUID annotationId) {
        return repository.findById(annotationId);
    }

    @Transactional
    public Annotation createAnnotation(Annotation annotation) {
        return repository.save(annotation);
    }

    @Transactional
    public void deleteAnnotation(UUID id) {
        repository.deleteById(id);
    }
}
