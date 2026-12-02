package br.com.grupoge21.idesp.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum PostgreSQLTypesEnum {

    SMALLINT("smallint", "java.lang.Short"),
    INTEGER("integer", "java.lang.Integer"),
    BIGINT("bigint", "java.lang.Long"),
    SERIAL("serial", "java.lang.Integer"),
    BIGSERIAL("bigserial", "java.lang.Long"),
    DECIMAL("decimal", "java.math.BigDecimal"),
    NUMERIC("numeric", "java.math.BigDecimal"),
    REAL("real", "java.lang.Float"),
    DOUBLE_PRECISION("double precision", "java.lang.Double"),
    MONEY("money", "java.math.BigDecimal"),
    VARCHAR("character varying", "java.lang.String"),
    CHAR("character", "java.lang.String"),
    TEXT("text", "java.lang.String"),
    BYTEA("bytea", "byte[]"),
    BOOLEAN("boolean", "java.lang.Boolean"),
    DATE("date", "java.time.LocalDate"),
    TIME("time", "java.time.LocalTime"),
    TIMESTAMP("timestamp", "java.sql.Timestamp"),
    TIMESTAMPTZ("timestamp with time zone", "java.sql.Timestamp"),
    TIMESTAMP_NO_TZ("timestamp without time zone", "java.sql.Timestamp"),
    INTERVAL("interval", "java.time.Duration"),
    JSON("json", "java.lang.String"),
    JSONB("jsonb", "java.lang.String"),
    UUID("uuid", "java.util.UUID"),
    XML("xml", "java.lang.String"),
    HSTORE("hstore", "java.lang.String"),
    CITEXT("citext", "java.lang.String"),
    POLYGON("polygon", "org.locationtech.jts.geom.Polygon"),
    POINT("point", "org.locationtech.jts.geom.Point"),
    LINESTRING("linestring", "org.locationtech.jts.geom.LineString"),
    MULTILINESTRING("multilinestring", "org.locationtech.jts.geom.MultiLineString"),
    MULTIPOLYGON("multipolygon", "org.locationtech.jts.geom.MultiPolygon");

    private final String sqlType;
    private final String binding;

    public static String getJavaTypeByPostgresType(String postgresType) {
        for (PostgreSQLTypesEnum type : PostgreSQLTypesEnum.values()) {
            if (type.getSqlType().equalsIgnoreCase(postgresType)) {
                return type.getBinding();
            }
        }
        throw new IllegalArgumentException("Unknown PostgreSQL type: " + postgresType);
    }

    @Override
    public String toString() {
        return sqlType;
    }
}
