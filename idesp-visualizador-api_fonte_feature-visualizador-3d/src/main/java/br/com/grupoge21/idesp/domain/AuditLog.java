package br.com.grupoge21.idesp.domain;

import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "audit_log")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "table_name", nullable = false)
    private String tableName;
    @Column(name = "record_id", nullable = false)
    private String recordId;
    @Column(name = "operation_type", nullable = false)
    private String operationType;
    @Column(name = "changed_at", nullable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime changedAt;
    @Column(name = "changed_by", nullable = false)
    private String changedBy;
    @Column(name = "original_values", columnDefinition = "jsonb")
    private String originalValues;
    @Column(name = "new_values", columnDefinition = "jsonb")
    private String newValues;

}
