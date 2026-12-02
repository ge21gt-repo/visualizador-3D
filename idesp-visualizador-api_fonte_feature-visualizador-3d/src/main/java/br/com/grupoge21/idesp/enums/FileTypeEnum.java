package br.com.grupoge21.idesp.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;

import java.util.Arrays;
import java.util.List;

@Getter
@RequiredArgsConstructor
public enum FileTypeEnum {

    ZIP("zip", List.of("application/zip", "application/x-zip-compressed")),
    SHP("shp", List.of(MediaType.APPLICATION_OCTET_STREAM_VALUE)),
    KML("kml", Arrays.asList("application/vnd.google-earth.kml+xml", MediaType.APPLICATION_OCTET_STREAM_VALUE)),
    KMZ("kmz", Arrays.asList("application/vnd.google-earth.kmz", MediaType.APPLICATION_OCTET_STREAM_VALUE)),
    GEOJSON("geojson", Arrays.asList("application/json", "application/geo+json", MediaType.APPLICATION_OCTET_STREAM_VALUE)),
    LAZ("laz", List.of(MediaType.APPLICATION_OCTET_STREAM_VALUE));
    
    private final String fileExtension;
    private final List<String> mimeType;

}
