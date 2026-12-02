package br.com.grupoge21.idesp.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.concurrent.TimeUnit;

@Configuration
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final TilesStorageProperties tilesStorageProperties;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:3000", "http://localhost:5173", "http://localhost:5183", "http://localhost:8099", "https://production.idesp.sp.gov.br", "https://homologa.idesp.sp.gov.br", "https://development.idesp.sp.gov.br")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    // Tiles de terreno/ortofoto/3D Tiles gerados pelo pipeline batch (fora deste
    // repo) — arquivos imutáveis uma vez gerados (path versionado v1/v2/...),
    // por isso o cache longo. Quem escreve nesse diretório é o pipeline, não a
    // aplicação.
    //
    // Cada entrada é uma subpasta de TILES_STORAGE_PATH exposta em
    // /tiles/<nome>/**. Para publicar um conjunto novo (outra cidade, ou as
    // edificações 3D que ainda vão vir), basta acrescentar o nome aqui e criar
    // a pasta correspondente — nenhuma outra mudança de backend é necessária.
    // SBC foi descartada do projeto em 10/09; os conjuntos "imagery" e "3dtiles"
    // saíram daqui e do disco. Em 14/09 saiu também "jundiai-3dtiles", um recorte
    // de relevo em 3D Tiles feito do MDS antigo, substituído pelo terreno do Renato.
    // Em 27/10 saiu "imagery-jundiai" (ortofoto em pirâmide PNG): a ortofoto agora
    // é um COG em tiles-data/cog, servido pelo TiTiler (docker-compose), não daqui.
    private static final String[] CONJUNTOS_DE_TILES = {
            "terrain",               // relevo quantized-mesh de Jundiaí, z0-z18 (entrega do Renato)
            "terrain-mdt",           // MDT de Jundiaí (IGC, via Christian) em quantized-mesh, para o seletor MDS/MDT
            "edificacoes-jundiai",   // edificações da Ana em GeoJSON lon/lat (nome do arquivo versionado)
            "nuvem-jundiai",         // nuvem de pontos LiDAR de Jundiaí em 3D Tiles (.pnts), 26/11 — ferramentas_nuvem/
    };

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String storagePath = tilesStorageProperties.getStoragePath();
        for (String conjunto : CONJUNTOS_DE_TILES) {
            registry.addResourceHandler("/tiles/" + conjunto + "/**")
                    .addResourceLocations("file:" + storagePath + "/" + conjunto + "/")
                    .setCacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic());
        }
    }

}