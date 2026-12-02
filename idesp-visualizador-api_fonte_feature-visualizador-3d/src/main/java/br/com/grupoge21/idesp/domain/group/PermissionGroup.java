package br.com.grupoge21.idesp.domain.group;

import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.*;
import java.io.Serializable;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "permission_group")
@EqualsAndHashCode
public class PermissionGroup implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "uuid")
    private UUID id;
    @Column(name = "group_id", nullable = false)
    private UUID groupId;
    @Column(name = "group_name", nullable = false)
    private String groupName;
    @Column(name = "can_view", nullable = false)
    private boolean canView = false;
    @Column(name = "can_edit", nullable = false)
    private boolean canEdit = false;

}
