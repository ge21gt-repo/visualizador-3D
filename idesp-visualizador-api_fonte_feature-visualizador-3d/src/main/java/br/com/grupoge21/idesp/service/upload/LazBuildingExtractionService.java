package br.com.grupoge21.idesp.service.upload;

import br.com.grupoge21.idesp.dto.upload.ThreeDLayerUploadDto;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.exception.MapViewerException;
import com.github.mreutegg.laszip4j.CloseablePointIterable;
import com.github.mreutegg.laszip4j.LASHeader;
import com.github.mreutegg.laszip4j.LASPoint;
import com.github.mreutegg.laszip4j.LASReader;
import lombok.extern.slf4j.Slf4j;
import org.geotools.api.referencing.crs.CoordinateReferenceSystem;
import org.geotools.api.referencing.operation.MathTransform;
import org.geotools.geometry.jts.JTS;
import org.geotools.referencing.CRS;
import org.locationtech.jts.algorithm.hull.ConcaveHull;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.MultiPoint;
import org.locationtech.jts.geom.Polygon;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Extrai contornos de edificação a partir de nuvem de pontos LiDAR (.laz) já
 * classificada no padrão ASPRS. Diferente dos outros parsers de ThreeDUploadService
 * (que só mapeiam formato -> geometria, pois o contorno já vem pronto no
 * arquivo), aqui o contorno de cada prédio precisa ser CONSTRUÍDO a partir
 * dos pontos: filtra os pontos classificados como edificação, agrupa por
 * proximidade (clusterização por conectividade num grid — é isso que separa
 * prédios individuais em vez do "mono bloco por bairro" que a conversão
 * externa usada até agora produzia), e desenha o contorno de cada grupo via
 * concave hull. A projeção de origem é fixa em EPSG:31983 (SIRGAS2000 / UTM
 * 23S) — mesma usada em todos os levantamentos LiDAR do município
 * disponíveis até agora (confirmado com o usuário, sem autodetecção).
 *
 * Processa os pontos em uma única passagem streaming — nunca retém os
 * milhões de pontos brutos em memória, só os acumuladores por célula de
 * grid (soma/máximo/contagem), então a pegada de memória é proporcional ao
 * número de células ocupadas, não ao número de pontos.
 */
@Slf4j
@Service
public class LazBuildingExtractionService {

    public static final int DEFAULT_BUILDING_CLASS_CODE = 6; // ASPRS: Building
    public static final int DEFAULT_GROUND_CLASS_CODE = 2;   // ASPRS: Ground
    public static final double DEFAULT_GRID_RESOLUTION_METERS = 1.0;
    public static final int DEFAULT_MIN_CLUSTER_POINTS = 20;

    // Grid de solo mais grosso que o de edificação — só precisa de uma
    // estimativa de altura do terreno por região, não de detalhe fino.
    private static final int COARSE_GROUND_FACTOR = 5;
    // Área mínima (m²) pra um cluster ser considerado prédio de verdade,
    // além do piso de pontos (minClusterPoints) — evita ruído esparso.
    private static final double MIN_BUILDING_AREA_M2 = 9.0;
    // Comprimento máximo de aresta do concave hull, como múltiplo da
    // resolução do grid — primeiro chute, reajustar após teste visual real.
    private static final double CONCAVE_HULL_EDGE_FACTOR = 2.5;
    // Raio máximo (em células grossas) de busca por solo próximo antes de
    // cair no fallback global.
    private static final int GROUND_SEARCH_MAX_RADIUS = 5;
    private static final double MIN_HEIGHT_METERS = 1.5;
    private static final double MAX_HEIGHT_METERS = 300.0;

    private static final String SOURCE_CRS_CODE = "EPSG:31983";
    private static final String TARGET_CRS_CODE = "EPSG:4326";

    private static final GeometryFactory GEOMETRY_FACTORY = new GeometryFactory();

    public record LazExtractionParams(
            int buildingClassCode,
            int groundClassCode,
            double gridResolutionMeters,
            int minClusterPoints
    ) {
        public static LazExtractionParams fromDto(ThreeDLayerUploadDto dto) {
            return new LazExtractionParams(
                    dto.getBuildingClassCode() != null ? dto.getBuildingClassCode() : DEFAULT_BUILDING_CLASS_CODE,
                    dto.getGroundClassCode() != null ? dto.getGroundClassCode() : DEFAULT_GROUND_CLASS_CODE,
                    dto.getGridResolutionMeters() != null ? dto.getGridResolutionMeters() : DEFAULT_GRID_RESOLUTION_METERS,
                    dto.getMinClusterPoints() != null ? dto.getMinClusterPoints() : DEFAULT_MIN_CLUSTER_POINTS
            );
        }
    }

    // Célula do grid fino de edificação: acumuladores só, nunca pontos brutos.
    private static final class BuildingCell {
        double sumX;
        double sumY;
        double maxZ = -Double.MAX_VALUE;
        int count;
    }

