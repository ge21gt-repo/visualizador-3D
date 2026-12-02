package br.com.grupoge21.idesp.controller.like;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.enums.like.TypeLikeEnum;
import br.com.grupoge21.idesp.service.like.LikeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.UUID;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/like")
public class LikeController {

    private final LikeService service;

    @PostMapping("dialog/{dialogId}")
    public ResponseEntity<?> like(@PathVariable UUID dialogId) {
        try {
            service.updateLike(dialogId, TypeLikeEnum.LIKE);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Failed to add like to Dialog ID: {} - Error: {}", dialogId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorDto(e.getMessage()));
        }
    }

    @PostMapping("dialog/{dialogId}/dislike")
    public ResponseEntity<?> dislike(@PathVariable UUID dialogId) {
        try {
            service.updateLike(dialogId, TypeLikeEnum.DISLIKE);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Failed to add dislike to Dialog ID: {} - Error: {}", dialogId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping("dialog/{dialogId}")
    public ResponseEntity<?> getLike(@PathVariable UUID dialogId) {
        try {
            TypeLikeEnum typeLikeEnum = service.getUserLike(dialogId);
            return ResponseEntity.ok(typeLikeEnum);
        } catch (Exception e) {
            log.error("Failed to retrieve like and dislike counts for Dialog ID: {} - Error: {}", dialogId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Collections.emptyMap());
        }
    }

    @DeleteMapping("dialog/{dialogId}")
    public ResponseEntity<?> removeLike(@PathVariable UUID dialogId) {
        try {
            service.removeLike(dialogId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            log.error("Failed to remove like/dislike from Dialog ID: {} - Error: {}", dialogId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorDto(e.getMessage()));
        }
    }

}
