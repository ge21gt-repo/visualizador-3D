package br.com.grupoge21.idesp.core.dto.retorno;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
public class ContextMiniDto implements Dto {
    private UUID id;
    private String title;
    private String description;
    private String color;
    private String application;
    private LocalDateTime creation;
    private LocalDateTime lastModification;
    private String changedBy;
    private String changedByName;
    private String createdBy;
    private String createdByName;
}
