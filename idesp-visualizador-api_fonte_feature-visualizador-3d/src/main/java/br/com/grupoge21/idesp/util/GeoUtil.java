package br.com.grupoge21.idesp.util;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.geotools.api.referencing.FactoryException;
import org.geotools.api.referencing.crs.CoordinateReferenceSystem;
import org.geotools.api.referencing.operation.MathTransform;
import org.geotools.api.referencing.operation.TransformException;
import org.geotools.geometry.jts.JTS;
import org.geotools.referencing.CRS;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.io.ParseException;
import org.locationtech.jts.io.WKTReader;
import org.locationtech.jts.io.WKTWriter;

import java.util.Arrays;
import java.util.List;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
@Slf4j
public class GeoUtil {

    public static Geometry convertWKTToGeometry(String wktGeometry) throws ParseException {
        return new WKTReader().read(wktGeometry);
    }

    public static String convertGeometryToWKT(Geometry geometry) {
        if (geometry == null) {
            throw new IllegalArgumentException("Geometry cannot be null");
        }

        WKTWriter wktWriter = new WKTWriter();

        return wktWriter.write(geometry);
    }

    public static <G extends Geometry> G convertWKTGeometryCRS(String wkt, String sourceEpsg, String targetEpsg, int SRID)
            throws FactoryException, TransformException, ParseException {
        WKTReader reader = new WKTReader();
        @SuppressWarnings("unchecked")
        G geom = (G) reader.read(wkt);

        CoordinateReferenceSystem sourceCRS = CRS.decode(sourceEpsg, true);
        CoordinateReferenceSystem targetCRS = CRS.decode(targetEpsg, true);

        MathTransform transform = CRS.findMathTransform(sourceCRS, targetCRS, true);

        @SuppressWarnings("unchecked")
        G geometry = (G) JTS.transform(geom, transform);

        geometry.setSRID(SRID);

        return geometry;
    }

    public static List<Double> adjustarBboxAspectRatio(List<Double> originalBbox, double newAspectRatio) {
        double centerX = (originalBbox.get(0) + originalBbox.get(2)) / 2.0;
        double centerY = (originalBbox.get(1) + originalBbox.get(3)) / 2.0;

        double originalWidth = originalBbox.get(2) - originalBbox.get(0);
        double originalHeight = originalBbox.get(3) - originalBbox.get(1);

        double newWidth = Math.min(originalWidth, originalHeight * newAspectRatio);
        double newHeight = newWidth / newAspectRatio;

        double newMinX = centerX - newWidth / 2.0;
        double newMaxX = centerX + newWidth / 2.0;
        double newMinY = centerY - newHeight / 2.0;
        double newMaxY = centerY + newHeight / 2.0;

        return Arrays.asList(newMinX, newMinY, newMaxX, newMaxY);

    }

}
