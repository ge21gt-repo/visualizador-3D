package br.com.grupoge21.idesp.repository.layer;

import br.com.grupoge21.idesp.domain.layer.ThreeDLayer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ThreeDLayerRepository extends JpaRepository<ThreeDLayer, UUID> {

    boolean existsByName(String name);

}
