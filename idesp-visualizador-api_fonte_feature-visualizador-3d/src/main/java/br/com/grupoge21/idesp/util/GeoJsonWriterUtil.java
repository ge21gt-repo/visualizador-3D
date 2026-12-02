package br.com.grupoge21.idesp.util;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.geom.LineString;
import org.locationtech.jts.geom.MultiPolygon;
import org.locationtech.jts.geom.Polygon;

import java.util.List;
import java.util.Map;

/**
 * Escreve Geometry (JTS) + atributos como GeoJSON manualmente, sem depender
 * de gt-geojson (não está no classpath do projeto) — o formato é simples o
 * bastante pra não justificar a dependência extra.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class GeoJsonWriterUtil {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    public static ObjectNode toFeatureCollection(List<ObjectNode> features) {
        ObjectNode featureCollection = MAPPER.createObjectNode();
        featureCollection.put("type", "FeatureCollection");
        ArrayNode array = featureCollection.putArray("features");
        features.forEach(array::add);
        return featureCollection;
    }

    public static ObjectNode toFeature(Geometry geometry, Map<String, Object> sourceProperties, double heightMeters) {
        ObjectNode feature = MAPPER.createObjectNode();
        feature.put("type", "Feature");
        feature.set("geometry", toGeometryNode(geometry));

        ObjectNode properties = MAPPER.createObjectNode();
        if (sourceProperties != null) {
            sourceProperties.forEach((key, value) -> {
                if (value != null && !"height".equalsIgnoreCase(key)) {
                    properties.putPOJO(key, value);
                }
            });
        }
        properties.put("height", heightMeters);
        properties.put("building", "yes");
        feature.set("properties", properties);

        return feature;
    }

    private static ObjectNode toGeometryNode(Geometry geometry) {
        ObjectNode node = MAPPER.createObjectNode();
        if (geometry instanceof Polygon polygon) {
            node.put("type", "Polygon");
            node.set("coordinates", polygonCoordinates(polygon));
        } else if (geometry instanceof MultiPolygon multiPolygon) {
            node.put("type", "MultiPolygon");
            ArrayNode polygons = MAPPER.createArrayNode();
            for (int i = 0; i < multiPolygon.getNumGeometries(); i++) {
                polygons.add(polygonCoordinates((Polygon) multiPolygon.getGeometryN(i)));
            }
            node.set("coordinates", polygons);
        } else {
            throw new IllegalArgumentException(
                    "Tipo de geometria não suportado para edificações 3D: " + geometry.getGeometryType());
        }
        return node;
    }

    private static ArrayNode polygonCoordinates(Polygon polygon) {
        ArrayNode rings = MAPPER.createArrayNode();
        rings.add(ringCoordinates(polygon.getExteriorRing()));
        for (int i = 0; i < polygon.getNumInteriorRing(); i++) {
            rings.add(ringCoordinates(polygon.getInteriorRingN(i)));
        }
        return rings;
    }

    private static ArrayNode ringCoordinates(LineString ring) {
        ArrayNode coordinates = MAPPER.createArrayNode();
        for (Coordinate coordinate : ring.getCoordinates()) {
            ArrayNode point = MAPPER.createArrayNode();
            point.add(coordinate.x);
            point.add(coordinate.y);
            coordinates.add(point);
        }
        return coordinates;
    }

}
