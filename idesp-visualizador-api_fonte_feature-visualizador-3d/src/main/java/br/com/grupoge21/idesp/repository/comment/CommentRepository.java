package br.com.grupoge21.idesp.repository.comment;

import br.com.grupoge21.idesp.domain.comment.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import javax.transaction.Transactional;
import java.util.List;
import java.util.UUID;

@Repository
public interface CommentRepository extends JpaRepository<Comment, UUID> {

    void deleteAllByDialogId(UUID dialogId);

    List<Comment> findAllByDialogId(UUID dialogId);

    @Transactional
    @Modifying
    void deleteAllByDialogIdIn(List<UUID> dialogIds);

}
