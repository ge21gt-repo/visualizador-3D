package br.com.grupoge21.idesp.service.dialog;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import br.com.grupoge21.idesp.domain.dialog.Dialog;
import br.com.grupoge21.idesp.dto.dialog.DialogDto;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.mapper.dialog.DialogMapper;
import br.com.grupoge21.idesp.repository.dialog.DialogRepository;
import br.com.grupoge21.idesp.service.comment.CommentService;
import br.com.grupoge21.idesp.service.like.LikeService;
import br.com.grupoge21.idesp.util.TokenUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class DialogService {

    private final DialogRepository repository;
    private final DialogMapper mapper;
    private final CommentService commentService;
    @Lazy
    private final LikeService likeService;

    @Transactional
    public DialogDto create(DialogDto dto) {
        Dialog dialog = mapper.toEntity(dto);

        Dialog savedDialog = repository.save(dialog);

        return mapper.toDto(savedDialog);
    }

    public List<?> findAllByContextId(UUID contextId) {
        List<Dialog> dialogs = repository.findAllByContextId(contextId);

        return mapper.toDtoList(dialogs);
    }

    @Transactional
    public DialogDto update(UUID id, DialogDto dto) {
        Dialog existingDialog = repository.findById(id)
                .orElseThrow(() -> new MapViewerBadRequestException("Dialogo nao encontrado ID: " + id));

        validatePermission(existingDialog);

        BeanUtils.copyProperties(dto, existingDialog, "id", "creation", "lastModification", "changedBy", "createdBy");

        return mapper.toDtoWithoutAuditFields(existingDialog);
    }

    @Transactional
    public void delete(UUID id) {
        Dialog dialog = repository.findById(id)
                .orElseThrow(() -> new MapViewerBadRequestException("Dialogo nao encontrado ID: " + id));

        validatePermission(dialog);

        likeService.deleteAllByDialogId(id);
        commentService.deleteAllByDialogId(id);

        repository.delete(dialog);
    }

    @Transactional
    public void deleteByContextId(UUID contextId) {
        List<Dialog> dialogs = repository.findAllByContextId(contextId);

        if (!dialogs.isEmpty()) {
            for (Dialog d : dialogs) {
                validatePermission(d);
            }

            List<UUID> dialodUuids = dialogs.stream().map(BaseEntity::getId).toList();

            likeService.deleteAllByDialogIdIn(dialodUuids);
            commentService.deleteAllByDialogIdIn(dialodUuids);
            repository.deleteAllByIdIn(dialodUuids);
        }
    }

    private void validatePermission(Dialog dialog) {
        String userSubFromContext = TokenUtil.getUserSubFromContext();

        if (!dialog.getCreatedBy().equals(userSubFromContext)) {
            throw new MapViewerBadRequestException("Usuario nao permitido para editar/remover");
        }
    }

    public DialogDto findByIdOrElseThrow(UUID dialogId) {
        return repository.findById(dialogId)
                .map(mapper::toDto)
                .orElseThrow(() -> new MapViewerBadRequestException("Dialogo nao encontrato ID: " + dialogId));
    }

}
