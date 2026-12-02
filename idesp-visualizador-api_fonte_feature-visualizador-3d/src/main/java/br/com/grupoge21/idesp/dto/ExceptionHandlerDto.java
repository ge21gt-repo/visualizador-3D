package br.com.grupoge21.idesp.dto;

import br.com.grupoge21.idesp.core.dto.Dto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class ExceptionHandlerDto implements Dto {

    private LocalDateTime timestamp;
    private String error;
    private Integer status;
    private String message;
    private String path;

}
