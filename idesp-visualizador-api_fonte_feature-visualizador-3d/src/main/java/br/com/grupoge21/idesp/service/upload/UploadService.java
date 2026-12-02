package br.com.grupoge21.idesp.service.upload;

import br.com.grupoge21.idesp.domain.layer.PublishedLayer;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionDto;
import br.com.grupoge21.idesp.dto.layer.GeoserverLayerDto;
import br.com.grupoge21.idesp.enums.FileTypeEnum;
import br.com.grupoge21.idesp.enums.TableTypeEnum;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.exception.MapViewerException;
import br.com.grupoge21.idesp.service.layer.GeoserverService;
import br.com.grupoge21.idesp.service.layer.PublishedLayerService;
import br.com.grupoge21.idesp.service.table.TableService;
import br.com.grupoge21.idesp.util.FileUtil;
import br.com.grupoge21.idesp.util.GeoUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.geotools.api.feature.simple.SimpleFeature;
import org.geotools.data.shapefile.ShapefileDataStore;
import org.geotools.data.simple.SimpleFeatureIterator;
import org.geotools.kml.v22.KML;
import org.geotools.kml.v22.KMLConfiguration;
import org.geotools.xsd.StreamingParser;
import org.locationtech.jts.geom.Geometry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.SAXException;

import javax.xml.parsers.ParserConfigurationException;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Slf4j
@RequiredArgsConstructor
@Service
public class UploadService {

    private final TableService tableService;
    private final TransactionTemplate transactionTemplate;
    private final PublishedLayerService publishedLayerService;
    private final GeoserverService geoserverService;

    public GeoserverConnectionDto uploadLayer(GeoserverLayerDto dto, MultipartFile file) throws IOException, ParserConfigurationException,
            SAXException {
        FileTypeEnum fileType = FileUtil.getFileTypeByExtension(file);

        tableService.tableExistsOrThrow(dto.getName());

        return switch (fileType) {
            case KML -> processKMLFile(dto, file);
            case KMZ -> processKMZFile(dto, file);
            case ZIP -> processSHPFile(dto, file);
            default -> throw new MapViewerException("Unsupported file type");
        };
    }

    private GeoserverConnectionDto processSHPFile(GeoserverLayerDto dto, MultipartFile file) throws IOException {
        File shapefile = extractShapefile(file);

        List<String> geoms = validateGeomTypeFromShpOrThrow(shapefile, dto);

        String seq = "seq_" + dto.getName();

        transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        transactionTemplate.execute(status -> {
            tableService.createSequence(seq);
            tableService.createKmlTable(seq, dto.getName(), dto.getTypeEnum());
            tableService.insertTable(dto.getName(), geoms);

            createTableGeometry(dto);

            return null;
        });

        try {
            return geoserverService.createLayerViewGeoserver(dto);
        } catch (Exception e) {
            tableService.dropTableIfExists(dto.getName());
            tableService.dropSequence(seq);
            publishedLayerService.deleteByName(dto.getName());

            log.error("Rollback: {}", e.getMessage());
            throw new MapViewerException(e.getMessage());
        }
    }

    private List<String> validateGeomTypeFromShpOrThrow(File shapefile, GeoserverLayerDto dto) throws IOException {
        ShapefileDataStore dataStore = new ShapefileDataStore(shapefile.toURI().toURL());
        List<String> geoms = new ArrayList<>();

        try (SimpleFeatureIterator iterator = dataStore.getFeatureSource().getFeatures().features()) {
            while (iterator.hasNext()) {
                SimpleFeature feature = iterator.next();

                String theGeom = feature.getAttribute("the_geom").toString();

                TableTypeEnum currentType = TableTypeEnum.fromGeometry(feature.getDefaultGeometry());

                if (!currentType.equals(dto.getTypeEnum())) {
                    throw new MapViewerBadRequestException(
                            String.format("Tipo de geometria inválido no arquivo SHP. Esperado: %s, mas encontrado: %s.",
                                    dto.getTypeEnum(), currentType));
                }

                geoms.add(theGeom);
            }
        } catch (Exception e) {
            log.error("failed to get feature {}", e.getMessage());
            FileUtil.deleteFolder(shapefile.getParentFile());
        }

        return geoms;
    }

