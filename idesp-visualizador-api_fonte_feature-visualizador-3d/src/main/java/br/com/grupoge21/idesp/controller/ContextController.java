package br.com.grupoge21.idesp.controller;

import br.com.grupoge21.idesp.core.dto.retorno.ContextDto;
import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.service.ContextService;
import br.com.grupoge21.idesp.service.dialog.DialogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@Slf4j
@RequiredArgsConstructor
@RequestMapping(value = "api/contexto", produces = "application/json")
public class ContextController {
    private final ContextService service;
    private final DialogService dialogService;

    @PostMapping(path = "{application}")
    public ResponseEntity<?> createContext(@PathVariable String application, @RequestBody ContextDto body){
        try {
            var saved = service.createContext(application, body);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
    @PutMapping(path = "{application}/{ctxId}")
    public ResponseEntity<?> editContext(@PathVariable String application, @PathVariable UUID ctxId, @RequestBody ContextDto body){
        try {
            var edited = service.editContext(application, ctxId, body);
            return ResponseEntity.ok(edited);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
    @GetMapping(path = "{application}")
    public ResponseEntity<?> listContextByApplication(@PathVariable String application,
                                                      @RequestParam(value = "q", required = false, defaultValue = "") String q) {
        try {
            var lista = service.listContextByApplication(application, q);
            return ResponseEntity.ok(lista);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
    @GetMapping(path = "{application}/group/{groupId}")
    public ResponseEntity<?> listContextsByGroup(@PathVariable String application,
                                                 @PathVariable UUID groupId) {
        try {
            var list = service.listContextsByGroup(application, groupId);
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping(path = "institution/{institutionId}")
    public ResponseEntity<?> listContextsByInstitution(@PathVariable UUID institutionId) {
        try {
            var contexts = service.listContextsByInstitution(institutionId);
            return ResponseEntity.ok(contexts);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping(path = "{application}/default")
    public ResponseEntity<?> getDefaultContext(@PathVariable String application) {
        try {
            var ctx = service.getDefaultContext(application);
            if (ctx.isPresent())
                return ResponseEntity.ok(ctx);
            return ResponseEntity.badRequest().body(new ErrorDto("Não possui contexto padrão para: " + application));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping(path = "{application}/{ctxId}")
    public ResponseEntity<?> getContextById(@PathVariable String application, @PathVariable UUID ctxId){
        try {
            var ctx = service.getContextById(application, ctxId);
            return ResponseEntity.ok(ctx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
    @GetMapping(path = "listar-categorias")
    public ResponseEntity<?> listAllCategoriess(){
        try {
            var categorias = service.listAllCategories();
            return ResponseEntity.ok(categorias);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
    @GetMapping(path = "listar-todos")
    public ResponseEntity<?> listAllContexts(@RequestParam(value = "q", required = false) String q) {
        try {
            var list = service.listAllContexts(q);
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @DeleteMapping(path = "{ctxId}")
    public ResponseEntity<Object> deleteContextById(@PathVariable UUID ctxId) {
        try {
            service.deleteContextById(ctxId);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Failed to delete Context ID: {} - Error: {}", ctxId, e.getMessage(), e);
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @PostMapping(path = "{application}/{ctxId}/favorite/{favorite}")
    public ResponseEntity<?> editContext(@PathVariable String application,
                                         @PathVariable UUID ctxId,
                                         @PathVariable Boolean favorite){
        try {
            log.info("favorite context", application, ctxId);
            var edited = service.favoriteContext(application, ctxId, favorite);
            return ResponseEntity.ok(edited);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

}



