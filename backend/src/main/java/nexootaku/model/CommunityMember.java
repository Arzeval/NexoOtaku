package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entity representing the membership relationship between a {@link User} and a
 * {@link Community}.
 * <p>
 * This class serves as an explicit join entity to track the many-to-many
 * relationship.
 * It stores metadata about the association, such as the joining date, and
 * enforces
 * uniqueness through database constraints to prevent a user from joining the
 * same community multiple times.
 * </p>
 */
@Entity
@Table(name = "community_members", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "community_id" })
})
public class CommunityMember {

    /**
     * Unique identifier for the membership record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user who holds this membership.
     */
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * The community to which the user belongs.
     */
    @ManyToOne
    @JoinColumn(name = "community_id", nullable = false)
    private Community community;

    /**
     * The timestamp indicating when the user joined the community.
     * Defaults to the current system time upon instantiation.
     */
    private LocalDateTime joinedAt = LocalDateTime.now();

    /**
     * Default no-args constructor required by JPA.
     */
    public CommunityMember() {
    }

    // --- Getters and Setters ---

    /**
     * Retrieves the primary key of the membership.
     * 
     * @return the membership ID.
     */
    public Long getId() {
        return id;
    }

    /**
     * Sets the primary key of the membership.
     * 
     * @param id the membership ID to set.
     */
    public void setId(Long id) {
        this.id = id;
    }

    /**
     * Retrieves the user associated with this membership.
     * 
     * @return the {@link User} instance.
     */
    public User getUser() {
        return user;
    }

    /**
     * Associates a user with this membership.
     * 
     * @param user the User to associate.
     */
    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Retrieves the community associated with this membership.
     * 
     * @return the {@link Community} instance.
     */
    public Community getCommunity() {
        return community;
    }

    /**
     * Associates a community with this membership.
     * 
     * @param community the Community to associate.
     */
    public void setCommunity(Community community) {
        this.community = community;
    }

    /**
     * Retrieves the date and time when the user joined the community.
     * 
     * @return the joining timestamp.
     */
    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }

    /**
     * Sets the date and time when the user joined the community.
     * 
     * @param joinedAt the joining timestamp to set.
     */
    public void setJoinedAt(LocalDateTime joinedAt) {
        this.joinedAt = joinedAt;
    }
}