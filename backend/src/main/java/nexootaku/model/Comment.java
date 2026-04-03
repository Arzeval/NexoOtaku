package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entity representing a comment within the social platform.
 * <p>
 * This class stores the text content, the author of the comment,
 * and maintains a reference to the post where the comment was published.
 * </p>
 */
@Entity
@Table(name = "comments")
public class Comment {

    /**
     * Unique identifier for the comment.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The textual content of the comment.
     * Defined as TEXT to allow for longer messages.
     */
    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    /**
     * The user who authored the comment.
     */
    @ManyToOne
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    /**
     * The ID of the post this comment belongs to.
     * Stored as a Long for simplicity in referencing the parent content.
     */
    @Column(name = "post_id", nullable = false)
    private Long postId;

    /**
     * Timestamp indicating when the comment was created.
     * Defaults to the current system time.
     */
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Default constructor for JPA.
     */
    public Comment() {}

    // --- Getters and Setters ---

    /**
     * Retrieves the comment's unique ID.
     * @return the ID.
     */
    public Long getId() { return id; }

    /**
     * Sets the comment's unique ID.
     * @param id the ID to set.
     */
    public void setId(Long id) { this.id = id; }

    /**
     * Retrieves the text content of the comment.
     * @return the comment text.
     */
    public String getContent() { return content; }

    /**
     * Sets the text content of the comment.
     * @param content the content to set.
     */
    public void setContent(String content) { this.content = content; }

    /**
     * Retrieves the author of the comment.
     * @return the {@link User} entity who wrote the comment.
     */
    public User getAuthor() { return author; }

    /**
     * Sets the author of the comment.
     * @param author the authoring user.
     */
    public void setAuthor(User author) { this.author = author; }

    /**
     * Retrieves the ID of the post being commented on.
     * @return the post ID.
     */
    public Long getPostId() { return postId; }

    /**
     * Sets the ID of the post being commented on.
     * @param postId the post ID to set.
     */
    public void setPostId(Long postId) { this.postId = postId; }

    /**
     * Retrieves the creation timestamp.
     * @return the date and time of creation.
     */
    public LocalDateTime getCreatedAt() { return createdAt; }

    /**
     * Sets the creation timestamp.
     * @param createdAt the timestamp to set.
     */
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}