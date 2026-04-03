package nexootaku.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

/**
 * Security filter that intercepts every HTTP request to validate JWT tokens.
 * <p>
 * This component extends {@link OncePerRequestFilter} to ensure a single execution
 * per request dispatch. It is responsible for parsing the {@code Authorization} header,
 * verifying the authenticity of the Bearer token via {@link JwtService}, and
 * establishing the security context for authorized users.
 * </p>
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    /**
     * Internal filter logic that processes the JWT from the request header.
     * <p>
     * The process follows these stages:
     * <ol>
     * <li>Header inspection for Bearer prefix.</li>
     * <li>Token extraction and validation.</li>
     * <li>Principal identification (User ID).</li>
     * <li>SecurityContext updates to allow downstream access to protected resources.</li>
     * </ol>
     * </p>
     *
     * @param request     The incoming {@link HttpServletRequest}.
     * @param response    The outgoing {@link HttpServletResponse}.
     * @param filterChain The {@link FilterChain} providing access to the next filter.
     * @throws ServletException if a servlet-specific error occurs.
     * @throws IOException      if an I/O error occurs during processing.
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final Long userId;

        // 1. Skip filtering if the header is missing or does not start with "Bearer "
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 2. Extract the token (removing "Bearer " prefix)
        jwt = authHeader.substring(7);

        // 3. Validate the token and extract claims
        if (jwtService.isTokenValid(jwt)) {
            userId = jwtService.getUserIdFromToken(jwt);

            // 4. Authenticate the user if they are not already authenticated in this context
            if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {

                /**
                 * Create authentication token using userId as the Principal.
                 * Currently uses an empty list for authorities; roles should be
                 * extracted from JWT claims in future iterations.
                 */
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userId,
                        null,
                        new ArrayList<>()
                );

                // Link request details (IP, Session ID) to the token for auditing
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // Finalize authentication by updating the SecurityContext for this thread
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        // 5. Hand over to the next filter in the chain (e.g., API Controllers or further security checks)
        filterChain.doFilter(request, response);
    }
}