package nexootaku.dto;

import java.io.Serializable;

/**
 * Data Transfer Object for tracking user progress on a specific anime.
 * <p>
 * This DTO is primarily used in request bodies when a user updates their
 * watch status (e.g., "WATCHING", "COMPLETED", "DROPPED") for an anime
 * identified by its MyAnimeList ID.
 * </p>
 */
public class AnimeTrackDTO implements Serializable {

    /**
     * The unique identifier from MyAnimeList (MAL) for the anime being tracked.
     */
    private Integer malId;

    /**
     * The user's current status regarding the anime (e.g., Plan to Watch, Watching, etc.).
     */
    private String status;

    /**
     * Default constructor for serialization.
     */
    public AnimeTrackDTO() {
    }

    /**
     * Constructs an AnimeTrackDTO with specific ID and status.
     *
     * @param malId  the MyAnimeList ID.
     * @param status the watch status to be set.
     */
    public AnimeTrackDTO(Integer malId, String status) {
        this.malId = malId;
        this.status = status;
    }

    public Integer getMalId() {
        return malId;
    }

    public void setMalId(Integer malId) {
        this.malId = malId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}