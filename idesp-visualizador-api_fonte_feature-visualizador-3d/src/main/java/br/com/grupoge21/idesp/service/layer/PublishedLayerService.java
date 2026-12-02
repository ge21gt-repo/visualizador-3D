package br.com.grupoge21.idesp.service.layer;

import br.com.grupoge21.idesp.domain.layer.PublishedLayer;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.repository.layer.PublishedLayerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@RequiredArgsConstructor
@Service
public class PublishedLayerService {

    private final PublishedLayerRepository repository;

    @Transactional
    public void savePublishedLayerOrThrow(PublishedLayer publishedLayer) {
        try {
            repository.saveAndFlush(publishedLayer);
        } catch (DataIntegrityViolationException ex) {
            log.error("Data integrity violation while saving PublishedLayer: {}", ex.getMessage(), ex);
            throw new MapViewerBadRequestException("A data integrity error occurred while saving the layer. Please ensure that the data is valid and try again.");
        } catch (Exception ex) {
            log.error("An error occurred while saving PublishedLayer: {}", ex.getMessage(), ex);
            throw new MapViewerBadRequestException("An unexpected error occurred while saving the layer.");
        }
    }

    @Transactional
    public void deleteByName(String name) {
        repository.deleteByName(name);
    }

}
