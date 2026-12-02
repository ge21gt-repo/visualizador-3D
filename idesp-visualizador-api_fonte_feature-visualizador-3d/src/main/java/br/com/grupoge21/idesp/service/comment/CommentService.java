package br.com.grupoge21.idesp.service.comment;

import br.com.grupoge21.idesp.domain.comment.Comment;
import br.com.grupoge21.idesp.dto.comment.CommentDto;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.mapper.comment.CommentMapper;
import br.com.grupoge21.idesp.repository.comment.CommentRepository;
import br.com.grupoge21.idesp.util.TokenUtil;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class CommentService {

    private final CommentRepository repository;
    @Getter
    private final CommentMapper mapper;

    @Transactional
    public CommentDto create(CommentDto dto) {
        Comment comment = mapper.toEntity(dto);

        Comment savedComment = repository.save(comment);

        return mapper.toDtoWithoutAuditFieldsAndDialog(savedComment);
    }

    @Transactional
    public CommentDto update(UUID id, CommentDto dto) {
        Comment existingComment = repository.findById(id)
                .orElseThrow(() -> new MapViewerBadRequestException("Comentario nao encontrado ID: " + id));

        validatePermission(existingComment);

        BeanUtils.copyProperties(dto, existingComment, "id", "creation", "lastModification", "changedBy", "createdBy");

        Comment updatedDialog = repository.save(existingComment);

        return mapper.toDtoWithoutAuditFieldsAndDialog(updatedDialog);
    }
    
    public void delete(UUID id) {
        Comment comment = repository.findById(id)
                .orElseThrow(() -> new MapViewerBadRequestException("Comentario nao encontrado ID: " + id));

        validatePermission(comment);

        repository.delete(comment);
    }

    private void validatePermission(Comment comment) {
        String userSubFromContext = TokenUtil.getUserSubFromContext();

        if (!comment.getCreatedBy().equals(userSubFromContext)) {
            throw new MapViewerBadRequestException("Usuario nao permitido para editar/remover");
        }
    }

    public void deleteAllByDialogId(UUID dialogId) {
        repository.deleteAllByDialogId(dialogId);
    }

    public List<CommentDto> findAllByDialogId(UUID dialogId) {
        List<Comment> comments = repository.findAllByDialogId(dialogId);

        return mapper.toDtoWithoutAuditFieldsAndDialogList(comments);
    }

    public void deleteAllByDialogIdIn(List<UUID> dialogIds) {
        repository.deleteAllByDialogIdIn(dialogIds);
    }

}
