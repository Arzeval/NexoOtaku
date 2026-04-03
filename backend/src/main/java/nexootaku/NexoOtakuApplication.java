package nexootaku;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main entry point for the NexoOtaku platform.
 * <p>
 * This class initializes the Spring Boot application context, auto-configures
 * the data sources, security filters, and web services. It also enables
 * the scheduling engine to support background tasks such as automated
 * content cleanup or notification processing.
 * </p>
 */
@SpringBootApplication
@EnableScheduling
public class NexoOtakuApplication {

    /**
     * Bootstraps the application.
     *
     * @param args Command line arguments passed during startup.
     */
    public static void main(String[] args) {
        SpringApplication.run(NexoOtakuApplication.class, args);
    }
}