    public List<ThreeDUploadService.ParsedFeature> extract(MultipartFile file, LazExtractionParams params) throws IOException {
        File tempFile = File.createTempFile("laz-upload-", ".laz");
        try {
            file.transferTo(tempFile);
            return extractFromFile(tempFile, params);
        } finally {
            if (!tempFile.delete()) {
                log.warn("Não foi possível remover o arquivo .laz temporário {}", tempFile.getAbsolutePath());
            }
        }
    }

    private List<ThreeDUploadService.ParsedFeature> extractFromFile(File tempFile, LazExtractionParams params) {
        double gridRes = params.gridResolutionMeters();
        double coarseRes = gridRes * COARSE_GROUND_FACTOR;

        Map<Long, BuildingCell> buildingCells = new HashMap<>();
        Map<Long, Float> groundCellMinZ = new HashMap<>();
        double globalGroundMinZ = Double.MAX_VALUE;

        LASReader reader = new LASReader(tempFile);
        LASHeader header = reader.getHeader();
        double minX = header.getMinX();
        double minY = header.getMinY();

        long totalPoints = 0;
        long buildingPoints = 0;
        long groundPoints = 0;

        try (CloseablePointIterable points = reader.getCloseablePoints()) {
            for (LASPoint p : points) {
                totalPoints++;
                int classification = p.getClassification();
                double worldX = header.getXOffset() + p.getX() * header.getXScaleFactor();
                double worldY = header.getYOffset() + p.getY() * header.getYScaleFactor();
                double worldZ = header.getZOffset() + p.getZ() * header.getZScaleFactor();

                if (classification == params.buildingClassCode()) {
                    buildingPoints++;
                    long key = cellKey(worldX, worldY, minX, minY, gridRes);
                    BuildingCell cell = buildingCells.computeIfAbsent(key, k -> new BuildingCell());
                    cell.sumX += worldX;
                    cell.sumY += worldY;
                    if (worldZ > cell.maxZ) cell.maxZ = worldZ;
                    cell.count++;
                } else if (classification == params.groundClassCode()) {
                    groundPoints++;
                    long key = cellKey(worldX, worldY, minX, minY, coarseRes);
                    Float existing = groundCellMinZ.get(key);
                    if (existing == null || worldZ < existing) {
                        groundCellMinZ.put(key, (float) worldZ);
                    }
                    if (worldZ < globalGroundMinZ) globalGroundMinZ = worldZ;
                }
            }
        } catch (MapViewerException | MapViewerBadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new MapViewerException("Erro ao ler arquivo .laz: " + e.getMessage(), e);
        }

        log.info("LAZ lido: {} pontos totais, {} de edificação (classe {}), {} de solo (classe {}).",
                totalPoints, buildingPoints, params.buildingClassCode(), groundPoints, params.groundClassCode());

        if (buildingCells.isEmpty()) {
            throw new MapViewerBadRequestException(
                    "Nenhum ponto classificado como edificação (classe " + params.buildingClassCode()
                            + ") encontrado no arquivo .laz. Total de pontos lidos: " + totalPoints + ".");
        }

        List<List<Long>> clusters = clusterCells(buildingCells.keySet());

        MathTransform transform;
        try {
            CoordinateReferenceSystem sourceCRS = CRS.decode(SOURCE_CRS_CODE, true);
            CoordinateReferenceSystem targetCRS = CRS.decode(TARGET_CRS_CODE, true);
            transform = CRS.findMathTransform(sourceCRS, targetCRS, true);
        } catch (Exception e) {
            throw new MapViewerException("Erro ao preparar reprojeção de coordenadas: " + e.getMessage(), e);
        }

        List<ThreeDUploadService.ParsedFeature> result = new ArrayList<>();
        int discardedNoise = 0;
        int discardedGeometry = 0;
        int discardedHeight = 0;

        for (List<Long> cluster : clusters) {
            long clusterPoints = 0;
            for (Long key : cluster) clusterPoints += buildingCells.get(key).count;
            double areaM2 = cluster.size() * gridRes * gridRes;

            if (clusterPoints < params.minClusterPoints() || areaM2 < MIN_BUILDING_AREA_M2) {
                discardedNoise++;
                continue;
            }

            try {
                Coordinate[] centroids = new Coordinate[cluster.size()];
                double maxZ = -Double.MAX_VALUE;
                double sumCx = 0;
                double sumCy = 0;
                for (int i = 0; i < cluster.size(); i++) {
                    BuildingCell cell = buildingCells.get(cluster.get(i));
                    double cx = cell.sumX / cell.count;
                    double cy = cell.sumY / cell.count;
                    centroids[i] = new Coordinate(cx, cy);
                    sumCx += cx;
                    sumCy += cy;
                    if (cell.maxZ > maxZ) maxZ = cell.maxZ;
                }

                if (centroids.length < 3) {
                    discardedGeometry++;
                    continue;
                }

                MultiPoint multiPoint = GEOMETRY_FACTORY.createMultiPointFromCoords(centroids);
                double maxEdgeLength = CONCAVE_HULL_EDGE_FACTOR * gridRes;
                Geometry hull = ConcaveHull.concaveHullByLength(multiPoint, maxEdgeLength, false);

                if (!(hull instanceof Polygon polygon) || polygon.isEmpty()) {
                    discardedGeometry++;
                    continue;
                }

                double clusterCx = sumCx / centroids.length;
                double clusterCy = sumCy / centroids.length;
                double groundZ = estimateGroundHeight(clusterCx, clusterCy, minX, minY, coarseRes, groundCellMinZ, globalGroundMinZ);

                double height = maxZ - groundZ;
                if (!Double.isFinite(height) || height < MIN_HEIGHT_METERS || height > MAX_HEIGHT_METERS) {
                    discardedHeight++;
                    continue;
                }

                Geometry reprojected = JTS.transform(polygon, transform);
                result.add(new ThreeDUploadService.ParsedFeature(reprojected, Map.of("height", height)));
            } catch (Exception e) {
                log.debug("Cluster descartado por erro ao construir geometria/altura: {}", e.getMessage());
                discardedGeometry++;
            }
        }

        log.info("Extração LAZ concluída: {} clusters candidatos, {} edificações extraídas, "
                        + "{} descartadas por ruído, {} por geometria, {} por altura inválida.",
                clusters.size(), result.size(), discardedNoise, discardedGeometry, discardedHeight);

        if (result.isEmpty()) {
            throw new MapViewerBadRequestException(
                    "Nenhuma edificação válida extraída do arquivo .laz. Clusters candidatos: " + clusters.size()
                            + " — considere ajustar buildingClassCode/groundClassCode/gridResolutionMeters/minClusterPoints.");
        }

        return result;
    }

