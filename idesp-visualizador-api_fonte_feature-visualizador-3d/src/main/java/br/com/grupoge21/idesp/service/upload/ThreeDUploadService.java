package br.com.grupoge21.idesp.service.upload;

import br.com.grupoge21.idesp.core.dto.retorno.ThreeDLayerDto;
import br.com.grupoge21.idesp.domain.layer.ThreeDLayer;
import br.com.grupoge21.idesp.dto.upload.ThreeDLayerUploadDto;
import br.com.grupoge21.idesp.enums.FileTypeEnum;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.exception.MapViewerException;
import br.com.grupoge21.idesp.repository.layer.ThreeDLayerRepository;
import br.com.grupoge21.idesp.util.FileUtil;
import br.com.grupoge21.idesp.util.GeoJsonWriterUtil;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.geotools.api.feature.simple.SimpleFeature;
import org.geotools.api.referencing.crs.CoordinateReferenceSystem;
import org.geotools.api.referencing.operation.MathTransform;
import org.geotools.data.shapefile.ShapefileDataStore;
import org.geotools.data.simple.SimpleFeatureIterator;
import org.geotools.geometry.jts.JTS;
import org.geotools.kml.v22.KML;
import org.geotools.kml.v22.KMLConfiguration;
import org.geotools.referencing.CRS;
import org.geotools.xsd.StreamingParser;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.LinearRing;
import org.locationtech.jts.geom.MultiPolygon;
import org.locationtech.jts.geom.Polygon;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.SAXException;

import javax.xml.parsers.ParserConfigurationException;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

/**
 * Converte um arquivo vetorial enviado pelo regente (Shapefile/.zip, GeoJSON
 * ou KML/KMZ) num GeoJSON de edificações com altura, pronto pra alimentar o
 * Cesium (Cesium.GeoJsonDataSource). Não passa pelo pipeline PostGIS/GeoServer
 * do "Upload Vetor" (dto.type) — é um caminho novo e mais simples, decisão
 * deliberada: essa camada não é uma feature 2D genérica, é um dado de análise
 * (altura por edificação) sem lugar no schema fixo (id, geom, area, length)
 * que aquele pipeline usa.
 */
@Slf4j
@RequiredArgsConstructor
@Service
public class ThreeDUploadService {

    private static final GeometryFactory GEOMETRY_FACTORY = new GeometryFactory();
    private static final ObjectMapper MAPPER = new ObjectMapper();

    // Nomes de atributo comuns pra altura de edificação em cadastros
    // municipais/estaduais brasileiros — usado quando heightAttribute não é
    // informado explicitamente no upload.
    private static final List<String> HEIGHT_ATTRIBUTE_CANDIDATES = List.of(
            "height", "altura", "alt_edif", "h_edif", "cota", "elevacao", "elevation", "alt"
    );

    private final ThreeDLayerRepository repository;
    private final LazBuildingExtractionService lazBuildingExtractionService;

    // Package-private (não mais private) pra LazBuildingExtractionService,
    // que faz extração de contorno a partir de nuvem de pontos, conseguir
    // construir instâncias diretamente sem precisar de um DTO paralelo.
    record ParsedFeature(Geometry geometry, Map<String, Object> properties) {
    }

