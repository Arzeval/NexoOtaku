package nexootaku.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity representing the local cache for anime data.
 * <p>
 * This class stores information retrieved from external APIs (such as Jikan/MAL)
 * to reduce network latency, handle API rate limits, and provide offline support
 * for the user agenda and scheduling features.
 * </p>
 */
@Entity
@Table(name = "anime_cache")
public class AnimeCache {

    /**
     * The unique identifier from MyAnimeList (MAL), serving as the primary key.
     */
    @Id
    private Integer malId;

    /**
     * Canonical title of the anime series.
     */
    private String title;

    /**
     * URL for the main poster image of the anime.
     */
    private String imageUrl;

    /**
     * Airing status mapped or translated to Spanish (e.g., "En emisión", "Finalizado").
     */
    private String statusEs;

    /**
     * Total count of episodes for the series.
     */
    private Integer episodes;

    /**
     * The date when the series first started airing.
     */
    private LocalDate startDate;

    /**
     * The date when the series concluded its original run.
     */
    private LocalDate endDate;

    /**
     * Full synopsis of the anime in Spanish.
     * <p>
     * Defined as {@code TEXT} to accommodate lengthy descriptions that exceed
     * standard character limits.
     * </p>
     */
    @Column(columnDefinition = "TEXT")
    private String synopsisEs;

    /**
     * Calculated timestamp for the next episode release.
     * <p>
     * This field is crucial for populating the User Agenda when external
     * API calls are not feasible.
     * </p>
     */
    private LocalDateTime nextEpisodeAt;

    /**
     * Raw broadcast schedule string (e.g., "Sundays at 23:00 JST").
     */
    private String broadcast;

    /**
     * Default constructor for JPA and serialization.
     */
    public AnimeCache() {
    }

    // --- Getters and Setters ---

    /**
     * Retrieves the MyAnimeList identifier.
     * @return the MAL ID.
     */
    public Integer getMalId() { return malId; }

    /**
     * Sets the MyAnimeList identifier.
     * @param malId the MAL ID to set.
     */
    public void setMalId(Integer malId) { this.malId = malId; }

    /**
     * Retrieves the title of the anime.
     * @return the title.
     */
    public String getTitle() { return title; }

    /**
     * Sets the title of the anime.
     * @param title the title to set.
     */
    public void setTitle(String title) { this.title = title; }

    /**
     * Retrieves the image URL.
     * @return the URL of the poster image.
     */
    public String getImageUrl() { return imageUrl; }

    /**
     * Sets the image URL.
     * @param imageUrl the URL to set.
     */
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    /**
     * Retrieves the Spanish status string.
     * @return the status.
     */
    public String getStatusEs() { return statusEs; }

    /**
     * Sets the Spanish status string.
     * @param statusEs the status to set.
     */
    public void setStatusEs(String statusEs) { this.statusEs = statusEs; }

    /**
     * Retrieves the total episode count.
     * @return the number of episodes.
     */
    public Integer getEpisodes() { return episodes; }

    /**
     * Sets the total episode count.
     * @param episodes the number of episodes to set.
     */
    public void setEpisodes(Integer episodes) { this.episodes = episodes; }

    /**
     * Retrieves the airing start date.
     * @return the start date.
     */
    public LocalDate getStartDate() { return startDate; }

    /**
     * Sets the airing start date.
     * @param startDate the start date to set.
     */
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    /**
     * Retrieves the airing end date.
     * @return the end date.
     */
    public LocalDate getEndDate() { return endDate; }

    /**
     * Sets the airing end date.
     * @param endDate the end date to set.
     */
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    /**
     * Retrieves the Spanish synopsis.
     * @return the plot summary.
     */
    public String getSynopsisEs() { return synopsisEs; }

    /**
     * Sets the Spanish synopsis.
     * @param synopsisEs the plot summary to set.
     */
    public void setSynopsisEs(String synopsisEs) { this.synopsisEs = synopsisEs; }

    /**
     * Retrieves the next episode release timestamp.
     * @return the release time.
     */
    public LocalDateTime getNextEpisodeAt() { return nextEpisodeAt; }

    /**
     * Sets the next episode release timestamp.
     * @param nextEpisodeAt the release time to set.
     */
    public void setNextEpisodeAt(LocalDateTime nextEpisodeAt) { this.nextEpisodeAt = nextEpisodeAt; }

    /**
     * Retrieves the raw broadcast schedule string.
     * @return the broadcast schedule.
     */
    public String getBroadcast() { return broadcast; }

    /**
     * Sets the raw broadcast schedule string.
     * @param broadcast the broadcast schedule to set.
     */
    public void setBroadcast(String broadcast) { this.broadcast = broadcast; }
}