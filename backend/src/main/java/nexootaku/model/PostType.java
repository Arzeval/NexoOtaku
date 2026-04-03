package nexootaku.model;

/**
 * Enumeration defining the specific categories of content that can be published as a {@link Post}.
 * <p>
 * This classification determines how the post is rendered in the UI and what
 * additional data (like location or event dates) is required.
 * </p>
 */
public enum PostType {
    /**
     * Represents a community gathering or meetup.
     * Enables event-specific features like date, location, and attendance tracking.
     */
    EVENT,

    /**
     * Represents a standard discussion or informational thread.
     * Primarily focused on text content and community interaction.
     */
    FORUM
}