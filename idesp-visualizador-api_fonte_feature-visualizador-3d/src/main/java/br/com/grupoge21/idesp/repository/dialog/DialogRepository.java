package br.com.grupoge21.idesp.repository.dialog;

import br.com.grupoge21.idesp.domain.dialog.Dialog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import javax.transaction.Transactional;
import java.util.List;
import java.util.UUID;

@Repository
public interface DialogRepository extends JpaRepository<Dialog, UUID> {
    List<Dialog> findAllByContextId(UUID contextId);
    
    @Transactional
    @Modifying
    void deleteAllByIdIn(List<UUID> dialogs);

}
