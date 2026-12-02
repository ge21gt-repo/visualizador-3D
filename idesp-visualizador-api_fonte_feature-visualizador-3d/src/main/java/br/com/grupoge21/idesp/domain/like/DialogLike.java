package br.com.grupoge21.idesp.domain.like;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import br.com.grupoge21.idesp.domain.dialog.Dialog;
import br.com.grupoge21.idesp.enums.like.TypeLikeEnum;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;

@Setter
@Getter
@Entity
@Table(name = "dialog_like", uniqueConstraints = @UniqueConstraint(columnNames = {"createdBy", "dialog_id"}, name = "uk_dialog_like_created_dialog_id"))
@EqualsAndHashCode(callSuper = true)
public class DialogLike extends BaseEntity {

    @ManyToOne
    @JoinColumn(name = "dialog_id", nullable = false, foreignKey = @ForeignKey(name = "fk_dialog_like_dialog_id"))
    private Dialog dialog;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeLikeEnum typeLike;

}
