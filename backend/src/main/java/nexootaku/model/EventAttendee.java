package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entity representing a user's commitment to attend a specific event.
 * <p>
 * This class acts as an explicit join entity for the many-to-many relationship
 * between {@link User} and {@link Post} (specifically posts of type
 * {@code EVENT}).
 * It allows the platform to track attendance metrics and interest levels for
 * community-organized meetups.
 * </p>
 */
@Entity
@Table(name = "event_attendees", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "post_id" })
})
public class EventAttendee {

    /**
     * Unique identifier for the attendance record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user who has registered their interest or attendance for the event.
     */
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * The specific {@link Post} (of type EVENT) the user is associated with.
     */
    @ManyToOne
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    /**
     * The current level of commitment the user has for the event.
     * Defaults to {@code GOING}.
     */
    @Enumerated(EnumType.STRING)
    private AttendanceStatus status = AttendanceStatus.GOING;

    /**
     * Timestamp indicating when the user first registered for the event.
     */
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Enum defining the possible levels of commitment for an event.
     */
    public enum AttendanceStatus {
        /** The user fully intends to attend the event. */
        GOING,
        /** The user has shown interest but has not yet confirmed attendance. */
        INTERESTED
    }

    /**
     * Default no-args constructor required by JPA.
     */
    public EventAttendee() {
    }

    // --- Getters and Setters ---

    /**
     * Retrieves the attendance record ID.
     * 
     * @return the primary key ID.
     */
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    /**
     * Retrieves the user associated with this attendance.
     * 
     * @return the {@link User} entity.
     */
    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Retrieves the event post associated with this attendance.
     * 
     * @return the {@link Post} entity.
     */
    public Post getPost() {
        return post;
    }

    public void setPost(Post post) {
        this.post = post;
    }

    /**
     * Retrieves the current status of the user's attendance.
     * 
     * @return the {@link AttendanceStatus}.
     */
    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    /**
     * Retrieves the timestamp of the attendance registration.
     * 
     * @return the creation date and time.
     */
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}