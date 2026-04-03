package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entity representing a "Like" interaction between a User and a Post.
 * <p>
 * This class serves as a join entity to manage the many-to-many relationship
 * of post likes, allowing the system to track which users liked which posts
 * and at what time.
 * </p>
 */
@Entity
@Table(name = "liked_posts")
public class LikedPost {

    /**
     * Unique identifier for the like record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user who performed the like action.
     * Uses LAZY fetching to optimize performance when loading like records.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * The post that was liked by the user.
     * Uses LAZY fetching to avoid unnecessary post data loading.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    /**
     * Timestamp indicating when the like was created.
     */
    private LocalDateTime createdAt;

    /**
     * Default constructor required by JPA.
     * Automatically initializes the creation timestamp to the current system time.
     */
    public LikedPost() {
        this.createdAt = LocalDateTime.now();
    }

    // --- Getters and Setters ---

    /**
     * Retrieves the unique ID of the like record.
     * @return the record ID.
     */
    public Long getId() {
        return id;
    }

    /**
     * Sets the unique ID of the like record.
     * @param id the record ID to set.
     */
    public void setId(Long id) {
        this.id = id;
    }

    /**
     * Retrieves the user associated with this like.
     * @return the {@link User} entity.
     */
    public User getUser() {
        return user;
    }

    /**
     * Sets the user associated with this like.
     * @param user the user to set.
     */
    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Retrieves the post associated with this like.
     * @return the {@link Post} entity.
     */
    public Post getPost() {
        return post;
    }

    /**
     * Sets the post associated with this like.
     * @param post the post to set.
     */
    public void setPost(Post post) {
        this.post = post;
    }

    /**
     * Retrieves the creation timestamp of the like.
     * @return the date and time of the like.
     */
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    /**
     * Sets the creation timestamp of the like.
     * @param createdAt the timestamp to set.
     */
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}