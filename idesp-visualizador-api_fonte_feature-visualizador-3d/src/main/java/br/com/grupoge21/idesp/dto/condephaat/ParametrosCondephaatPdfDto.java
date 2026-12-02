package br.com.grupoge21.idesp.dto.condephaat;

import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class ParametrosCondephaatPdfDto {

    private String endereco;
    private String longitude;
    private String latitude;
    private String municipio;
    private String coordenadas;
    private List<Double> Bbox;
    private List<ImagemPdfDto> imagens;

}
