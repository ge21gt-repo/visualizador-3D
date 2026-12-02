package br.com.grupoge21.idesp.controller.admin;

import br.com.grupoge21.idesp.service.table.TableService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(value = "api/admin", produces = "application/json")
public class AdminController {

    private final TableService tableService;

    @PostMapping("fill-system-tables")
    public ResponseEntity<String> fillSystemTables() {
        tableService.fillSystemTablesUserData();
        return ResponseEntity.ok("Dados de usuário das tabelas do sistema atualizados.");
    }

}
