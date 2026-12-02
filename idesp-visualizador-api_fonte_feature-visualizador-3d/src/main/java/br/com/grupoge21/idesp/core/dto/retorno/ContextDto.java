package br.com.grupoge21.idesp.core.dto.retorno;

import br.com.grupoge21.idesp.core.dto.Dto;
import br.com.grupoge21.idesp.core.dto.group.PermissionGroupDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
public class ContextDto implements Dto {
    
    private UUID id;
    private String title;
    private String description;
    private String color;
    private String application;
    private Boolean def;
    private LocalDateTime creation;
    private LocalDateTime lastModification;
    private String changedBy;
    private String changedByName;
    private String createdBy;
    private String createdByName;
    private String context;
    private List<PermissionGroupDto> groups;
    private Boolean favorite;
    private UUID institutionId;

}
