package br.com.grupoge21.idesp.repository.table;

import br.com.grupoge21.idesp.dto.layer.ColumnInfoDto;
import br.com.grupoge21.idesp.dto.layer.GeometryInfoDto;
import br.com.grupoge21.idesp.enums.TableTypeEnum;
import br.com.grupoge21.idesp.service.keycloak.KeycloakService;
import br.com.grupoge21.idesp.util.GeoUtil;
import lombok.RequiredArgsConstructor;
import org.geotools.api.referencing.FactoryException;
import org.geotools.api.referencing.operation.TransformException;
import org.locationtech.jts.geom.Geometry;
import org.locationtech.jts.io.ParseException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.validation.constraints.NotBlank;
import java.util.*;

@Validated
@RequiredArgsConstructor
@Repository
public class TableRepository {

    private final JdbcTemplate jdbcTemplate;
    private final KeycloakService keycloakService;

    @Transactional
    public void createSequence(String sequence) {
        String createSequence = "CREATE SEQUENCE " + sequence;

        jdbcTemplate.execute(createSequence);
    }

    @Transactional
    public void createKmlTable(String sequence, String tableName, TableTypeEnum tableTypeEnum) {
        String createTable = "CREATE TABLE IF NOT EXISTS " + tableName + " (" +
                "id BIGINT PRIMARY KEY DEFAULT nextval('" + sequence + "'), " +
                tableTypeEnum.getGeomType() + ", " +
                "area DOUBLE PRECISION, " +
                "length DOUBLE PRECISION" +
                ")";

        jdbcTemplate.execute(createTable);
    }

    public void dropTableIfExists(String tableName) {
        String query = "DROP TABLE IF EXISTS " + tableName + " CASCADE";
        jdbcTemplate.execute(query);
    }

    @Transactional
    public void insertTable(String name, List<String> geoms) throws ParseException, FactoryException, TransformException {
        for (String g : geoms) {
            String insertSql = "INSERT INTO " + name + " (geom, area, length) VALUES (ST_GeomFromText(?, 4326), ?, ?)";

            Geometry convertWKTGeometryCRS = GeoUtil.convertWKTGeometryCRS(g, "EPSG:4326", "EPSG:31984", 31984);

            double area = convertWKTGeometryCRS.getArea();
            double length = convertWKTGeometryCRS.getLength();

            Double areaToInsert = (area == 0) ? null : area;
            Double lengthToInsert = (length == 0) ? null : length;

            jdbcTemplate.update(insertSql, g, areaToInsert, lengthToInsert);
        }
    }

    public List<ColumnInfoDto> getColumnsInfo(String table) {
        String query = "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = ?";

        return jdbcTemplate.query(query, (rs, rowNum) -> {
            ColumnInfoDto dto = new ColumnInfoDto();

            dto.setDataType(rs.getString("data_type"));
            dto.setColumnName(rs.getString("column_name"));

            return dto;
        }, table);
    }

    public GeometryInfoDto getGeometryInfo(String table) {
        String query = "SELECT f_geometry_column AS geom, TYPE, srid " +
                "FROM geometry_columns " +
                "WHERE f_table_name = ?";

        return jdbcTemplate.queryForObject(query, (rs, rowNum) -> {
            GeometryInfoDto geometryInfoDto = new GeometryInfoDto();

            geometryInfoDto.setGeom(rs.getString("geom"));
            geometryInfoDto.setType(rs.getString("type"));
            geometryInfoDto.setSrid(rs.getInt("srid"));

            return geometryInfoDto;
        }, table);
    }

    public boolean isTableExists(@NotBlank(message = "Table name cannot be null or empty") String tableName) {
        String sql = "SELECT EXISTS ( " +
                "SELECT 1 FROM information_schema.tables " +
                "WHERE table_name = ? )";

        return jdbcTemplate.query(sql, (rs, rowNum) -> rs.getBoolean(1), tableName)
                .stream()
                .findFirst()
                .orElse(false);
    }

    public void dropSequence(String sequence) {
        String createSequence = "DROP SEQUENCE " + sequence;

        jdbcTemplate.execute(createSequence);
    }

    public void deleteTable(String s) {
    }

    private static final List<String> SYSTEM_TABLES = List.of(
            "comment", "context", "dialog", "published_layer",
            "dialog_like", "page_link", "page",
            "annotation", "geoserver_connection"
    );

    public void fillSystemTablesUserData() {
        Map<String, Map<String, String>> cache = new HashMap<>();

        for (String table : SYSTEM_TABLES) {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                    "SELECT id, created_by, changed_by FROM " + table);

            for (Map<String, Object> row : rows) {
                UUID rowId = (UUID) row.get("id");
                String createdBy = (String) row.get("created_by");
                String changedBy = (String) row.get("changed_by");

                String newCreatedBy = null, newCreatedByName = null;
                String newChangedBy = null, newChangedByName = null;

                if (createdBy != null && !isUUID(createdBy)) {
                    Map<String, String> info = cache.computeIfAbsent(createdBy,
                            keycloakService::getUserFullNameByUsername);
                    if (info != null) {
                        newCreatedBy = info.get("id");
                        newCreatedByName = info.get("fullName");
                    }
                }

                if (changedBy != null && !isUUID(changedBy)) {
                    Map<String, String> info = cache.computeIfAbsent(changedBy,
                            keycloakService::getUserFullNameByUsername);
                    if (info != null) {
                        newChangedBy = info.get("id");
                        newChangedByName = info.get("fullName");
                    }
                }

                if (newCreatedBy != null || newChangedBy != null) {
                    StringBuilder sql = new StringBuilder("UPDATE " + table + " SET ");
                    List<Object> params = new ArrayList<>();
                    if (newCreatedBy != null) {
                        sql.append("created_by = ?, created_by_name = ?, ");
                        params.add(newCreatedBy);
                        params.add(newCreatedByName);
                    }
                    if (newChangedBy != null) {
                        sql.append("changed_by = ?, changed_by_name = ?, ");
                        params.add(newChangedBy);
                        params.add(newChangedByName);
                    }
                    String finalSql = sql.substring(0, sql.length() - 2) + " WHERE id = ?";
                    params.add(rowId);
                    jdbcTemplate.update(finalSql, params.toArray());
                }
            }
        }
    }

    private boolean isUUID(String value) {
        try {
            UUID.fromString(value);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
