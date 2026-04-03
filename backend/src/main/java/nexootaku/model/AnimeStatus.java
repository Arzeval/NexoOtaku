package nexootaku.model;

/**
 * Enumeration representing the possible tracking states of an anime series for a user.
 * <p>
 * These statuses allow users to categorize their progress and organize their
 * personal library within the platform.
 * </p>
 */
public enum AnimeStatus {
    /**
     * The user is currently in the process of watching the series.
     */
    WATCHING,

    /**
     * The user has finished watching all available episodes of the series.
     */
    COMPLETED,

    /**
     * The user has temporarily stopped watching the series but intends to resume later.
     */
    ON_HOLD,

    /**
     * The user has stopped watching the series and does not intend to finish it.
     */
    DROPPED,

    /**
     * The user intends to watch the series in the future.
     */
    PLAN_TO_WATCH
}