package br.com.grupoge21.idesp.service.layer;

import br.com.grupoge21.idesp.constant.token.geoserver.GeoserverConstant;
import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionDto;
import br.com.grupoge21.idesp.dto.layer.ColumnInfoDto;
import br.com.grupoge21.idesp.dto.layer.GeometryInfoDto;
import br.com.grupoge21.idesp.dto.layer.GeoserverLayerDto;
import br.com.grupoge21.idesp.enums.PostgreSQLTypesEnum;
import br.com.grupoge21.idesp.exception.MapViewerException;
import br.com.grupoge21.idesp.service.connection.GeoserverConnectionService;
import br.com.grupoge21.idesp.service.table.TableService;
import br.com.grupoge21.idesp.util.TokenUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tomcat.util.codec.binary.Base64;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.Charset;

import static java.lang.Thread.sleep;

@Slf4j
@RequiredArgsConstructor
@Service
public class GeoserverService {

    private final TableService tableService;
    private final GeoserverConnectionService geoserverConnectionService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public void reloadCluster(GeoserverConnectionDto gcDto){
        /* var restartClusterUrl = String.format(GeoserverConstant.PATH_GEOSERVER_RESTART_CLUSTER, gcDto.getUrl());
        HttpEntity<String> requestEntity = new HttpEntity<>(createHeaders(gcDto));
        ResponseEntity<Void> restartResponse = restTemplate.exchange( restartClusterUrl, HttpMethod.POST, requestEntity, Void.class);
        log.info("GeoServer cluster restarted successfully. Response Status: {} - {}", restartResponse.getStatusCode(), restartClusterUrl);
        */
    }

    public GeoserverConnectionDto createLayerViewGeoserver(GeoserverLayerDto dto) {
        log.info("Preparing to create layer view in GeoServer");

        GeoserverConnectionDto gcDto = geoserverConnectionService.findByIsDefault(true);
        log.info("gcDto: {}", gcDto.toString());
        HttpHeaders headers = createHeaders(gcDto);

        String json = buildFeatureTypeJson(dto, gcDto);
        String featureTypeUrl = String.format(GeoserverConstant.PATH_GEOSERVER_FEATURE_TYPES, gcDto.getUrl(), gcDto.getWorkspace(), gcDto.getDatastore());
        log.info("Creating layer with URL: {} - json: {}", featureTypeUrl, json);
        createLayer(featureTypeUrl, json, headers);
        //reloadCluster(gcDto);
        try {
            sleep(4000);
        } catch (Exception e) {
            log.error("GeoserverConnectionDto sleep(4000)", e.getMessage());
        }
        recalculateBoundingBox(gcDto, dto, json);
        //reloadCluster(gcDto);

        return gcDto;
    }

    private void createLayer(String url, String json, HttpHeaders headers) {
        HttpEntity<String> requestEntity = new HttpEntity<>(json, headers);

        ResponseEntity<Void> response = restTemplate.postForEntity(url, requestEntity, Void.class);

        if (!response.getStatusCode().is2xxSuccessful()) {
            log.error("Failed to create layer. Response Status: {}", response.getStatusCode());
            return;
        }

        log.info("Layer created successfully. Response Status: {}", response.getStatusCode());
    }

    private void recalculateBoundingBox(GeoserverConnectionDto gcDto, GeoserverLayerDto dto, String json) {
        String recalculateUrl = String.format(GeoserverConstant.PATH_GEOSERVER_FEATURE_TYPES_RECAULCULATE, gcDto.getUrl(), gcDto.getWorkspace(), gcDto.getDatastore(), dto.getName());
        restTemplate.put(recalculateUrl, new HttpEntity<>(json, createHeaders(gcDto)), Void.class);
        log.info("Bounding box recalculated for layer: {}", dto.getName());
    }

    public String buildFeatureTypeJson(GeoserverLayerDto dto, GeoserverConnectionDto gcDto) {
        try {
            ObjectNode featureTypeNode = objectMapper.createObjectNode();
            ObjectNode featureType = featureTypeNode.putObject("featureType");

            setBasicFeatureTypeProperties(featureType, dto.getName(), dto.getName());
            setNamespace(featureType, gcDto.getWorkspace(), gcDto.getUrl());
            setKeywords(featureType, dto.getName());
            setBoundingBoxes(featureType);
            setStore(featureType, gcDto.getWorkspace(), gcDto.getDatastore(), gcDto.getUrl());
            setFeatureTypeConfiguration(featureType);

            ObjectNode attributes = featureType.putObject("attributes");
            ArrayNode attributeArray = attributes.putArray("attribute");
            addAttribute(attributeArray, dto);

            return objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(featureTypeNode);
        } catch (Exception e) {
            log.error("Failed to build json {}", e.getMessage());
            throw new MapViewerException("Failed to build json", e);
        }
    }

