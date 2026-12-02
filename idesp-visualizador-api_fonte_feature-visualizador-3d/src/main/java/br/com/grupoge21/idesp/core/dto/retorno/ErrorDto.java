package br.com.grupoge21.idesp.core.dto.retorno;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ErrorDto {
    private String message;
}
