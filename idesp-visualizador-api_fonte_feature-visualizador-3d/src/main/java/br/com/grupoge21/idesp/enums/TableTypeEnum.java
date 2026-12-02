package br.com.grupoge21.idesp.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.locationtech.jts.geom.*;

@Getter
@AllArgsConstructor
public enum TableTypeEnum {

    POINT("POINT", "geom GEOMETRY(point, 4326)", "Point", Point.class),
    LINESTRING("LINESTRING", "geom GEOMETRY(linestring, 4326)", "LineString", LineString.class),
    POLYGON("POLYGON", "geom GEOMETRY(polygon, 4326)", "Polygon", Polygon.class),
    MULTILINESTRING("MULTILINESTRING", "geom GEOMETRY(multilinestring, 4326)", "MultiLineString", MultiLineString.class),
    MULTIPOLYGON("MULTIPOLYGON", "geom GEOMETRY(multipolygon, 4326)", "MultiPolygon", MultiPolygon.class);

    private final String name;
    private final String geomType;
    private final String type;
    private final Class<? extends Geometry> geometryClass;

    public static TableTypeEnum fromGeometry(Object geometry) {
        for (TableTypeEnum tableTypeEnum : values()) {
            if (tableTypeEnum.geometryClass.isInstance(geometry)) {
                return tableTypeEnum;
            }
        }

        throw new IllegalArgumentException("Unknown Geometry type: " + geometry.getClass().getSimpleName());
    }
    
}
