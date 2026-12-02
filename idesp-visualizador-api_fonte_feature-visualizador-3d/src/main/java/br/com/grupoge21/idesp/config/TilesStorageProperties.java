package br.com.grupoge21.idesp.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.validation.annotation.Validated;

// Diretório onde o pipeline de terreno/ortofoto (fora deste repo, ver
// tools/terrain-pipeline) grava os tiles já gerados. O backend só lê —
// quem escreve é o pipeline batch, rodado separadamente.
@Data
@Validated
@Configuration
@ConfigurationProperties(prefix = "tiles")
public class TilesStorageProperties {

    private String storagePath;

}
