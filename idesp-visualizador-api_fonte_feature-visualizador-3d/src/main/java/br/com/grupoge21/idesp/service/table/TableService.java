package br.com.grupoge21.idesp.service.table;

import br.com.grupoge21.idesp.dto.layer.ColumnInfoDto;
import br.com.grupoge21.idesp.dto.layer.GeometryInfoDto;
import br.com.grupoge21.idesp.enums.TableTypeEnum;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.exception.MapViewerException;
import br.com.grupoge21.idesp.repository.table.TableRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@RequiredArgsConstructor
@Service
public class TableService {

    private final TableRepository repository;

    private String sanitizeInject(String tableName) {
        if (tableName == null || tableName.isEmpty()) {
            throw new IllegalArgumentException("Table name cannot be null or empty");
        }

        String sanitizedTableName = tableName.replaceAll("\\W", "").toLowerCase();

        if (!sanitizedTableName.matches("^[a-z_].*")) {
            throw new IllegalArgumentException("Table name must start with a letter or underscore");
        }

        if (sanitizedTableName.length() > 63) {
            sanitizedTableName = sanitizedTableName.substring(0, 63);
        }

        return sanitizedTableName;
    }

    @Transactional
    public void createSequence(String sequence) {
        try {
            repository.createSequence(sanitizeInject(sequence));
        } catch (Exception e) {
            log.error("Failed to create sequence {}", e.getMessage());
            throw new MapViewerException("Failed to create sequence");
        }
    }

    @Transactional
    public void dropSequence(String sequence) {
        try {
            repository.dropSequence(sanitizeInject(sequence));
        } catch (Exception e) {
            log.error("Failed to drop sequence: {}", e.getMessage());
            throw new MapViewerException("Failed to drop sequence");
        }
    }

    @Transactional
    public void createKmlTable(String sequence, String tableName, TableTypeEnum tableTypeEnum) {
        try {
            repository.createKmlTable(sequence, sanitizeInject(tableName), tableTypeEnum);
        } catch (Exception e) {
            log.error("Failed to create kml table {}", e.getMessage());
            throw new MapViewerException("Failed to create kml table");
        }
    }

    @Transactional
    public void dropTableIfExists(String tableName) {
        try {
            repository.dropTableIfExists(sanitizeInject(tableName));
        } catch (Exception e) {
            log.error("Failed to drop table {}", e.getMessage());
            throw new MapViewerException("Failed to drop table");
        }
    }

    @Transactional
    public void insertTable(String name, List<String> geoms) {
        try {
            repository.insertTable(sanitizeInject(name), geoms);
        } catch (Exception e) {
            log.error("Failed to insert table {}", e.getMessage());
            throw new MapViewerException("Failed to insert table");
        }
    }

    public List<ColumnInfoDto> getColumnsInfo(String table) {
        return repository.getColumnsInfo(table);
    }

    public GeometryInfoDto getGeometryInfo(String table) {
        return repository.getGeometryInfo(table);
    }

    public void tableExistsOrThrow(String tableName) {
        if (repository.isTableExists(tableName)) {
            throw new MapViewerBadRequestException("Table '" + tableName + "' exists");
        }
    }

    @Transactional
    public void deleteTable(String tableName) {
        try {
            repository.deleteTable(sanitizeInject(tableName));
        } catch (Exception e) {
            log.error("Failed to delete table: {}", e.getMessage());
            throw new MapViewerException("Failed to delete table");
        }
    }

    public void fillSystemTablesUserData() {
        repository.fillSystemTablesUserData();
    }

}
