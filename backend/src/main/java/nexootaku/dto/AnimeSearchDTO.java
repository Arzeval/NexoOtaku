package nexootaku.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.io.Serializable;

/**
 * Data Transfer Object for anime search results and detailed information.
 * <p>
 * This class captures metadata for an anime series, typically retrieved from
 * external APIs (like MyAnimeList). It includes broadcasting status,
 * episode counts, and scheduling information for upcoming airings.
 * </p>
 */
public class AnimeSearchDTO implements Serializable {

    /**
     * The unique identifier from MyAnimeList (MAL).
     */
    private Integer malId;

    /**
     * The official title of the anime.
     */
    private String title;

    /**
     * URL of the poster image for the anime.
     */
    private String imageUrl;

    /**
     * The current airing status (e.g., "Currently Airing", "Finished Airing").
     */
    private String status;

    /**
     * Total number of episodes in the series.
     */
    private Integer episodes;

    /**
     * The date when the anime first started airing.
     */
    private LocalDate startDate;

    /**
     * The date when the anime finished airing, if applicable.
     */
    private LocalDate endDate;

    /**
     * A brief summary or plot description of the anime.
     */
    private String synopsis;

    /**
     * The average user rating or score.
     */
    private Double score;

    /**
     * The scheduled date and time for the next episode release.
     */
    private LocalDateTime nextEpisodeDate;

    /**
     * Default constructor for serialization and framework use.
     */
    public AnimeSearchDTO() {}

    /**
     * Constructs a fully initialized AnimeSearchDTO.
     *
     * @param malId           the MyAnimeList ID.
     * @param title           the anime title.
     * @param imageUrl        poster image URL.
     * @param status          airing status.
     * @param episodes        total episodes.
     * @param startDate       airing start date.
     * @param endDate         airing end date.
     * @param synopsis        plot summary.
     * @param score           rating score.
     * @param nextEpisodeDate next scheduled airing.
     */
    public AnimeSearchDTO(Integer malId, String title, String imageUrl, String status,
                          Integer episodes, LocalDate startDate, LocalDate endDate,
                          String synopsis, Double score, LocalDateTime nextEpisodeDate) {
        this.malId = malId;
        this.title = title;
        this.imageUrl = imageUrl;
        this.status = status;
        this.episodes = episodes;
        this.startDate = startDate;
        this.endDate = endDate;
        this.synopsis = synopsis;
        this.score = score;
        this.nextEpisodeDate = nextEpisodeDate;
    }

    public Integer getMalId() { return malId; }
    public void setMalId(Integer malId) { this.malId = malId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getEpisodes() { return episodes; }
    public void setEpisodes(Integer episodes) { this.episodes = episodes; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getSynopsis() { return synopsis; }
    public void setSynopsis(String synopsis) { this.synopsis = synopsis; }

    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }

    public LocalDateTime getNextEpisodeDate() { return nextEpisodeDate; }
    public void setNextEpisodeDate(LocalDateTime nextEpisodeDate) { this.nextEpisodeDate = nextEpisodeDate; }
}