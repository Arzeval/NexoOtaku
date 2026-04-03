package nexootaku.dto;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Data Transfer Object representing a user's public profile and activity
 * summary.
 * <p>
 * This DTO aggregates core user profile data with engagement statistics,
 * such as the count of anime series currently being watched or completed.
 * It is primarily used to display profile pages to other users or for the "My
 * Profile" view.
 * </p>
 */
public class UserProfileDTO implements Serializable {

    /**
     * Unique identifier for the user.
     */
    private Long id;

    /**
     * The public display name of the user.
     */
    private String username;

    /**
     * URL or path to the user's profile avatar image.
     */
    private String avatar;

    /**
     * The user's biography or personal description.
     */
    private String description;

    /**
     * The timestamp indicating when the user registered.
     */
    private LocalDateTime joinDate;

    /**
     * The system role assigned to the user (e.g., USER, ADMIN).
     */
    private String role;

    /**
     * The total number of anime series the user is currently watching.
     */
    private long watchingCount;

    /**
     * The total number of anime series the user has finished watching.
     */
    private long completedCount;

    /**
     * Default constructor for serialization and framework initialization.
     */
    public UserProfileDTO() {
    }

    /**
     * Full constructor to facilitate DTO creation within the Service layer.
     *
     * @param id             User ID.
     * @param username       Public username.
     * @param avatar         Profile image URL.
     * @param description    User bio.
     * @param joinDate       Registration timestamp.
     * @param role           User role.
     * @param watchingCount  Count of active series.
     * @param completedCount Count of finished series.
     */
    public UserProfileDTO(Long id, String username, String avatar, String description,
            LocalDateTime joinDate, String role, long watchingCount, long completedCount) {
        this.id = id;
        this.username = username;
        this.avatar = avatar;
        this.description = description;
        this.joinDate = joinDate;
        this.role = role;
        this.watchingCount = watchingCount;
        this.completedCount = completedCount;
    }

    // --- Getters and Setters ---

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getJoinDate() {
        return joinDate;
    }

    public void setJoinDate(LocalDateTime joinDate) {
        this.joinDate = joinDate;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public long getWatchingCount() {
        return watchingCount;
    }

    public void setWatchingCount(long watchingCount) {
        this.watchingCount = watchingCount;
    }

    public long getCompletedCount() {
        return completedCount;
    }

    public void setCompletedCount(long completedCount) {
        this.completedCount = completedCount;
    }
}