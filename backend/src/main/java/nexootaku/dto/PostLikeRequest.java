package nexootaku.dto;

import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object for handling Post Like and Unlike requests.
 * <p>
 * This DTO is used to encapsulate the post identifier in the request body,
 * avoiding the use of variable parameters in the URL for better API design.
 * </p>
 */
@Getter
@Setter
public class PostLikeRequest {

    /**
     * The unique identifier of the post to be liked or unliked.
     */
    private Long postId;

    /**
     * Default constructor required for JSON deserialization.
     */
    public PostLikeRequest() {}

    /**
     * Constructs a PostLikeRequest with a specific post ID.
     *
     * @param postId the identifier of the post.
     */
    public PostLikeRequest(Long postId) {
        this.postId = postId;
    }

    /**
     * Retrieves the ID of the post.
     * @return the post ID.
     */
    public Long getPostId() {
        return postId;
    }

    /**
     * Sets the ID of the post.
     * @param postId the post ID to set.
     */
    public void setPostId(Long postId) {
        this.postId = postId;
    }
}