    // ---- grid: empacota (ix, iy) num único long (ix e iy sempre >= 0 pra
    // células reais, pois world - min >= 0 sempre) ----

    private static long packKey(long ix, long iy) {
        return (ix << 32) | (iy & 0xFFFFFFFFL);
    }

    private static long unpackX(long key) {
        return key >> 32;
    }

    private static long unpackY(long key) {
        return (key << 32) >> 32;
    }

    private static long cellKey(double worldX, double worldY, double minX, double minY, double resolution) {
        long ix = (long) Math.floor((worldX - minX) / resolution);
        long iy = (long) Math.floor((worldY - minY) / resolution);
        return packKey(ix, iy);
    }

    // ---- estimativa de altura do solo perto de um prédio ----

    private static double estimateGroundHeight(double x, double y, double minX, double minY, double coarseRes,
                                                 Map<Long, Float> groundCellMinZ, double globalGroundMinZ) {
        long ix = (long) Math.floor((x - minX) / coarseRes);
        long iy = (long) Math.floor((y - minY) / coarseRes);

        for (int radius = 0; radius <= GROUND_SEARCH_MAX_RADIUS; radius++) {
            Double found = searchRing(ix, iy, radius, groundCellMinZ);
            if (found != null) return found;
        }
        return globalGroundMinZ;
    }

    private static Double searchRing(long cx, long cy, int radius, Map<Long, Float> groundCellMinZ) {
        if (radius == 0) {
            Float v = groundCellMinZ.get(packKey(cx, cy));
            return v != null ? v.doubleValue() : null;
        }
        Double best = null;
        for (long dx = -radius; dx <= radius; dx++) {
            for (long dy = -radius; dy <= radius; dy++) {
                if (Math.max(Math.abs(dx), Math.abs(dy)) != radius) continue; // só o anel externo
                Float v = groundCellMinZ.get(packKey(cx + dx, cy + dy));
                if (v != null && (best == null || v < best)) best = v.doubleValue();
            }
        }
        return best;
    }

    // ---- clusterização por conectividade (flood-fill 8-conectado) ----

    private static List<List<Long>> clusterCells(Set<Long> occupied) {
        Set<Long> unvisited = new HashSet<>(occupied);
        List<List<Long>> clusters = new ArrayList<>();

        while (!unvisited.isEmpty()) {
            long seed = unvisited.iterator().next();
            unvisited.remove(seed);
            List<Long> cluster = new ArrayList<>();
            cluster.add(seed);

            ArrayDeque<Long> queue = new ArrayDeque<>();
            queue.add(seed);

            while (!queue.isEmpty()) {
                long current = queue.poll();
                long cix = unpackX(current);
                long ciy = unpackY(current);

                for (long dx = -1; dx <= 1; dx++) {
                    for (long dy = -1; dy <= 1; dy++) {
                        if (dx == 0 && dy == 0) continue;
                        long neighbor = packKey(cix + dx, ciy + dy);
                        if (unvisited.remove(neighbor)) {
                            cluster.add(neighbor);
                            queue.add(neighbor);
                        }
                    }
                }
            }
            clusters.add(cluster);
        }
        return clusters;
    }
}
