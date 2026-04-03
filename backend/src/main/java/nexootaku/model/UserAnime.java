package nexootaku.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Entity representing an anime series tracked by a specific user.
 * <p>
 * This class links a {@link User} to a specific anime via its MyAnimeList identifier (malId).
 * It persists the user's progress, tracking status, and caches the next episode's
 * release schedule to facilitate the User Agenda feature.
 * </p>
 *
 * @author NexoOtaku Team
 * @version 1.4
 */
@Entity
@Table(name = "user_animes")
public class UserAnime implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * Unique internal identifier for the tracking record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user who is tracking this anime series.
     */
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * The external identifier from MyAnimeList (MAL).
     * This ID is used to fetch additional metadata from the anime cache or external APIs.
     */
    @Column(name = "mal_id", nullable = false)
    private Integer malId;

    /**
     * The current progress status of the anime for the user.
     * <p>
     * Mapping includes states such as WATCHING, COMPLETED, or DROPPED.
     * Stored as a String in the database for better maintainability and readability.
     * </p>
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AnimeStatus status;

    /**
     * Timestamp indicating when this tracking record was last modified.
     * Defaults to the current system time upon creation.
     */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    /**
     * Cached timestamp of the next expected episode release.
     * <p>
     * This field allows the system to populate the user's personal agenda
     * efficiently without performing redundant external API calls.
     * </p>
     */
    @Column(name = "next_episode_at")
    private LocalDateTime nextEpisodeAt;

    /**
     * Default constructor for JPA and serialization.
     */
    public UserAnime() {}

    // --- Getters and Setters ---

    /**
     * Retrieves the primary key of the tracking record.
     * @return the record ID.
     */
    public Long getId() { return id; }

    /**
     * Sets the primary key of the tracking record.
     * @param id the record ID to set.
     */
    public void setId(Long id) { this.id = id; }

    /**
     * Retrieves the user associated with this tracking entry.
     * @return the {@link User} entity.
     */
    public User getUser() { return user; }

    /**
     * Sets the user for this tracking entry.
     * @param user the user to associate.
     */
    public void setUser(User user) { this.user = user; }

    /**
     * Retrieves the MyAnimeList ID.
     * @return the MAL ID.
     */
    public Integer getMalId() { return malId; }

    /**
     * Sets the MyAnimeList ID.
     * @param malId the MAL ID to set.
     */
    public void setMalId(Integer malId) { this.malId = malId; }

    /**
     * Retrieves the current tracking status.
     * @return the {@link AnimeStatus}.
     */
    public AnimeStatus getStatus() { return status; }

    /**
     * Sets the tracking status.
     * @param status the status to set.
     */
    public void setStatus(AnimeStatus status) { this.status = status; }

    /**
     * Retrieves the last update timestamp.
     * @return the date and time of the last update.
     */
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    /**
     * Sets the update timestamp.
     * @param updatedAt the timestamp to set.
     */
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    /**
     * Retrieves the scheduled timestamp for the next episode.
     * @return the next episode release time.
     */
    public LocalDateTime getNextEpisodeAt() { return nextEpisodeAt; }

    /**
     * Sets the scheduled timestamp for the next episode.
     * @param nextEpisodeAt the release time to set.
     */
    public void setNextEpisodeAt(LocalDateTime nextEpisodeAt) { this.nextEpisodeAt = nextEpisodeAt; }
}