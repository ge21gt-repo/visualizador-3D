package br.com.grupoge21.idesp.dto.condephaat;

import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class ImagemPdfDto implements Serializable {

    private String imagem;
    private List<ImagemPdfDto> legendas = new ArrayList<>();
    private String texto;

}
