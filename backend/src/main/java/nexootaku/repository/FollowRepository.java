package nexootaku.repository;

import nexootaku.model.Follow;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Repository interface for managing {@link Follow} relationships.
 * <p>
 * This interface provides the data access layer for the social networking features,
 * allowing users to subscribe to each other's updates and providing metrics for
 * social influence (follower/following counts).
 * </p>
 */
public interface FollowRepository extends JpaRepository<Follow, Long> {

    /**
     * Verifies if a specific follow relationship already exists between two users.
     * <p>
     * Primarily used by the UI to determine whether to show a "Follow" or "Unfollow" button.
     * </p>
     *
     * @param followerId The ID of the user who would be following.
     * @param followedId The ID of the user being followed.
     * @return true if the relationship exists, false otherwise.
     */
    boolean existsByFollowerIdAndFollowedId(Long followerId, Long followedId);

    /**
     * Removes the follow relationship between two specific users.
     * <p>
     * Corresponds to the "Unfollow" action in the application.
     * </p>
     *
     * @param followerId The ID of the user performing the unfollow.
     * @param followedId The ID of the user being unfollowed.
     */
    void deleteByFollowerIdAndFollowedId(Long followerId, Long followedId);

    /**
     * Counts how many users are following a specific user.
     * <p>
     * Used to display the "Followers" count on a user's profile.
     * </p>
     *
     * @param followedId The ID of the user whose followers are being counted.
     * @return The total number of followers.
     */
    long countByFollowedId(Long followedId);

    /**
     * Counts how many users a specific user is following.
     * <p>
     * Used to display the "Following" count on a user's profile.
     * </p>
     *
     * @param followerId The ID of the user performing the follows.
     * @return The total number of users followed.
     */
    long countByFollowerId(Long followerId);

    /**
     * Retrieves the list of followers for a specific user.
     * <p>
     * Useful for displaying the "Followers" list in a modal or dedicated page.
     * </p>
     *
     * @param followedId The ID of the user receiving the follows.
     * @return A list of {@link Follow} entities representing the followers.
     */
    List<Follow> findByFollowedId(Long followedId);

    /**
     * Retrieves the list of users that a specific user is following.
     * <p>
     * Useful for displaying the "Following" list in a modal or dedicated page.
     * </p>
     *
     * @param followerId The ID of the user who initiated the follows.
     * @return A list of {@link Follow} entities representing the followed users.
     */
    List<Follow> findByFollowerId(Long followerId);
}