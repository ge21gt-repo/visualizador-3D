package br.com.grupoge21.idesp.core.exception;

import br.com.grupoge21.idesp.dto.ExceptionHandlerDto;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import javax.servlet.http.HttpServletRequest;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.util.Objects;

@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(MapViewerBadRequestException.class)
    public ResponseEntity<ExceptionHandlerDto> handleBadRequestException(MapViewerBadRequestException exception, HttpServletRequest request) {
        HttpStatus status = HttpStatus.BAD_REQUEST;
        ExceptionHandlerDto handler = new ExceptionHandlerDto(LocalDateTime.now(), exception.getClass().toString(),
                status.value(), Objects.nonNull(exception.getMessage()) ? exception.getMessage() : "A bad request occurred. Please check your input", request.getRequestURI());
        String stackTrace = getStackTrace(exception);

        log.error(stackTrace);

        return ResponseEntity.status(status).body(handler);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ExceptionHandlerDto> handleException(Exception exception, HttpServletRequest request) {
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ExceptionHandlerDto handler = new ExceptionHandlerDto(LocalDateTime.now(), exception.getClass().toString(),
                status.value(), exception.getMessage(), request.getRequestURI());
        String stackTrace = getStackTrace(exception);

        log.error(stackTrace);

        return ResponseEntity.status(status).body(handler);
    }

    private String getStackTrace(Exception exception) {
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        exception.printStackTrace(pw);
        return sw.toString();
    }

}
