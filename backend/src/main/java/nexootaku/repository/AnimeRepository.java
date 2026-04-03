package nexootaku.repository;

import nexootaku.model.UserAnime;
import nexootaku.model.AnimeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for managing {@link UserAnime} persistence.
 * <p>
 * This interface provides data access methods for managing the relationship
 * between users and their tracked anime series. It includes specialized
 * methods for retrieving user libraries, monitoring release schedules,
 * and generating profile-level statistics.
 * </p>
 */
@Repository
public interface AnimeRepository extends JpaRepository<UserAnime, Long> {

    /**
     * Retrieves all anime tracking records associated with a specific user.
     * <p>
     * Used primarily to load a user's entire personal library or list.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @return A list of {@link UserAnime} records belonging to the user.
     */
    List<UserAnime> findByUserId(Long userId);

    /**
     * Finds a specific tracking record for a user and a particular anime.
     * <p>
     * This is useful for checking if a user is already tracking a specific
     * series before performing an add or update operation.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @param malId  The MyAnimeList identifier of the anime series.
     * @return An {@link Optional} containing the tracking record if it exists.
     */
    Optional<UserAnime> findByUserIdAndMalId(Long userId, Integer malId);

    /**
     * Retrieves anime records scheduled for release before a specific timestamp.
     * <p>
     * This method is essential for background synchronization tasks and
     * automated notifications when new episodes are aired.
     * </p>
     *
     * @param now The reference timestamp to compare against.
     * @return A list of {@link UserAnime} records that are due for a status
     * or schedule update.
     */
    List<UserAnime> findAllByNextEpisodeAtBefore(LocalDateTime now);

    /**
     * Counts the number of anime series a user has assigned to a specific status.
     * <p>
     * This method is used to populate profile statistics, such as the total
     * number of "Completed" or "Watching" series for the user dashboard.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @param status The {@link AnimeStatus} to filter by (e.g., COMPLETED).
     * @return The total count of series matching the user and status criteria.
     */
    long countByUserIdAndStatus(Long userId, AnimeStatus status);
}