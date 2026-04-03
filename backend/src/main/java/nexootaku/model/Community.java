package nexootaku.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

/**
 * Entity representing a community within the social network.
 * <p>
 * Communities serve as hubs for users with shared interests, allowing for
 * organized discussions and member management.
 * </p>
 * Version 1.9: Added 'rules' field for community guidelines.
 */
@Entity
@Table(name = "communities")
public class Community {

    /**
     * Unique identifier for the community.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The display name of the community.
     */
    private String name;

    /**
     * A brief presentation or tagline for the community.
     */
    private String description;

    /**
     * Detailed guidelines and rules for the community.
     * <p>
     * Defined as {@code TEXT} to support lengths exceeding the standard
     * 255-character limit.
     * </p>
     */
    @Column(columnDefinition = "TEXT")
    private String rules;

    /**
     * The specific theme or category of interest for this community.
     */
    @Column(name = "category_theme")
    private String categoryTheme;

    /**
     * URL of the image used as the community's header or cover.
     */
    @Column(name = "cover_image_url")
    private String coverImageUrl;

    /**
     * The user who founded and manages the community.
     * <p>
     * Sensitive fields are ignored during JSON serialization to protect privacy.
     * </p>
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "creator_user_id", nullable = false)
    @JsonIgnoreProperties({ "email", "role", "description", "bannerImage" })
    private User creator;

    /**
     * The set of memberships associated with this community.
     * <p>
     * Manages the many-to-many relationship between users and communities
     * through the {@link CommunityMember} join entity.
     * </p>
     */
    @OneToMany(mappedBy = "community", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties({ "community", "user.email", "user.role", "user.password" })
    private Set<CommunityMember> memberships = new HashSet<>();

    /**
     * Timestamp indicating when the community was created.
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Default constructor for JPA.
     */
    public Community() {
    }

    // --- Getters and Setters ---

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getRules() {
        return rules;
    }

    public void setRules(String rules) {
        this.rules = rules;
    }

    public String getCategoryTheme() {
        return categoryTheme;
    }

    public void setCategoryTheme(String categoryTheme) {
        this.categoryTheme = categoryTheme;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    /**
     * Retrieves the community creator.
     * 
     * @return the {@link User} who created the community.
     */
    public User getCreator() {
        return creator;
    }

    public void setCreator(User creator) {
        this.creator = creator;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    /**
     * Retrieves the list of active memberships.
     * 
     * @return a set of {@link CommunityMember} objects.
     */
    public Set<CommunityMember> getMemberships() {
        return memberships;
    }

    public void setMemberships(Set<CommunityMember> memberships) {
        this.memberships = memberships;
    }
}