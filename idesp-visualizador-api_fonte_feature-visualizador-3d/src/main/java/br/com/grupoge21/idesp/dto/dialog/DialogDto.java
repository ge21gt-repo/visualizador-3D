package br.com.grupoge21.idesp.dto.dialog;

import br.com.grupoge21.idesp.core.dto.retorno.ContextDto;
import br.com.grupoge21.idesp.dto.BaseEntityDto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DialogDto extends BaseEntityDto {
    
    private String title;
    private String autor;
    private String email;
    private String description;
    private String geoJson;
    private Integer numLikes;
    private Integer numDislikes;
    private ContextDto context;

}
