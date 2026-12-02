package br.com.grupoge21.idesp.dto.pagelink;

import br.com.grupoge21.idesp.dto.BaseEntityDto;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.util.List;

@Getter
@Setter
public class PageDto extends BaseEntityDto {
    @NotNull(message = "slug cannot be null")
    @NotBlank(message = "slug cannot be empty")
    private String slug;

    private String title;
    private String description;
    private List<String> roles;

    private List<PageLinkDto> links;
}
