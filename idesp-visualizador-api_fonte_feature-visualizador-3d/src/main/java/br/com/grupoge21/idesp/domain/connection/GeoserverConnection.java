package br.com.grupoge21.idesp.domain.connection;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import javax.persistence.UniqueConstraint;

@Getter
@Setter
@Entity
@Table(name = "geoserver_connection", uniqueConstraints = @UniqueConstraint(name = "uk_geoserver_connection_name", columnNames = "name"))
@EqualsAndHashCode(callSuper = true)
public class GeoserverConnection extends BaseEntity {

    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private String url;
    @Column(nullable = false)
    private String workspace;
    @Column(nullable = false)
    private String datastore;
    @Column(nullable = false)
    private String username;
    @Column(nullable = false)
    private String password;
    private Boolean isDefault;

}
