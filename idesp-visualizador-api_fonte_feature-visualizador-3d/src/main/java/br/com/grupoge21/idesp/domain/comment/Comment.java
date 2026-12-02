package br.com.grupoge21.idesp.domain.comment;

import br.com.grupoge21.idesp.core.domain.BaseEntity;
import br.com.grupoge21.idesp.domain.dialog.Dialog;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;

@Getter
@Setter
@Entity
@Table(name = "comment")
@EqualsAndHashCode(callSuper = true)
public class Comment extends BaseEntity {

    @Column
    private String autor;
    @Column
    private String email;
    @Column(length = 1024)
    private String description;
    @ManyToOne
    @JoinColumn(name = "dialog_id", nullable = false)
    private Dialog dialog;

}
