package nexootaku.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.persistence.*;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

/**
 * Entity representing a publication or content entry within the social network.
 * <p>
 * This class supports multiple types of content, including standard forum posts
 * and specific community events. It includes geolocation data, visual media
 * links,
 * and logic for handling various timestamp formats.
 * </p>
 *
 * @author NexoOtaku Team
 * @version 2.2
 */
@Entity
@Table(name = "posts")
public class Post {

    /**
     * Unique identifier for the post.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * List of user likes associated with this post.
     */
    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LikedPost> likes;

    /**
     * Flat community ID for simplified JSON creation requests.
     * <p>
     * Marked as {@code @Transient} so it is not persisted in the database,
     * allowing the client to send just the ID during post creation.
     * </p>
     */
    @Transient
    private Long communityId;

    /**
     * The community where this post was published.
     * Can be null if the post is global or personal.
     */
    @ManyToOne
    @JoinColumn(name = "community_id", nullable = true)
    @JsonIgnoreProperties({ "creator", "description" })
    private Community community;

    /**
     * The user who created the post.
     */
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({ "email", "createdAt", "normalisedUsername", "role", "description", "bannerImage" })
    private User author;

    /**
     * The categorization of the post (e.g., FORUM, EVENT).
     * Defaults to {@code FORUM}.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PostType type = PostType.FORUM;

    /**
     * The title or headline of the post.
     */
    private String title;

    /**
     * Detailed body text of the post.
     */
    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * Scheduled date and time for posts of type EVENT.
     * Uses a custom deserializer to handle various ISO and shorthand formats.
     */
    @Column(name = "event_date")
    @JsonDeserialize(using = FlexibleLocalDateTimeDeserializer.class)
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime eventDate;

    /**
     * Latitude for event geolocation.
     */
    @Column(name = "location_lat")
    private Double locationLat;

    /**
     * Longitude for event geolocation.
     */
    @Column(name = "location_lng")
    private Double locationLng;

    /**
     * Human-readable name of the event location (max 150 chars).
     */
    @Column(name = "location_name", length = 150)
    private String locationName;

    /**
     * Sub-category or tag for the post content.
     */
    private String category;

    /**
     * URL of an image associated with the post.
     */
    @Column(name = "image_url")
    private String imageUrl;

    /**
     * Flag indicating if the post is trending or highlighted.
     */
    private Boolean isHot = false;

    /**
     * Timestamp of when the post was originally created.
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Default constructor for JPA.
     */
    public Post() {
    }

    /**
     * Custom deserializer to handle flexible LocalDateTime formats from different
     * client types.
     * <p>
     * It strips timezone offsets (Z, +00:00) and handles both date-only and
     * full date-time strings.
     * </p>
     */
    public static class FlexibleLocalDateTimeDeserializer extends JsonDeserializer<LocalDateTime> {
        @Override
        public LocalDateTime deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
            String date = jp.getText();
            if (date == null || date.isEmpty())
                return null;
            date = date.split("\\+")[0].split("Z")[0].trim();
            try {
                if (date.length() == 10)
                    return LocalDateTime.parse(date + "T00:00:00");
                return LocalDateTime.parse(date.replace(" ", "T"), DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            } catch (DateTimeParseException e) {
                throw new IOException("Failed to parse date: " + date);
            }
        }
    }

    // --- Getters and Setters ---

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public List<LikedPost> getLikes() {
        return likes;
    }

    public void setLikes(List<LikedPost> likes) {
        this.likes = likes;
    }

    public Long getCommunityId() {
        return communityId;
    }

    public void setCommunityId(Long communityId) {
        this.communityId = communityId;
    }

    public Community getCommunity() {
        return community;
    }

    public void setCommunity(Community community) {
        this.community = community;
    }

    public User getAuthor() {
        return author;
    }

    public void setAuthor(User author) {
        this.author = author;
    }

    public PostType getType() {
        return type;
    }

    public void setType(PostType type) {
        this.type = type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getEventDate() {
        return eventDate;
    }

    /**
     * Sets the event date, applying a specific offset if only the date was provided
     * (hour is 0) to avoid timezone/midnight conflicts.
     *
     * @param eventDate the date to set.
     */
    public void setEventDate(LocalDateTime eventDate) {
        if (eventDate != null && eventDate.getHour() == 0) {
            this.eventDate = eventDate.plusHours(2);
        } else {
            this.eventDate = eventDate;
        }
    }

    public Double getLocationLat() {
        return locationLat;
    }

    public void setLocationLat(Double locationLat) {
        this.locationLat = locationLat;
    }

    public Double getLocationLng() {
        return locationLng;
    }

    public void setLocationLng(Double locationLng) {
        this.locationLng = locationLng;
    }

    public String getLocationName() {
        return locationName;
    }

    public void setLocationName(String locationName) {
        this.locationName = locationName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Boolean getIsHot() {
        return isHot;
    }

    public void setIsHot(Boolean isHot) {
        this.isHot = isHot;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}