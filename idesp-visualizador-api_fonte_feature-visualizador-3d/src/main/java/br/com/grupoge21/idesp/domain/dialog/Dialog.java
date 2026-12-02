package br.com.grupoge21.idesp.domain.dialog;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import br.com.grupoge21.idesp.domain.Context;
import io.hypersistence.utils.hibernate.type.json.JsonType;
import lombok.*;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.TypeDef;

import javax.persistence.*;
import java.util.UUID;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@TypeDef(name = "json", typeClass = JsonType.class)
@Entity
@Table(name = "dialog")
@EqualsAndHashCode(callSuper = true)
public class Dialog extends BaseEntity {

    @Column
    private String title;
    @Column
    private String autor;
    @Column
    private String email;
    @Column(length = 1024)
    private String description;
    @Formula("(SELECT COUNT(dl.id) FROM dialog_like dl WHERE dl.dialog_id = id AND dl.type_like = 'LIKE')")
    private Integer numLikes;
    @Formula("(SELECT COUNT(dl.id) FROM dialog_like dl WHERE dl.dialog_id = id AND dl.type_like = 'DISLIKE')")
    private Integer numDislikes;
    @Type(type = "json")
    @Column(name = "context", columnDefinition = "json")
    private String geoJson;
    @OneToOne
    @JoinColumn(name = "context_id", nullable = false)
    private Context context;

    public Dialog(UUID dialogId) {
        super(dialogId);
    }
}