    private File extractShapefile(MultipartFile file) throws IOException {
        FileUtil.validateFile(file, FileTypeEnum.ZIP);
        FileUtil.validadeZipSHP(file);
        String shapeFilePath = FileUtil.extractShapefiles(file);
        String shpFileName = FileUtil.findSHPFileName(shapeFilePath, FileTypeEnum.SHP);

        return new File(shapeFilePath.concat(File.separator).concat(shpFileName));
    }

    private GeoserverConnectionDto processKMZFile(GeoserverLayerDto dto, MultipartFile file) throws ParserConfigurationException, SAXException {
        FileUtil.validateFile(file, FileTypeEnum.KMZ);

        List<String> geoms = validateGeomTypeFromKmzOrThrow(file, dto);

        String seq = "seq_" + dto.getName();

        transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        transactionTemplate.execute(status -> {
            tableService.createSequence(seq);
            tableService.createKmlTable(seq, dto.getName(), dto.getTypeEnum());
            tableService.insertTable(dto.getName(), geoms);

            createTableGeometry(dto);

            return null;
        });

        try {
            return geoserverService.createLayerViewGeoserver(dto);
        } catch (Exception e) {
            tableService.dropTableIfExists(dto.getName());
            tableService.dropSequence(seq);
            publishedLayerService.deleteByName(dto.getName());

            log.error("Rollback: {}", e.getMessage());
            throw new MapViewerException(e.getMessage());
        }
    }

    private List<String> validateGeomTypeFromKmzOrThrow(MultipartFile file, GeoserverLayerDto dto) throws
            ParserConfigurationException, SAXException {
        List<InputStream> inputStreams = FileUtil.extractKMLFiles(file);

        List<String> geoms = new ArrayList<>();

        for (InputStream ip : inputStreams) {
            geoms.addAll(validateGeomTypeFromKmlOrThrow(ip, dto));
        }

        return geoms;
    }

    public GeoserverConnectionDto processKMLFile(GeoserverLayerDto dto, MultipartFile file) throws IOException, ParserConfigurationException,
            SAXException {
        List<String> geoms = validateGeomTypeFromKmlOrThrow(file.getInputStream(), dto);

        String seq = "seq_" + dto.getName();

        transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        transactionTemplate.execute(status -> {
            tableService.createSequence(seq);
            tableService.createKmlTable(seq, dto.getName(), dto.getTypeEnum());
            tableService.insertTable(dto.getName(), geoms);

            createTableGeometry(dto);
            
            return null;
        });

        try {
            return geoserverService.createLayerViewGeoserver(dto);
        } catch (Exception e) {
            tableService.dropTableIfExists(dto.getName());
            tableService.dropSequence(seq);
            publishedLayerService.deleteByName(dto.getName());

            log.error("Rollback: {}", e.getMessage());
            throw new MapViewerException(e.getMessage());
        }

    }

    public void createTableGeometry(GeoserverLayerDto dto) {
        log.info("creating table geometry");
        PublishedLayer publishedLayer = new PublishedLayer();

        publishedLayer.setName(dto.getName());
        publishedLayer.setTitle(dto.getTitle());

        publishedLayerService.savePublishedLayerOrThrow(publishedLayer);
    }

    private List<String> validateGeomTypeFromKmlOrThrow(InputStream inputStream, GeoserverLayerDto dto)
            throws ParserConfigurationException, SAXException {
        StreamingParser parser = new StreamingParser(new KMLConfiguration(), inputStream, KML.Placemark);
        SimpleFeature feature;

        List<String> geoms = new ArrayList<>();

        while (Objects.nonNull((feature = (SimpleFeature) parser.parse()))) {
            Object geometry = feature.getDefaultGeometry();

            if (Objects.isNull(geometry)) {
                throw new MapViewerException("A geometry in the KML file is null or invalid.");
            }

            TableTypeEnum currentType = TableTypeEnum.fromGeometry(geometry);

            if (!currentType.equals(dto.getTypeEnum())) {
                throw new MapViewerBadRequestException(
                        String.format("Tipo de geometria inválido no arquivo KML. Esperado: %s, mas encontrado: %s.",
                                dto.getTypeEnum(), currentType));
            }

            geoms.add(GeoUtil.convertGeometryToWKT((Geometry) feature.getAttribute("Geometry")));
        }

        return geoms;
    }

}
