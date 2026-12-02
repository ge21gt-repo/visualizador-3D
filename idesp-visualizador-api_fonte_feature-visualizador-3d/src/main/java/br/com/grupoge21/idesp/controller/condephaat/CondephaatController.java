package br.com.grupoge21.idesp.controller.condephaat;

import br.com.grupoge21.idesp.core.dto.retorno.ErrorDto;
import br.com.grupoge21.idesp.dto.condephaat.ParametrosCondephaatPdfDto;
import br.com.grupoge21.idesp.dto.dialog.DialogDto;
import br.com.grupoge21.idesp.service.condephaat.CondephaatService;
import br.com.grupoge21.idesp.service.dialog.DialogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/condephaat", produces = "application/json")
public class CondephaatController {

    private final CondephaatService condephaatService;

    @PostMapping(path = "gerar-relatorio")
    public ResponseEntity<?> gerarRelatorio(@RequestBody ParametrosCondephaatPdfDto body){
        try {
            String pdfBase64 = condephaatService.gerarRelatorio(body);
            return ResponseEntity.ok(pdfBase64);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
        }
    }

}
