package nexootaku.dto;

/**
 * Data Transfer Object for receiving new comment submissions.
 * <p>
 * This class captures the necessary data from the client to associate
 * text content with a specific post in the system.
 * </p>
 */
public class CommentRequest {

    /**
     * The text content of the comment.
     */
    private String content;

    /**
     * The unique identifier of the post to which this comment belongs.
     */
    private Long postId;

    /**
     * Retrieves the text content of the comment.
     * @return the comment content.
     */
    public String getContent() { return content; }

    /**
     * Sets the text content of the comment.
     * @param content the content to set.
     */
    public void setContent(String content) { this.content = content; }

    /**
     * Retrieves the ID of the post being commented on.
     * @return the post ID.
     */
    public Long getPostId() { return postId; }

    /**
     * Sets the ID of the post to be commented on.
     * @param postId the post ID to set.
     */
    public void setPostId(Long postId) { this.postId = postId; }
}