package nexootaku.repository;

import nexootaku.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for managing {@link User} persistence.
 * <p>
 * This interface serves as the primary data access point for user management,
 * handling critical operations for the authentication provider, registration
 * workflows, and security authorization layers.
 * </p>
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Retrieves a user by their unique email address.
     * <p>
     * This method is a core component of the authentication process, allowing
     * the security provider to load user credentials during the login attempt.
     * </p>
     *
     * @param email The registered email address of the user.
     * @return An {@link Optional} containing the found {@link User}, or empty if not found.
     */
    Optional<User> findByEmail(String email);

    /**
     * Retrieves a user by their unique normalised username.
     * <p>
     * Normalisation (e.g., converting to lowercase) is used to ensure that
     * lookups are case-insensitive. This prevents "shadow" accounts with
     * different casing and facilitates clean URL slug generation for profiles.
     * </p>
     *
     * @param normalisedUsername The lowercase or canonical version of the username.
     * @return An {@link Optional} containing the found {@link User}, or empty if not found.
     */
    Optional<User> findByNormalisedUsername(String normalisedUsername);
}