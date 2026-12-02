package br.com.grupoge21.idesp.repository.layer;

import br.com.grupoge21.idesp.domain.layer.PublishedLayer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import javax.transaction.Transactional;
import java.util.UUID;

@Repository
public interface PublishedLayerRepository extends JpaRepository<PublishedLayer, UUID> {

    @Transactional
    @Modifying
    void deleteByName(String name);

}