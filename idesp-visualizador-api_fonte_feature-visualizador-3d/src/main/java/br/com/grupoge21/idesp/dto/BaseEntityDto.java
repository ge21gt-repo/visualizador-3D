package br.com.grupoge21.idesp.dto;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class BaseEntityDto implements Dto {

    private UUID id;
    private LocalDateTime creation;
    private LocalDateTime lastModification;
    private String changedBy;
    private String createdBy;

}
