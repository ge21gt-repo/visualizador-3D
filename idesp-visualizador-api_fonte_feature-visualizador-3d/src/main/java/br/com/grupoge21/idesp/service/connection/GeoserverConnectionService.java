package br.com.grupoge21.idesp.service.connection;


import br.com.grupoge21.idesp.domain.connection.GeoserverConnection;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionDto;
import br.com.grupoge21.idesp.exception.MapViewerException;
import br.com.grupoge21.idesp.mapper.conection.GeoserverConnectionMapper;
import br.com.grupoge21.idesp.repository.connection.GeoserverConnectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class GeoserverConnectionService {

    private final GeoserverConnectionRepository repository;
    private final GeoserverConnectionMapper mapper;

    public GeoserverConnectionDto findByIsDefault(boolean isDefault) {
        GeoserverConnection geoserverConnection = repository.findByIsDefault(isDefault)
                .orElseThrow(() -> new MapViewerException("not found any default connection"));

        return mapper.toDto(geoserverConnection);
    }

}