    public ThreeDLayerDto upload(ThreeDLayerUploadDto dto, MultipartFile file)
            throws IOException, ParserConfigurationException, SAXException {
        if (repository.existsByName(dto.getName())) {
            throw new MapViewerBadRequestException("Já existe uma camada 3D com o nome '" + dto.getName() + "'.");
        }

        FileTypeEnum fileType = FileUtil.getFileTypeByExtension(file);

        List<ParsedFeature> parsed = switch (fileType) {
            case GEOJSON -> parseGeoJson(file);
            case ZIP -> parseShapefile(file);
            case KML -> parseKml(file.getInputStream());
            case KMZ -> parseKmz(file);
            case LAZ -> lazBuildingExtractionService.extract(file, LazBuildingExtractionService.LazExtractionParams.fromDto(dto));
            default -> throw new MapViewerBadRequestException(
                    "Tipo de arquivo não suportado para edificações 3D: ." + FileUtil.getFileExtension(file.getOriginalFilename())
                            + " — use Shapefile (.zip), GeoJSON (.geojson), KML/KMZ ou LAZ.");
        };

        List<ParsedFeature> polygons = parsed.stream()
                .filter(f -> f.geometry() instanceof Polygon || f.geometry() instanceof MultiPolygon)
                .toList();
        int skippedNonPolygon = parsed.size() - polygons.size();

        if (polygons.isEmpty()) {
            throw new MapViewerBadRequestException(
                    "Nenhuma geometria de polígono (edificação) encontrada no arquivo. Feições recebidas: " + parsed.size() + ".");
        }

        String heightSource = resolveHeightSource(dto, polygons);

        List<ObjectNode> features = new ArrayList<>();
        int skippedNoHeight = 0;
        for (ParsedFeature f : polygons) {
            Double height = resolveHeight(f.properties(), dto.getHeightAttribute(), dto.getDefaultHeightMeters());
            if (height == null || height <= 0) {
                skippedNoHeight++;
                continue;
            }
            features.add(GeoJsonWriterUtil.toFeature(f.geometry(), f.properties(), height));
        }

        if (features.isEmpty()) {
            throw new MapViewerBadRequestException(
                    "Nenhuma feição ficou com altura válida. Atributos disponíveis no arquivo: "
                            + describeAvailableAttributes(polygons)
                            + " — informe 'heightAttribute' com um desses nomes, ou 'defaultHeightMeters' como valor padrão.");
        }

        ObjectNode featureCollection = GeoJsonWriterUtil.toFeatureCollection(features);

        ThreeDLayer layer = new ThreeDLayer();
        layer.setName(dto.getName());
        layer.setTitle(dto.getTitle());
        layer.setBuildingCount(features.size());
        layer.setGeojson(featureCollection.toString());

        try {
            repository.saveAndFlush(layer);
        } catch (Exception e) {
            log.error("Erro ao salvar camada 3D '{}': {}", dto.getName(), e.getMessage(), e);
            throw new MapViewerBadRequestException("Erro ao salvar a camada 3D. Verifique os dados e tente novamente.");
        }

        int totalSkipped = skippedNonPolygon + skippedNoHeight;
        log.info("Camada 3D '{}' criada: {} edificações, {} feições ignoradas (não-polígono ou sem altura), altura via {}.",
                dto.getName(), features.size(), totalSkipped, heightSource);

        return new ThreeDLayerDto(layer.getId(), layer.getName(), layer.getTitle(), layer.getBuildingCount(),
                totalSkipped, heightSource, layer.getCreation());
    }

    public String getGeoJson(UUID id) {
        return repository.findById(id)
                .map(ThreeDLayer::getGeojson)
                .orElseThrow(() -> new MapViewerBadRequestException("Camada 3D não encontrada: " + id));
    }

    // ---- resolução de altura ----

    private String resolveHeightSource(ThreeDLayerUploadDto dto, List<ParsedFeature> features) {
        if (dto.getHeightAttribute() != null) {
            return "atributo '" + dto.getHeightAttribute() + "'";
        }
        for (String candidate : HEIGHT_ATTRIBUTE_CANDIDATES) {
            boolean found = features.stream().anyMatch(f -> findKeyIgnoreCase(f.properties(), candidate) != null);
            if (found) {
                return "atributo '" + candidate + "' (detectado automaticamente)";
            }
        }
        if (dto.getDefaultHeightMeters() != null) {
            return "valor padrão (" + dto.getDefaultHeightMeters() + "m para todas as edificações)";
        }
        return "nenhuma";
    }

