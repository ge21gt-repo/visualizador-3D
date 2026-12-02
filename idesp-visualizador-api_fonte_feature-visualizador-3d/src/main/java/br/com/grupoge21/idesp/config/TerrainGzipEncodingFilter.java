package br.com.grupoge21.idesp.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Tiles quantized-mesh (.terrain) podem chegar comprimidos em gzip ou não,
// dependendo de quem os gerou: o ctb-tile grava comprimido (arquivo começa
// com 1F 8B), já a pirâmide que o Renato entrega (Node_42) vem sem compressão.
//
// O ResourceHttpRequestHandler do Spring serve o arquivo como está e não sabe
// disso. Se o arquivo é gzip e ninguém avisa, o CesiumTerrainProvider recebe
// bytes comprimidos e falha ao interpretar. Se o arquivo NÃO é gzip e o header
// Content-Encoding: gzip vai mesmo assim, é pior: o navegador tenta
// descomprimir, dá net::ERR_CONTENT_DECODING_FAILED em todos os tiles e o
// relevo some sem nenhum erro visível no app — foi o que aconteceu quando a
// entrega do Renato foi copiada pra cá, porque esta versão antiga do filtro
// punha o header em todo .terrain.
//
// Por isso o header agora só é enviado quando o próprio arquivo começa com a
// assinatura do gzip. Funciona com qualquer uma das duas origens, sem precisar
// mexer aqui a cada entrega nova.
@Configuration
@RequiredArgsConstructor
public class TerrainGzipEncodingFilter extends OncePerRequestFilter {

    // Só caminhos de tile de verdade: /tiles/{terrain|terrain-mdt}/{z}/{x}/{y}.terrain,
    // com números e uma das duas pastas de relevo (MDS e MDT, seletor de 09/11).
    // Qualquer outra coisa segue sem header — e, como o arquivo só é aberto
    // quando o caminho bate aqui, não há como uma URL montada (com "..", por
    // exemplo) fazer o filtro ler algo fora da pasta de tiles.
    private static final Pattern CAMINHO_DE_TILE =
            Pattern.compile("^/tiles/(terrain|terrain-mdt)/(\\d+)/(\\d+)/(\\d+)\\.terrain$");

    private static final int GZIP_BYTE_1 = 0x1F;
    private static final int GZIP_BYTE_2 = 0x8B;

    private final TilesStorageProperties tilesStorageProperties;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String caminho = request.getRequestURI().substring(request.getContextPath().length());
        Matcher tile = CAMINHO_DE_TILE.matcher(caminho);
        if (tile.matches()
                && arquivoEstaEmGzip(tile.group(1), tile.group(2), tile.group(3), tile.group(4))) {
            response.setHeader("Content-Encoding", "gzip");
        }
        chain.doFilter(request, response);
    }

    private boolean arquivoEstaEmGzip(String pasta, String z, String x, String y) {
        Path arquivo = Paths.get(tilesStorageProperties.getStoragePath(), pasta, z, x, y + ".terrain");
        if (!Files.isRegularFile(arquivo)) {
            return false; // o resource handler responde 404
        }
        try (InputStream entrada = Files.newInputStream(arquivo)) {
            return entrada.read() == GZIP_BYTE_1 && entrada.read() == GZIP_BYTE_2;
        } catch (IOException e) {
            return false;
        }
    }

    @Bean
    public FilterRegistrationBean<TerrainGzipEncodingFilter> terrainGzipEncodingFilterRegistration() {
        FilterRegistrationBean<TerrainGzipEncodingFilter> registration = new FilterRegistrationBean<>(this);
        registration.addUrlPatterns("/tiles/terrain/*", "/tiles/terrain-mdt/*");
        return registration;
    }

}
