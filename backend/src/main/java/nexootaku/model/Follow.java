package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entity representing a follow relationship between two users.
 * <p>
 * This class implements a self-referential many-to-many relationship,
 * distinguishing between the user performing the action (follower) and
 * the user being followed (followed). A unique constraint ensures that
 * a user cannot follow the same person more than once.
 * </p>
 */
@Entity
@Table(name = "follows", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"follower_id", "followed_id"})
})
public class Follow {

    /**
     * Unique identifier for the follow record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user who initiates the follow action (the subscriber).
     */
    @ManyToOne
    @JoinColumn(name = "follower_id", nullable = false)
    private User follower;

    /**
     * The user who receives the follow (the person being followed).
     */
    @ManyToOne
    @JoinColumn(name = "followed_id", nullable = false)
    private User followed;

    /**
     * The timestamp indicating when the follow relationship was established.
     */
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Default no-args constructor required by JPA.
     */
    public Follow() {}

    // --- Getters and Setters ---

    /**
     * Retrieves the follow record ID.
     * @return the primary key ID.
     */
    public Long getId() { return id; }

    /**
     * Sets the follow record ID.
     * @param id the ID to set.
     */
    public void setId(Long id) { this.id = id; }

    /**
     * Retrieves the user who is following.
     * @return the {@link User} acting as the follower.
     */
    public User getFollower() { return follower; }

    /**
     * Sets the user who is following.
     * @param follower the follower user.
     */
    public void setFollower(User follower) { this.follower = follower; }

    /**
     * Retrieves the user being followed.
     * @return the {@link User} being followed.
     */
    public User getFollowed() { return followed; }

    /**
     * Sets the user being followed.
     * @param followed the followed user.
     */
    public void setFollowed(User followed) { this.followed = followed; }

    /**
     * Retrieves the creation timestamp of the follow action.
     * @return the date and time of the follow.
     */
    public LocalDateTime getCreatedAt() { return createdAt; }

    /**
     * Sets the creation timestamp of the follow action.
     * @param createdAt the timestamp to set.
     */
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}