    private Double resolveHeight(Map<String, Object> properties, String preferredAttribute, Double defaultHeight) {
        if (preferredAttribute != null) {
            String key = findKeyIgnoreCase(properties, preferredAttribute);
            Double parsed = key != null ? parseNumeric(properties.get(key)) : null;
            if (parsed != null) return parsed;
        }
        for (String candidate : HEIGHT_ATTRIBUTE_CANDIDATES) {
            String key = findKeyIgnoreCase(properties, candidate);
            Double parsed = key != null ? parseNumeric(properties.get(key)) : null;
            if (parsed != null) return parsed;
        }
        return defaultHeight;
    }

    private static String findKeyIgnoreCase(Map<String, Object> properties, String name) {
        if (properties == null) return null;
        for (String key : properties.keySet()) {
            if (key.equalsIgnoreCase(name)) return key;
        }
        return null;
    }

    private static Double parseNumeric(Object value) {
        if (value == null) return null;
        try {
            if (value instanceof Number number) return number.doubleValue();
            return Double.parseDouble(value.toString().trim().replace(",", "."));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static String describeAvailableAttributes(List<ParsedFeature> features) {
        Set<String> keys = new TreeSet<>();
        for (ParsedFeature f : features) {
            if (f.properties() != null) keys.addAll(f.properties().keySet());
        }
        return keys.isEmpty() ? "(nenhum atributo no arquivo)" : String.join(", ", keys);
    }

    // ---- parsing por formato ----

    private List<ParsedFeature> parseGeoJson(MultipartFile file) throws IOException {
        JsonNode root = MAPPER.readTree(file.getInputStream());
        JsonNode features = root.get("features");
        if (features == null || !features.isArray()) {
            throw new MapViewerBadRequestException("Arquivo GeoJSON inválido: esperado um FeatureCollection.");
        }

        List<ParsedFeature> result = new ArrayList<>();
        for (JsonNode feature : features) {
            Geometry geometry = parseGeoJsonGeometry(feature.get("geometry"));
            Map<String, Object> props = feature.has("properties") && !feature.get("properties").isNull()
                    ? MAPPER.convertValue(feature.get("properties"), new TypeReference<LinkedHashMap<String, Object>>() {
            })
                    : Map.of();
            result.add(new ParsedFeature(geometry, props));
        }
        return result;
    }

    private Geometry parseGeoJsonGeometry(JsonNode geometryNode) {
        if (geometryNode == null || geometryNode.isNull()) {
            throw new MapViewerBadRequestException("Feição sem geometria no GeoJSON.");
        }
        String type = geometryNode.path("type").asText();
        JsonNode coordinates = geometryNode.get("coordinates");
        return switch (type) {
            case "Polygon" -> parseGeoJsonPolygon(coordinates);
            case "MultiPolygon" -> {
                Polygon[] polygonArray = new Polygon[coordinates.size()];
                for (int i = 0; i < coordinates.size(); i++) {
                    polygonArray[i] = parseGeoJsonPolygon(coordinates.get(i));
                }
                yield GEOMETRY_FACTORY.createMultiPolygon(polygonArray);
            }
            case "Point" -> GEOMETRY_FACTORY.createPoint(
                    new Coordinate(coordinates.get(0).asDouble(), coordinates.get(1).asDouble()));
            case "LineString" -> GEOMETRY_FACTORY.createLineString(toCoordinateArray(coordinates));
            default -> throw new MapViewerBadRequestException("Tipo de geometria GeoJSON não suportado: " + type);
        };
    }

    private Polygon parseGeoJsonPolygon(JsonNode coordinates) {
        LinearRing shell = GEOMETRY_FACTORY.createLinearRing(toCoordinateArray(coordinates.get(0)));
        LinearRing[] holes = new LinearRing[Math.max(0, coordinates.size() - 1)];
        for (int i = 1; i < coordinates.size(); i++) {
            holes[i - 1] = GEOMETRY_FACTORY.createLinearRing(toCoordinateArray(coordinates.get(i)));
        }
        return GEOMETRY_FACTORY.createPolygon(shell, holes);
    }

    private static Coordinate[] toCoordinateArray(JsonNode ring) {
        Coordinate[] coordinates = new Coordinate[ring.size()];
        for (int i = 0; i < ring.size(); i++) {
            JsonNode point = ring.get(i);
            coordinates[i] = new Coordinate(point.get(0).asDouble(), point.get(1).asDouble());
        }
        return coordinates;
    }

    private List<ParsedFeature> parseShapefile(MultipartFile file) throws IOException {
        FileUtil.validateFile(file, FileTypeEnum.ZIP);
        FileUtil.validadeZipSHP(file);
        String shapeFilePath = FileUtil.extractShapefiles(file);
        String shpFileName = FileUtil.findSHPFileName(shapeFilePath, FileTypeEnum.SHP);
        File shapefile = new File(shapeFilePath + File.separator + shpFileName);

        ShapefileDataStore dataStore = new ShapefileDataStore(shapefile.toURI().toURL());
        List<ParsedFeature> result = new ArrayList<>();
        try {
            // Shapefile pode vir em qualquer CRS (comum: SIRGAS2000/UTM no
            // Brasil) — GeoJSON exige WGS84 (lon/lat), então reprojeta se
            // o .prj indicar um CRS diferente.
            CoordinateReferenceSystem sourceCRS = dataStore.getSchema().getCoordinateReferenceSystem();
            MathTransform transform = sourceCRS != null
                    ? CRS.findMathTransform(sourceCRS, CRS.decode("EPSG:4326", true), true)
                    : null;

            try (SimpleFeatureIterator iterator = dataStore.getFeatureSource().getFeatures().features()) {
                while (iterator.hasNext()) {
                    SimpleFeature feature = iterator.next();
                    Geometry geometry = (Geometry) feature.getDefaultGeometry();
                    if (geometry == null) continue;
                    if (transform != null) geometry = JTS.transform(geometry, transform);

                    Map<String, Object> props = new LinkedHashMap<>();
                    feature.getFeatureType().getAttributeDescriptors().forEach(descriptor -> {
                        String name = descriptor.getLocalName();
                        if (!"the_geom".equalsIgnoreCase(name) && !"geometry".equalsIgnoreCase(name)) {
                            props.put(name, feature.getAttribute(name));
                        }
                    });
                    result.add(new ParsedFeature(geometry, props));
                }
            }
        } catch (MapViewerBadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new MapViewerException("Erro ao ler shapefile: " + e.getMessage(), e);
        } finally {
            dataStore.dispose();
            FileUtil.deleteFolder(shapefile.getParentFile());
        }
        return result;
    }

    private List<ParsedFeature> parseKml(InputStream inputStream) throws ParserConfigurationException, SAXException {
        StreamingParser parser = new StreamingParser(new KMLConfiguration(), inputStream, KML.Placemark);
        List<ParsedFeature> result = new ArrayList<>();
        SimpleFeature feature;
        while ((feature = (SimpleFeature) parser.parse()) != null) {
            Object geometryAttr = feature.getAttribute("Geometry");
            if (!(geometryAttr instanceof Geometry geometry)) continue;

            SimpleFeature currentFeature = feature; // feature não é effectively final (reatribuída no while)
            Map<String, Object> props = new LinkedHashMap<>();
            currentFeature.getFeatureType().getAttributeDescriptors().forEach(descriptor -> {
                String name = descriptor.getLocalName();
                if (!"Geometry".equalsIgnoreCase(name)) {
                    Object value = currentFeature.getAttribute(name);
                    if (value != null) props.put(name, value);
                }
            });
            result.add(new ParsedFeature(geometry, props));
        }
        return result;
    }

    private List<ParsedFeature> parseKmz(MultipartFile file) throws ParserConfigurationException, SAXException {
        List<ParsedFeature> result = new ArrayList<>();
        for (InputStream stream : FileUtil.extractKMLFiles(file)) {
            result.addAll(parseKml(stream));
        }
        return result;
    }

}
