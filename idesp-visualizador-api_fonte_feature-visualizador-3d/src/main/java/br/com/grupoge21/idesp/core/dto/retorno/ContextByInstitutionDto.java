package br.com.grupoge21.idesp.core.dto.retorno;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ContextByInstitutionDto implements Dto {
    private String title;
    private String createdByName;
    private LocalDateTime creation;
    private String application;
}
