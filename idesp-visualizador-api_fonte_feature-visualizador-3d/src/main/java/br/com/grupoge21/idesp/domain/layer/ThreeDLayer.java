package br.com.grupoge21.idesp.domain.layer;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import io.hypersistence.utils.hibernate.type.json.JsonType;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.TypeDef;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import javax.persistence.UniqueConstraint;

@Getter
@Setter
@Entity
@Table(name = "three_d_layer", uniqueConstraints = @UniqueConstraint(columnNames = {"name"}, name = "uk_three_d_layer_name"))
@TypeDef(name = "json", typeClass = JsonType.class)
@EqualsAndHashCode(callSuper = true)
public class ThreeDLayer extends BaseEntity {

    @Column(nullable = false)
    private String name;
    private String title;

    @Column(nullable = false)
    private Integer buildingCount;

    // GeoJSON (FeatureCollection de Polygon/MultiPolygon, properties.height em
    // metros) — mesmo padrão de Context.context: JSON guardado como texto.
    @Type(type = "json")
    @Column(name = "geojson", columnDefinition = "json", nullable = false)
    private String geojson;

}
