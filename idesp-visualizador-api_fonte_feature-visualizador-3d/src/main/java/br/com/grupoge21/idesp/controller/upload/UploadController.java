package br.com.grupoge21.idesp.controller.upload;

import br.com.grupoge21.idesp.dto.connection.GeoserverConnectionResponseDto;
import br.com.grupoge21.idesp.dto.layer.GeoserverLayerDto;
import br.com.grupoge21.idesp.mapper.conection.GeoserverConnectionResponseMapper;
import br.com.grupoge21.idesp.service.upload.UploadService;
import br.com.grupoge21.idesp.util.validation.ValidationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.SAXException;

import javax.xml.parsers.ParserConfigurationException;
import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/upload", produces = "application/json")
public class UploadController {

    private final UploadService service;
    private final GeoserverConnectionResponseMapper mapper;

    @PostMapping("layer")
    public ResponseEntity<GeoserverConnectionResponseDto> uploadLayer(@RequestParam("json") String json,
                                                                      @RequestParam("file") MultipartFile file) throws IOException,
            ParserConfigurationException, SAXException {
        GeoserverLayerDto dto = ValidationUtil.deserializeAndValidate(json, GeoserverLayerDto.class);

        var geoserver = service.uploadLayer(dto, file);

        return ResponseEntity.ok(
                mapper.toDto(geoserver)
        );
    }
}
