package br.com.grupoge21.idesp.exception;

public class MapViewerException extends RuntimeException {

    public MapViewerException(String message) {
        super(message);
    }

    public MapViewerException(String message, Throwable cause) {
        super(message, cause);
    }

    public MapViewerException(Throwable cause) {
        super(cause);
    }

}
