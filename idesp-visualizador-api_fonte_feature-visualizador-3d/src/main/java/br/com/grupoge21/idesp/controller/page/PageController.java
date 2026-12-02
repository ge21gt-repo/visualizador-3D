package br.com.grupoge21.idesp.controller.page;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.dto.layer.GeoserverLayerDto;
import br.com.grupoge21.idesp.dto.pagelink.PageDto;
import br.com.grupoge21.idesp.service.page.PageService;
import br.com.grupoge21.idesp.service.upload.UploadService;
import br.com.grupoge21.idesp.util.validation.ValidationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.xml.sax.SAXException;

import javax.validation.Valid;
import javax.xml.parsers.ParserConfigurationException;
import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/page", produces = "application/json")
public class PageController {

    private final PageService service;

    @PostMapping
    public ResponseEntity<?> createOrUpdate(@RequestBody @Valid PageDto dto) {
        try {
            service.saveByPage(dto);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping("{slug}")
    public ResponseEntity<?> read(@PathVariable String slug) {
        try {
            var page = service.findBySlug(slug);
            return ResponseEntity.ok(page);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> readAll() {
        try {
            var page = service.findAll();
            return ResponseEntity.ok(page);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

    @DeleteMapping("{slug}")
    public ResponseEntity<?> delete(@PathVariable String slug) {
        try {
            service.deleteBySlug(slug);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }
}
