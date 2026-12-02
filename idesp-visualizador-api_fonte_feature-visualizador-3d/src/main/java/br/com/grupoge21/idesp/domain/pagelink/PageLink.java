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
@Table(name = "page_link")
@EqualsAndHashCode(callSuper = true)
public class PageLink extends BaseEntity {
    private String title;
    private String description;
    private String url;

    @ElementCollection(fetch = FetchType.LAZY)
    private List<String> roles;

    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "page_parent_id")
    private PageParent pageParent;
}
