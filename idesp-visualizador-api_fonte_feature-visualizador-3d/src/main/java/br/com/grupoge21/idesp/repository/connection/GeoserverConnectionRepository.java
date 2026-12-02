package br.com.grupoge21.idesp.repository.connection;

import br.com.grupoge21.idesp.domain.connection.GeoserverConnection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface GeoserverConnectionRepository extends JpaRepository<GeoserverConnection, UUID> {

    Optional<GeoserverConnection> findByIsDefault(boolean isDefault);

}
