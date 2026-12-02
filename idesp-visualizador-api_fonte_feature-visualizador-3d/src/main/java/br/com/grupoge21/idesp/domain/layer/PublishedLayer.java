package br.com.grupoge21.idesp.domain.layer;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import javax.persistence.UniqueConstraint;

@Setter
@Getter
@Entity
@Table(name = "published_layer", uniqueConstraints = @UniqueConstraint(columnNames = {"name"}, name = "uk_layer_name"))
@EqualsAndHashCode(callSuper = true)
public class PublishedLayer extends BaseEntity {

    @Column(nullable = false)
    private String name;
    private String title;

}
