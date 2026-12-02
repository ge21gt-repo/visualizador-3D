package br.com.grupoge21.idesp.domain;


import br.com.grupoge21.idesp.core.domain.BaseEntity;
import lombok.*;
import org.hibernate.annotations.Type;

import javax.persistence.*;
import java.util.UUID;

@Getter
@Setter
@Entity
@NoArgsConstructor
@Table(name = "annotation")
@EqualsAndHashCode(callSuper = true)
public class Annotation extends BaseEntity {
    private String title;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;

    @Type(type = "json")
    @Column(name = "context", columnDefinition = "json")
    private String geoJson;

    @Column(name = "context_id")
    private UUID contextId;
}
