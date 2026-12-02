package br.com.grupoge21.idesp.controller.upload;

import br.com.grupoge21.idesp.core.dto.retorno.ThreeDLayerDto;
import br.com.grupoge21.idesp.dto.upload.ThreeDLayerUploadDto;
import br.com.grupoge21.idesp.service.upload.ThreeDUploadService;
import br.com.grupoge21.idesp.util.validation.ValidationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.SAXException;

import javax.xml.parsers.ParserConfigurationException;
import java.io.IOException;
import java.util.UUID;

// Mapeado dentro de "api/upload/**" de propósito — esse prefixo já é público
// (permitAll) em WebSecurityComponent, mesma regra que já vale hoje pro
// "Upload Vetor" (UploadController).
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/upload/layer3d", produces = MediaType.APPLICATION_JSON_VALUE)
public class ThreeDUploadController {

    private final ThreeDUploadService service;

    @PostMapping
    public ResponseEntity<ThreeDLayerDto> upload(
            @RequestParam("json") String json,
            @RequestParam("file") MultipartFile file) throws IOException, ParserConfigurationException, SAXException {
        ThreeDLayerUploadDto dto = ValidationUtil.deserializeAndValidate(json, ThreeDLayerUploadDto.class);
        return ResponseEntity.ok(service.upload(dto, file));
    }

    @GetMapping("{id}")
    public ResponseEntity<String> getGeoJson(@PathVariable UUID id) {
        return ResponseEntity.ok(service.getGeoJson(id));
    }

}
