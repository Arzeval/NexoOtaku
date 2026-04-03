package nexootaku.repository;

import nexootaku.model.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import org.springframework.data.domain.Pageable;

/**
 * Repository interface for managing {@link Comment} persistence.
 * <p>
 * This interface handles data access for user interactions within the comment
 * sections
 * of various posts, supporting paginated retrieval and social interaction
 * metrics.
 * </p>
 */
public interface CommentRepository extends JpaRepository<Comment, Long> {

    /**
     * Retrieves a paginated list of comments associated with a specific post.
     * <p>
     * Results are ordered by the creation timestamp in descending order (newest
     * first).
     * This is the standard view for social media comment feeds.
     * </p>
     *
     * @param postId   The unique identifier of the target post.
     * @param pageable Pagination and sorting information.
     * @return A {@link Page} of comments belonging to the specified post.
     */
    Page<Comment> findByPostIdOrderByCreatedAtDesc(Long postId, Pageable pageable);

    /**
     * Counts the total number of comments associated with a specific post.
     * <p>
     * This count is typically displayed on the post feed to show engagement
     * levels before the user expands the comment section.
     * </p>
     *
     * @param postId The unique identifier of the target post.
     * @return The total count of comments for the post.
     */
    long countByPostId(Long postId);

    /**
     * Mass deletes all comments for a specific post.
     * <p>
     * Necessary to prevent foreign key violations when a post is deleted.
     * </p>
     *
     * @param postId The unique identifier of the target post.
     */
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Comment c WHERE c.postId = :postId")
    void deleteByPostId(@org.springframework.data.repository.query.Param("postId") Long postId);

    /**
     * Mass deletes all comments belonging to posts in a specific community.
     * <p>
     * Necessary to prevent foreign key violations when a community is deleted.
     * </p>
     *
     * @param communityId The unique identifier of the community.
     */
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Comment c WHERE c.postId IN (SELECT p.id FROM Post p WHERE p.community.id = :communityId)")
    void deleteByPostCommunityId(@org.springframework.data.repository.query.Param("communityId") Long communityId);
}