    private void setBasicFeatureTypeProperties(ObjectNode featureType, String nameView, String nativeName) {
        featureType.put("name", nameView);
        featureType.put("nativeName", nativeName);
        featureType.put("title", nameView);
        featureType.put("nativeCRS", "GEOGCS[\"WGS 84\", \n  DATUM[\"World Geodetic System 1984\", \n    SPHEROID[\"WGS 84\", 6378137.0, 298.257223563, AUTHORITY[\"EPSG\",\"7030\"]], \n    AUTHORITY[\"EPSG\",\"6326\"]], \n  PRIMEM[\"Greenwich\", 0.0, AUTHORITY[\"EPSG\",\"8901\"]], \n  UNIT[\"degree\", 0.017453292519943295], \n  AXIS[\"Geodetic longitude\", EAST], \n  AXIS[\"Geodetic latitude\", NORTH], \n  AUTHORITY[\"EPSG\",\"4326\"]");
        featureType.put("srs", "EPSG:4326");
    }

    private void setNamespace(ObjectNode featureType, String workspace, String url) {
        ObjectNode namespace = featureType.putObject("namespace");
        namespace.put("name", workspace);
        namespace.put("href", url + "/rest/namespaces/" + workspace + ".json");
    }

    private void setKeywords(ObjectNode featureType, String nameView) {
        ObjectNode keywords = featureType.putObject("keywords");
        ArrayNode stringArray = keywords.putArray("string");
        stringArray.add("features");
        stringArray.add(nameView);
    }

    private void setBoundingBoxes(ObjectNode featureType) {
        ObjectNode nativeBoundingBox = featureType.putObject("nativeBoundingBox");
        setBoundingBoxProperties(nativeBoundingBox);

        ObjectNode latLonBoundingBox = featureType.putObject("latLonBoundingBox");
        setBoundingBoxProperties(latLonBoundingBox);
    }

    private void setBoundingBoxProperties(ObjectNode boundingBox) {
        boundingBox.put("minx", -180);
        boundingBox.put("maxx", 180);
        boundingBox.put("miny", -90);
        boundingBox.put("maxy", 90);
        boundingBox.put("crs", "EPSG:4326");
    }

    private void setStore(ObjectNode featureType, String workspace, String datastore, String url) {
        ObjectNode store = featureType.putObject("store");
        store.put("@class", "dataStore");
        store.put("name", workspace + ":" + datastore);
        store.put("href", url + "/rest/workspaces/" + workspace + " /datastores/" + datastore + ".json");
    }

    private void setFeatureTypeConfiguration(ObjectNode featureType) {
        featureType.put("serviceConfiguration", false);
        featureType.put("simpleConversionEnabled", false);
        featureType.put("maxFeatures", 0);
        featureType.put("numDecimals", 0);
        featureType.put("padWithZeros", false);
        featureType.put("forcedDecimal", false);
        featureType.put("overridingServiceSRS", false);
        featureType.put("skipNumberMatched", false);
        featureType.put("circularArcPresent", false);
    }

    private void addAttribute(ArrayNode attributeArray, GeoserverLayerDto dto) {
        tableService.getColumnsInfo(dto.getName())
                .forEach(columnInfoDto -> {
                    ObjectNode attribute = createAttribute(columnInfoDto, dto);
                    attributeArray.add(attribute);
                });
    }

    private ObjectNode createAttribute(ColumnInfoDto columnInfo, GeoserverLayerDto dto) {
        ObjectNode attribute = objectMapper.createObjectNode();

        attribute.put("name", columnInfo.getColumnName());

        if (!columnInfo.getColumnName().equals("id")) {
            attribute.put("source", columnInfo.getColumnName());
        }

        attribute.put("minOccurs", 0);
        attribute.put("maxOccurs", 1);
        attribute.put("nillable", true);

        String bindingType = getBindingType(columnInfo, dto);

        attribute.put("binding", bindingType);

        return attribute;
    }

    private String getBindingType(ColumnInfoDto columnInfo, GeoserverLayerDto dto) {
        if (columnInfo.getColumnName().equals("geom")) {
            GeometryInfoDto geometryInfo = tableService.getGeometryInfo(dto.getName());
            return PostgreSQLTypesEnum.getJavaTypeByPostgresType(geometryInfo.getType().toLowerCase());
        }

        return PostgreSQLTypesEnum.getJavaTypeByPostgresType(columnInfo.getDataType());
    }

    private HttpHeaders createHeaders(GeoserverConnectionDto gcDto) {
        return new HttpHeaders() {{
            String auth = gcDto.getUsername() + ":" + gcDto.getPassword();
            byte[] encodedAuth = Base64.encodeBase64(
                auth.getBytes(Charset.forName("US-ASCII")));
            String authHeader = "Basic " + new String(encodedAuth);
            set("Authorization", authHeader);
            setContentType(MediaType.valueOf(MediaType.APPLICATION_JSON_VALUE));
        }};
    }

}
