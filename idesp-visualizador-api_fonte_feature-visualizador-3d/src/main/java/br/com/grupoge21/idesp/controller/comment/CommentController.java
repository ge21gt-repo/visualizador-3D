package br.com.grupoge21.idesp.controller.comment;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.dto.comment.CommentDto;
import br.com.grupoge21.idesp.service.comment.CommentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/comment")
public class CommentController {

    private final CommentService service;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CommentDto dto) {
        try {
            CommentDto commentDto = service.create(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(commentDto);
        } catch (Exception e) {
            log.error("Failed to create Comment - Error: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody CommentDto dto) {
        try {
            CommentDto updatedDialog = service.update(id, dto);
            return ResponseEntity.ok(updatedDialog);
        } catch (Exception e) {
            log.error("Failed to update Comment with ID: {} - Error: {}", id, e.getMessage(), e);
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping("/dialog/{dialogId}")
    public ResponseEntity<?> findAllByDialogId(@PathVariable UUID dialogId) {
        try {
            List<CommentDto> comments = service.findAllByDialogId(dialogId);
            return ResponseEntity.ok(comments);
        } catch (Exception e) {
            log.error("Failed to retrieve Comments for Dialog ID: {} - Error: {}", dialogId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorDto("Error retrieving comments: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable UUID id) {
        try {
            service.delete(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            log.error("Failed to delete Comment with ID: {} - Error: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorDto(e.getMessage()));
        }
    }

}
