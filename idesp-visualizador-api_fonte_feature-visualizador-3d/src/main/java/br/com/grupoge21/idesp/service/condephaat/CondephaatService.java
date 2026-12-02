package br.com.grupoge21.idesp.service.condephaat;

import br.com.grupoge21.idesp.constant.condephaat.CondephaatConstant;
import br.com.grupoge21.idesp.dto.condephaat.ImagemPdfDto;
import br.com.grupoge21.idesp.dto.condephaat.ParametrosCondephaatPdfDto;
import br.com.grupoge21.idesp.dto.condephaat.WmsResponseDto;
import br.com.grupoge21.idesp.util.GeoUtil;
import br.com.grupoge21.idesp.util.ImgUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.util.JRLoader;
import org.apache.tomcat.util.codec.binary.Base64;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.util.ResourceUtils;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.*;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class CondephaatService {
    public String gerarRelatorio(ParametrosCondephaatPdfDto parametrosCondephaatPdfDto) throws Exception {
        log.info("CONDEPHAAT INICIO RELATORIO");
        Map<String, Object> parameters = new HashMap<>();
        String nomeArquivo = "reportCondephaat";
        List<ImagemPdfDto> listImagem = new ArrayList<ImagemPdfDto>();

        String[] longlat = parametrosCondephaatPdfDto.getCoordenadas().split(",");
        if (Objects.isNull(parametrosCondephaatPdfDto.getBbox())) {
            double lon = Double.parseDouble(longlat[0].trim());
            double lat = Double.parseDouble(longlat[1].trim());
            parametrosCondephaatPdfDto.setBbox(gerarBBox(lon, lat, 0.001));
        }

        List<Double> bbox = GeoUtil.adjustarBboxAspectRatio(parametrosCondephaatPdfDto.getBbox(), 2.58);
        String bBoxFormatado = formatarBbox(bbox, 2.5);

        log.info("buscando camada idesp_raster:ORTOFOTOS_SP_2023_2024");
        byte[] imgCamadaBase = buscarImagemBase("idesp_raster:ORTOFOTOS_SP_2023_2024", bBoxFormatado);

        log.info("buscando camada do Google");
        //byte[] imgCamadaBaseGoogle = buscarImagemBaseGoogle(longlat[1]+","+longlat[0]);
        byte[] imgCamadaBaseGoogle = null;

        log.info("buscando camada idesp_acervo:bem_tomb_a_2025_01_v0");
        byte[] imgCamadaBemTombado = buscarImagem("idesp_acervo:bem_tomb_a_2025_01_v0", bBoxFormatado);
        adicionarImagem(imgCamadaBase,
                imgCamadaBaseGoogle,
                imgCamadaBemTombado,
                "idesp_acervo:bem_tomb_a_2025_01_v0",
                "Bens Tombados",
                parametrosCondephaatPdfDto,
                bBoxFormatado,
                listImagem);

        log.info("buscando camada idesp_acervo:bem_estudo_tomb_a_2025_01_v0");
        byte[] imgCamadaEstudo = buscarImagem("idesp_acervo:bem_estudo_tomb_a_2025_01_v0", bBoxFormatado);
        adicionarImagem(imgCamadaBase,
                imgCamadaBaseGoogle,
                imgCamadaEstudo,
                "idesp_acervo:bem_estudo_tomb_a_2025_01_v0",
                "Bens em Estudo de Tombamento",
                parametrosCondephaatPdfDto,
                bBoxFormatado,
                listImagem);

        log.info("buscando camada area_envoltoria_2025_01_v0");
        byte[] imgCamadaArea = buscarImagem("area_envoltoria_2025_01_v0", bBoxFormatado);
        adicionarImagem(imgCamadaBase,
                imgCamadaBaseGoogle,
                imgCamadaArea,
                "area_envoltoria_2025_01_v0",
                "Áreas Envoltórias de Bem Tombado",
                parametrosCondephaatPdfDto,
                bBoxFormatado,
                listImagem);

        parametrosCondephaatPdfDto.setImagens(listImagem);

        log.info("buscando municipio na camada idesp:dradt_mvw_lml_municipio_a_2021");
        WmsResponseDto wmsResponseDto = buscarMunicipio(bBoxFormatado);
        parametrosCondephaatPdfDto.setMunicipio("");
        if (Objects.nonNull(wmsResponseDto) &&
                Objects.nonNull(wmsResponseDto.getFeatures()) &&
                !wmsResponseDto.getFeatures().isEmpty()) {
            parametrosCondephaatPdfDto.setMunicipio(wmsResponseDto.getFeatures().get(0).getProperties().getNome());
        }

        log.info("gerando pdf...");
        return gerarPdfBase64(Collections.singletonList(parametrosCondephaatPdfDto), parameters,
                "condephaat", nomeArquivo);
    }

    public String gerarPdfBase64(List<?> relatorio, Map<String, Object> parametros, String diretorioArquivo,
                                 String nomeArquivoGerado) throws JRException, IOException {

        if (Objects.isNull(parametros)) {
            parametros = new HashMap<>();
        }

        JRBeanCollectionDataSource ds = new JRBeanCollectionDataSource(relatorio);

        String jasperPath = "pdf/" + diretorioArquivo + "/" + nomeArquivoGerado + ".jasper";
        ClassPathResource resource = new ClassPathResource(jasperPath);

        try (InputStream jasperStream = resource.getInputStream()) {

            JasperReport jasperReport = (JasperReport) JRLoader.loadObject(jasperStream);

            parametros.put("SUBREPORT_DIR", "classpath:pdf/" + diretorioArquivo + "/");
            parametros.put("IMAGEM_DIR", "classpath:imagens/");

            JasperPrint jprint = JasperFillManager.fillReport(jasperReport, parametros, ds);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            JasperExportManager.exportReportToPdfStream(jprint, outputStream);

            return Base64.encodeBase64String(outputStream.toByteArray());

        } catch (IOException e) {
            log.error("Erro ao carregar o arquivo Jasper do classpath: " + jasperPath, e);
            throw e;
        }
    }

    public byte[] buscarImagemBase(String camada, String bbox) {
        String wmsUrl = "https://www.idesp.sp.gov.br/geoimage/idesp_raster/wms" +
                "?service=WMS&version=1.1.0&request=GetMap" +
                "&layers=" + camada +
                "&bbox=" + bbox +
                "&width=1280&height=540" +
                "&srs=EPSG:4674" +
                "&styles=" +
                "&format=image/png&transparent=true";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setAccept(MediaType.parseMediaTypes("image/png"));
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        ResponseEntity<byte[]> response = restTemplate.exchange(
                wmsUrl,
                HttpMethod.GET,
                entity,
                byte[].class
        );

        return response.getBody();
    }

    public byte[] buscarImagemBaseGoogle(String latlong) {
        try {
            String wmsUrl = "https://maps.googleapis.com/maps/api/staticmap?" +
                    "center=" + latlong +
                    "&zoom=17&size=640x270&maptype=satellite&scale=2" +
                    "&key=" + CondephaatConstant.GOOGLE_API_KEY;

            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setAccept(MediaType.parseMediaTypes("image/png"));
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<byte[]> response = restTemplate.exchange(
                    wmsUrl,
                    HttpMethod.GET,
                    entity,
                    byte[].class
            );

            return response.getBody();
        } catch (Exception e) {
            System.err.println("Erro ao buscar imagem do Google Maps: " + e.getMessage());
            return null;
        }
    }

    public byte[] buscarImagem(String camada, String bbox) {
        String wmsUrl = "https://www.idesp.sp.gov.br/geoserver/idesp_acervo/wms" +
                "?service=WMS&version=1.1.0&request=GetMap" +
                "&layers=" + camada +
                "&bbox=" + bbox +
                "&width=1280&height=540" +
                "&srs=EPSG:4674" +
                "&styles=" +
                "&format=image/png&transparent=true";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setAccept(MediaType.parseMediaTypes("image/png"));
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        ResponseEntity<byte[]> response = restTemplate.exchange(
                wmsUrl,
                HttpMethod.GET,
                entity,
                byte[].class
        );

        return response.getBody();
    }

    public byte[] buscarImagemLegenda(String camada, String bBoxFormatado) {
        String wmsUrl = "https://www.idesp.sp.gov.br/geoserver/idesp_acervo/wms" +
                "?service=WMS&version=1.1.0&request=GetLegendGraphic" +
                "&layer=" + camada +
                "&format=image/png"+
                "&bbox=" + bBoxFormatado +
                "&height=15&width=15"+
                "&legend_options=countMatched:false;fontAntiAliasing:true;hideEmptyRules:true;forceLabels:on;fontSize:10;fontName:Verdana;fontColor:0x000033;";

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setAccept(MediaType.parseMediaTypes("image/png"));
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        ResponseEntity<byte[]> response = restTemplate.exchange(
                wmsUrl,
                HttpMethod.GET,
                entity,
                byte[].class
        );

        return response.getBody();
    }

    private String juntarImagens(byte[]... img) throws IOException {
        return ImgUtil.mergeImages(img);
    }

    private void adicionarImagem(byte[] imgCamadaBase, byte[] imgCamadaBaseGoogle, byte[] imgCamada, String camada, String texto, ParametrosCondephaatPdfDto parametrosCondephaatPdfDto, String bBoxFormatado, List<ImagemPdfDto> listImagem) throws Exception {
        imgCamada = adicionarPin(imgCamada, bBoxFormatado, parametrosCondephaatPdfDto.getCoordenadas());
        ImagemPdfDto imgPdf = new ImagemPdfDto();

        List<ImagemPdfDto> legends = new ArrayList<>();
        ImagemPdfDto legenda = new ImagemPdfDto();
        legenda.setImagem(juntarImagens(buscarImagemLegenda(camada, bBoxFormatado)));
        legends.add(legenda);

        imgPdf.setLegendas(legends);

        imgPdf.setImagem(juntarImagens(imgCamadaBaseGoogle, imgCamadaBase, imgCamada));
        imgPdf.setTexto(texto);
        listImagem.add(imgPdf);
    }
    private byte[] adicionarPin(byte[] imagemCamada, String bbox, String coordenadas) throws Exception {
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(imagemCamada));
        if (Objects.nonNull(image)) {
            String[] coords = bbox.split(",");
            double minLon = Double.parseDouble(coords[0].trim());
            double minLat = Double.parseDouble(coords[1].trim());
            double maxLon = Double.parseDouble(coords[2].trim());
            double maxLat = Double.parseDouble(coords[3].trim());

            int width = image.getWidth();
            int height = image.getHeight();

            String[] longLat = coordenadas.split(",");
            double markerLon = Double.parseDouble(longLat[0].trim());
            double markerLat = Double.parseDouble(longLat[1].trim());

            int x = (int) ((markerLon - minLon) / (maxLon - minLon) * width);
            int y = (int) ((maxLat - markerLat) / (maxLat - minLat) * height);

            BufferedImage markerIcon = ImageIO.read(Objects.requireNonNull(getClass().getResourceAsStream("/imagens/pin_vermelho.png"))); // Ou caminho no disco
            Graphics2D g2d = image.createGraphics();

            int markerWidth = markerIcon.getWidth();
            int markerHeight = markerIcon.getHeight();
            int drawX = x - markerWidth / 2;
            int drawY = y - markerHeight;

            g2d.drawImage(markerIcon, drawX, drawY, null);
            g2d.dispose();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);

            return baos.toByteArray();
        } else {
            return null;
        }
    }

    private String formatarBbox(List<Double> listaBbox, double fatorZoom) {
        List<Double> listaComZoom = ImgUtil.diminuirZoomBbox(listaBbox, fatorZoom);
        return String.join(",", listaComZoom.stream().map(Object::toString).toArray(String[]::new));
    }

    private WmsResponseDto buscarMunicipio(String bbox) {
        String wmsUrl = "https://www.idesp.sp.gov.br/geoserver/idesp/wms?SERVICE=WMS"+
                "&request=GetFeatureInfo&REQUEST=GetFeatureInfo"+
                "&width=11&height=11&x=5&y=5&i=5&j=5&SRS=EPSG:4326"+
                "&FEATURE_COUNT=50&QUERY_LAYERS=idesp:dradt_mvw_lml_municipio_a_2021"+
                "&LAYERS=idesp:dradt_mvw_lml_municipio_a_2021"+
                "&INFO_FORMAT=application/json"+
                "&bbox="+bbox;
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate.getForObject(wmsUrl, WmsResponseDto.class);
    }

    private List<Double> gerarBBox(double longitude, double latitude, double delta) {
        List<Double> bbox = new ArrayList<>();
        double minX = longitude - delta;
        double minY = latitude - delta;
        double maxX = longitude + delta;
        double maxY = latitude + delta;
        bbox.add(minX);
        bbox.add(minY);
        bbox.add(maxX);
        bbox.add(maxY);
        return bbox;
    }
}
