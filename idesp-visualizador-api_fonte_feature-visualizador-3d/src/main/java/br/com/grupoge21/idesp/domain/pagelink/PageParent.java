package br.com.grupoge21.idesp.domain.pagelink;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.persistence.*;
import java.util.List;

@Getter
@Setter
@Entity
@NoArgsConstructor
@Table(name = "page")
@EqualsAndHashCode(callSuper = true)
public class PageParent extends BaseEntity {

    @Column(unique = true, nullable = false)
    private String slug;

    private String title;
    private String description;

    @ElementCollection(fetch = FetchType.LAZY)
    private List<String> roles;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "page_parent_id")
    private List<PageLink> links;

}
