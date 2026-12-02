package br.com.grupoge21.idesp.core.dto.group;

import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;
import java.util.UUID;

@Getter
@Setter
public class PermissionGroupDto implements Serializable {

    private UUID id;
    private UUID groupId;
    private String groupName;
    private Boolean canView;
    private Boolean canEdit;

}
