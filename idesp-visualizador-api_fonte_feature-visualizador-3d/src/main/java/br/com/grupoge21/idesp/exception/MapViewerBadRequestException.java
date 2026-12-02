package br.com.grupoge21.idesp.exception;

import lombok.NoArgsConstructor;

@NoArgsConstructor
public class MapViewerBadRequestException extends RuntimeException {

    public MapViewerBadRequestException(String message) {
        super(message);
    }

}
