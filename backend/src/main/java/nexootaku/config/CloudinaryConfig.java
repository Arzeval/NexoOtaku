package nexootaku.config;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class for Cloudinary integration.
 * <p>
 * This class initializes the Cloudinary bean using credentials provided
 * in the application properties. It allows the application to interact
 * with Cloudinary services for image and video management.
 * </p>
 */
@Configuration
public class CloudinaryConfig {

    /**
     * The cloud name associated with the Cloudinary account.
     */
    @Value("${cloudinary.cloud_name}")
    private String cloudName;

    /**
     * The API key used for authenticating with Cloudinary.
     */
    @Value("${cloudinary.api_key}")
    private String apiKey;

    /**
     * The API secret used for signing requests to Cloudinary.
     */
    @Value("${cloudinary.api_secret}")
    private String apiSecret;

    /**
     * Configures and creates a Cloudinary bean.
     * <p>
     * The bean is initialized with a map containing the cloud name,
     * API key, and API secret retrieved from the environment properties.
     * </p>
     * 
     * @return a configured {@link Cloudinary} instance.
     */
    @Bean
    public Cloudinary cloudinary() {
        return new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret
        ));
    }
}