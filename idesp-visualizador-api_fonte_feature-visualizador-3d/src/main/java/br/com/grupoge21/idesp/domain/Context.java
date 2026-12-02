package br.com.grupoge21.idesp.domain;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import br.com.grupoge21.idesp.domain.group.PermissionGroup;
import io.hypersistence.utils.hibernate.type.json.JsonType;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.TypeDef;

import javax.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "context")
@TypeDef(name = "json", typeClass = JsonType.class)
@EqualsAndHashCode(callSuper = true)
public class Context extends BaseEntity {
    private String title;
    private String description;
    private String color;

    private String application;

    private Boolean def = Boolean.FALSE;

    @Type(type = "json")
    @Column(name = "context", columnDefinition = "json")
    private String context;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "context_id")
    private List<PermissionGroup> groups = new ArrayList<>();
    private Boolean favorite = Boolean.FALSE;

    @Column(name = "institution_id")
    private UUID institutionId;
}
