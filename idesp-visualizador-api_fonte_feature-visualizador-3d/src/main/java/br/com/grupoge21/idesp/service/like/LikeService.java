package br.com.grupoge21.idesp.service.like;

import br.com.grupoge21.idesp.domain.dialog.Dialog;
import br.com.grupoge21.idesp.domain.like.DialogLike;
import br.com.grupoge21.idesp.enums.like.TypeLikeEnum;
import br.com.grupoge21.idesp.repository.like.LikeRepository;
import br.com.grupoge21.idesp.service.dialog.DialogService;
import br.com.grupoge21.idesp.util.TokenUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RequiredArgsConstructor
@Service
public class LikeService {

    private final LikeRepository repository;
    private final DialogService dialogService;

    @Transactional
    public void updateLike(UUID dialogId, TypeLikeEnum typeLike) {
        String userSubFromContext = TokenUtil.getUserSubFromContext();

        dialogService.findByIdOrElseThrow(dialogId);

        DialogLike dialogLike = repository.findByDialogIdAndCreatedBy(dialogId, userSubFromContext)
                .orElseGet(() -> {
                    DialogLike newDialogLike = new DialogLike();
                    newDialogLike.setDialog(new Dialog(dialogId));
                    return newDialogLike;
                });

        dialogLike.setTypeLike(typeLike);

        repository.save(dialogLike);
    }

    public void removeLike(UUID dialogId) {
        String userSubFromContext = TokenUtil.getUserSubFromContext();

        DialogLike dialogLike = repository.findByDialogIdAndCreatedBy(dialogId, userSubFromContext).orElse(null);

        if (Objects.nonNull(dialogLike)) {
            repository.delete(dialogLike);
        }
    }

    public TypeLikeEnum getUserLike(UUID dialogId) {
        String currentUser = TokenUtil.getUserSubFromContext();

        return repository.findByDialogIdAndCreatedBy(dialogId, currentUser)
                .map(DialogLike::getTypeLike).orElse(null);
    }

    public void deleteAllByDialogId(UUID id) {
        repository.deleteAllByDialogId(id);
    }

    public void deleteAllByDialogIdIn(List<UUID> dialogIds) {
        repository.deleteAllByDialogIdIn(dialogIds);
    }

}
