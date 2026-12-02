package br.com.grupoge21.idesp.core.dto.retorno;

import br.com.grupoge21.idesp.core.dto.Dto;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class InstitutionContextsDto implements Dto {
    private UUID institutionId;
    // Retorna "contexts": [] mesmo sem contextos (o application.yml usa default-property-inclusion: non_empty)
    @JsonInclude(JsonInclude.Include.ALWAYS)
    private List<ContextByInstitutionDto> contexts;
    private int count;
}
