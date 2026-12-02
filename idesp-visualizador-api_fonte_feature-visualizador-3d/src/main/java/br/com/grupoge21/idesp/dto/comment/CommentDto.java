package br.com.grupoge21.idesp.dto.comment;

import br.com.grupoge21.idesp.dto.BaseEntityDto;
import br.com.grupoge21.idesp.dto.dialog.DialogDto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommentDto extends BaseEntityDto {
    
    private String autor;
    private String email;
    private String description;
    private DialogDto dialog;

}
