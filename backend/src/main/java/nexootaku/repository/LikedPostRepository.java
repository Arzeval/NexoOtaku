package nexootaku.repository;

import nexootaku.model.LikedPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * Repository interface for managing {@link LikedPost} persistence.
 * <p>
 * This interface handles the "Like" functionality for posts, managing the
 * many-to-many relationship between users and the content they support.
 * It includes optimizations for batch-loading post details to improve API performance.
 * </p>
 */
@Repository
public interface LikedPostRepository extends JpaRepository<LikedPost, Long> {

    /**
     * Verifies if a specific user has liked a particular post.
     * <p>Used to determine the visual state of the "Like" button in the UI.</p>
     *
     * @param userId The unique identifier of the user.
     * @param postId The unique identifier of the post.
     * @return true if the like exists, false otherwise.
     */
    boolean existsByUserIdAndPostId(Long userId, Long postId);

    /**
     * Removes the like relationship (Un-like) for a specific user and post.
     * <p>Requires a transaction to ensure atomic removal from the join table.</p>
     *
     * @param userId The unique identifier of the user.
     * @param postId The unique identifier of the post.
     */
    @Transactional
    void deleteByUserIdAndPostId(Long userId, Long postId);

    /**
     * Calculates the total number of likes received by a post.
     *
     * @param postId The unique identifier of the post.
     * @return The total engagement count.
     */
    long countByPostId(Long postId);

    /**
     * Retrieves a paginated list of all posts liked by a specific user.
     * <p>
     * <b>Optimization:</b> Uses {@link EntityGraph} to eagerly fetch the associated
     * {@code post} and {@code post.author} in a single SQL JOIN. This prevents the
     * N+1 query problem, significantly improving response times for profile feeds.
     * </p>
     *
     * @param userId   The unique identifier of the user.
     * @param pageable Pagination and sorting metadata.
     * @return A {@link Page} of {@link LikedPost} entries with initialized post details.
     */
    @EntityGraph(attributePaths = {"post", "post.author"})
    Page<LikedPost> findByUserId(Long userId, Pageable pageable);
}