package br.com.grupoge21.idesp.dto.pagelink;

import br.com.grupoge21.idesp.dto.BaseEntityDto;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.util.List;

@Getter
@Setter
public class PageLinkDto extends BaseEntityDto {
    private String title;
    private String description;
    private String url;

    private List<String> roles;
}
