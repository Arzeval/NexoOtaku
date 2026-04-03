package nexootaku.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

/**
 * Service responsible for the generation, parsing, and validation of JSON Web
 * Tokens (JWT).
 * <p>
 * This class handles the cryptographic operations required to maintain a
 * stateless
 * authentication system. It uses the HS256 (HMAC with SHA-256) algorithm to
 * sign
 * tokens, ensuring that the claims (like the user ID) remain tamper-proof while
 * transiting through the client.
 * </p>
 */
@Service
public class JwtService {

    /**
     * Token validity period set to 30 days.
     * Calculation: 30 days * 24 hours * 60 minutes * 60 seconds * 1000
     * milliseconds.
     */
    private static final long EXPIRATION_TIME = 2592000000L;

    /**
     * Secret key loaded from the external application configuration.
     * <p>
     * <b>Security Note:</b> This key must be kept confidential and should be
     * at least 256 bits (32 characters) long to meet the requirements of the
     * HS256 algorithm.
     * </p>
     */
    @Value("${jwt.secret}")
    private String secretKey;

    /**
     * Converts the raw secret key string into a {@link Key} object suitable
     * for HMAC-SHA signing operations.
     *
     * @return a cryptographic {@link Key}.
     */
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secretKey.getBytes());
    }

    /**
     * Generates a new signed JWT for a specific user.
     * <p>
     * The user's unique ID is stored in the 'Subject' (sub) claim, which serves
     * as the primary identifier for subsequent requests.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @return A compact, URL-safe JWT string.
     */
    public String generateToken(Long userId) {
        return Jwts.builder()
                .setSubject(String.valueOf(userId))
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Extracts the user ID from the token's subject claim.
     * <p>
     * This method parses the JWS (JSON Web Signature), validates the signature
     * against the secret key, and retrieves the body.
     * </p>
     *
     * @param token The JWT string provided by the client.
     * @return The user ID as a {@link Long}.
     * @throws io.jsonwebtoken.JwtException if the token is invalid or tampered
     *                                      with.
     */
    public Long getUserIdFromToken(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
        return Long.parseLong(claims.getSubject());
    }

    /**
     * Validates the token's authenticity and expiration status.
     * <p>
     * This is a "silent" validation check; it returns {@code false} for any
     * cryptographic failure, expiration, or malformed structure instead of
     * throwing an exception to the caller.
     * </p>
     * 
     * @param token The JWT string to validate.
     * @return {@code true} if the token is valid and active; {@code false}
     *         otherwise.
     */
    public boolean isTokenValid(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            // Internal logging could be added here to distinguish between expired vs
            // tampered tokens
            return false;
        }
    }
}