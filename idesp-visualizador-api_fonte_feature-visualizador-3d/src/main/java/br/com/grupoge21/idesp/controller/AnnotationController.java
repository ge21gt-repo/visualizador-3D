package br.com.grupoge21.idesp.controller;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.domain.Annotation;
import br.com.grupoge21.idesp.service.AnnotationService;
import br.com.grupoge21.idesp.service.ContextService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/annotations", produces = "application/json")
public class AnnotationController {
    final private AnnotationService service;
    final private ContextService contextService;
    private final SimpMessagingTemplate simpMessagingTemplate;

    @GetMapping(path = "/by-context/{contextId}")
    public ResponseEntity<List<Annotation>> listAnnotationsByContextId(@PathVariable UUID contextId) {
        var annotations = service.findAll(contextId);
        return ResponseEntity.ok(annotations);
    }

    @GetMapping(path = "/by-id/{contextId}")
    public ResponseEntity<?> findAnnotationById(@PathVariable UUID contextId) {
        var annotation = service.findById(contextId);

        if (annotation.isEmpty())
            return ResponseEntity.badRequest().body(new ErrorDto("Annotation not found"));

        return ResponseEntity.ok(annotation.get());
    }

    @PostMapping(path = "/{application}")
    public ResponseEntity<?> createAnnotation(
            @PathVariable String application,
            @RequestBody Annotation annotation
    ) {
        try {
            var contextId = annotation.getContextId();
            contextService.existsContext(application, contextId);

            var saved = service.createAnnotation(annotation);
            String action = Objects.nonNull(annotation.getId()) ? "Editado: " : "Criado: ";
            simpMessagingTemplate.convertAndSend("/sync/" + contextId + "/annotations", action + saved.getTitle());

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @DeleteMapping(path = "/{id}")
    public ResponseEntity<?> deleteAnnotation(@PathVariable UUID id) {
        try {
            var optionalAnnotation = service.findById(id);

            if (optionalAnnotation.isEmpty())
                return ResponseEntity.badRequest().body(new ErrorDto("Annotation not found"));
            var annotation = optionalAnnotation.get();
            service.deleteAnnotation(id);

            simpMessagingTemplate.convertAndSend("/sync/" + annotation.getContextId() + "/annotations", "Excluido: " + annotation.getTitle());

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
}
