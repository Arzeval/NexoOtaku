package nexootaku.config;

import nexootaku.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpMethod;
import java.util.Arrays;

/**
 * Main security configuration for the application.
 * <p>
 * This class configures JWT-based authentication, password encoding,
 * CORS policy, and the security filter chain that defines access rules
 * for all API endpoints.
 * </p>
 */
@Configuration
public class SecurityConfig {

    /**
     * Custom filter for JWT token validation.
     */
    @Autowired
    private JwtAuthenticationFilter jwtAuthFilter;

    /**
     * Configures the password encoder using BCrypt hashing.
     *
     * @return a {@link BCryptPasswordEncoder} instance.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Configures Cross-Origin Resource Sharing (CORS) settings.
     * <p>
     * Permits specific HTTP methods and headers from any origin pattern
     * while allowing credentials.
     * </p>
     *
     * @return a {@link CorsConfigurationSource} with global path mapping.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept", "X-Requested-With"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /**
     * Configures the security filter chain for the HTTP request lifecycle.
     * <p>
     * Specifically, it:
     * <ul>
     * <li>Disables CSRF (stateless API).</li>
     * <li>Sets the session policy to STATELESS.</li>
     * <li>Defines public and authenticated endpoints for users, posts, and
     * profiles.</li>
     * <li>Integrates the JWT authentication filter before the standard
     * username/password filter.</li>
     * </ul>
     * </p>
     *
     * @param http the {@link HttpSecurity} object to configure.
     * @return the built {@link SecurityFilterChain}.
     * @throws Exception if an error occurs during configuration.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/users/register", "/api/users/login", "/api/users/verify").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/users/follow").authenticated() // <--- NUEVO
                        .requestMatchers(HttpMethod.POST, "/api/posts/like").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/posts/comments").authenticated() // <--- NUEVO
                        .requestMatchers(HttpMethod.GET, "/api/posts/liked").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/users/{userId:[0-9]+}").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/profile/events/{userId:[0-9]+}").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/profile/communities/{userId:[0-9]+}").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/profile/posts/{userId:[0-9]+}").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/anime/**", "/api/posts/**", "/api/communities/**", "/api/events/**").permitAll()
                        .requestMatchers("/api/profile/events").authenticated()
                        .requestMatchers("/api/profile/communities").authenticated()
                        .requestMatchers("/api/profile/posts").authenticated()
                        .requestMatchers("/api/users/me/**").authenticated()
                        .requestMatchers("/api/users/me").authenticated()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}