package nexootaku.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Global exception handler that intercepts exceptions across the entire
 * application
 * and returns a standardized JSON error response.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Handles {@link ResponseStatusException} instances.
     * <p>
     * This method catches exceptions that specifically define an HTTP status code,
     * such as 404 (Not Found), 403 (Forbidden), or 401 (Unauthorized).
     * </p>
     *
     * @param ex the intercepted ResponseStatusException.
     * @return a {@link ResponseEntity} containing the status code and error reason.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<?> handleResponseStatusException(ResponseStatusException ex) {
        return ResponseEntity
                .status(ex.getStatusCode())
                .body(Map.of("error", ex.getReason()));
    }

    /**
     * Handles {@link RuntimeException} instances.
     * <p>
     * This method catches runtime exceptions thrown within the services and
     * maps them to a 400 Bad Request status by default.
     * </p>
     *
     * @param ex the intercepted RuntimeException.
     * @return a {@link ResponseEntity} with a 400 Bad Request status and the
     *         exception message.
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<?> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage()));
    }

    /**
     * Handles any other uncontrolled or unexpected exceptions.
     * <p>
     * This includes NullPointerExceptions, database connectivity issues, or other
     * internal failures. It returns a 500 Internal Server Error status.
     * </p>
     *
     * @param ex the intercepted Exception.
     * @return a {@link ResponseEntity} with a 500 status and a generic error
     *         message.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGlobalException(Exception ex) {
        ex.printStackTrace(); // Printed to console for server-side debugging
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "An unexpected error occurred on the server."));
    }
}