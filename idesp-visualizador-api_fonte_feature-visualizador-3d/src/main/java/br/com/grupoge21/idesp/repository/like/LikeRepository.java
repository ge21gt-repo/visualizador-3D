package br.com.grupoge21.idesp.repository.like;

import br.com.grupoge21.idesp.domain.like.DialogLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import javax.transaction.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LikeRepository extends JpaRepository<DialogLike, UUID> {
    Optional<DialogLike> findByDialogIdAndCreatedBy(UUID dialogId, String userFromContext);

    void deleteAllByDialogId(UUID id);

    @Transactional
    @Modifying
    void deleteAllByDialogIdIn(List<UUID> ids);

}