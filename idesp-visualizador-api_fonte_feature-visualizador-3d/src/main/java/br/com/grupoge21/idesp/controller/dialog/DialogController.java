package br.com.grupoge21.idesp.controller.dialog;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.dto.dialog.DialogDto;
import br.com.grupoge21.idesp.service.dialog.DialogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/dialog", produces = "application/json")
public class DialogController {

    private final DialogService service;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody DialogDto dto) {
        try {
            DialogDto dialogDto = service.create(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(dialogDto);
        } catch (Exception e) {
            log.error("Failed to create Dialog - Error: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping("{id}")
    public ResponseEntity<?> findById(@PathVariable UUID id) {
        try {
            DialogDto dialog = service.findByIdOrElseThrow(id);
            return ResponseEntity.ok(dialog);
        } catch (Exception e) {
            log.error("Failed to retrieve Dialogs for Context ID: {} - Error: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Collections.emptyList());
        }
    }

    @GetMapping("context/{contextId}")
    public ResponseEntity<List<?>> findAllByContextId(@PathVariable UUID contextId) {
        try {
            List<?> dialogs = service.findAllByContextId(contextId);
            return ResponseEntity.ok(dialogs);
        } catch (Exception e) {
            log.error("Failed to retrieve Dialogs for Context ID: {} - Error: {}", contextId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Collections.emptyList());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody DialogDto dto) {
        try {
            DialogDto updatedDialog = service.update(id, dto);
            return ResponseEntity.ok(updatedDialog);
        } catch (Exception e) {
            log.error("Failed to update Dialog with ID: {} - Error: {}", id, e.getMessage(), e);
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable UUID id) {
        try {
            service.delete(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Failed to delete Dialog with ID: {} - Error: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorDto(e.getMessage()));
        }
    }

}
