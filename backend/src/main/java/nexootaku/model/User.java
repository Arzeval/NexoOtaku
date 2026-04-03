package nexootaku.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Entity representing a user within the NexoOtaku social network.
 * <p>
 * This class serves as the central hub for the application, storing core
 * authentication data, account verification status, authorization roles,
 * and profile customization metadata.
 * </p>
 */
@Entity
@Table(name = "users")
public class User implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * Flag indicating whether the user has verified their email address.
     */
    @Column(name = "is_verified")
    private Boolean isVerified = false;

    /**
     * The unique code sent to the user to complete the email verification process.
     */
    @Column(name = "verification_code")
    private String verificationCode;

    /**
     * Unique internal identifier for the user.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The public display name chosen by the user.
     */
    private String username;

    /**
     * Canonical version of the username (e.g., lowercase).
     * <p>
     * Used for unique database lookups, login normalization, and generating URL
     * slugs.
     * </p>
     */
    @Column(name = "normalised_username")
    private String normalisedUsername;

    /**
     * Unique email address used for both authentication and system notifications.
     */
    private String email;

    /**
     * The hashed security password.
     * <p>
     * Marked with {@code WRITE_ONLY} access to ensure that sensitive credential
     * data is never exposed in JSON responses.
     * </p>
     */
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    /**
     * Timestamp recording when the user account was first created.
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    /**
     * Security authorization role (e.g., "USER", "ADMIN").
     */
    private String role;

    /**
     * The user's personal biography or public status message.
     */
    private String description;

    /**
     * URL for the user's profile picture, typically stored in external storage like
     * Cloudinary.
     */
    private String profileImage;

    /**
     * URL for the profile's background banner or header image.
     */
    @Column(name = "banner_url")
    private String bannerUrl;

    /**
     * Default constructor for JPA.
     */
    public User() {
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

    public String getNormalisedUsername() {
        return normalisedUsername;
    }

    public void setNormalisedUsername(String normalisedUsername) {
        this.normalisedUsername = normalisedUsername;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }

    /**
     * Retrieves the URL of the user's banner image.
     * 
     * @return the banner URL.
     */
    public String getBannerImage() {
        return bannerUrl;
    }

    /**
     * Sets the URL for the user's banner image.
     * 
     * @param bannerUrl the URL to set.
     */
    public void setBannerImage(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    /**
     * Checks if the user is verified.
     * 
     * @return true if verified, false otherwise.
     */
    public Boolean getIsVerified() {
        return isVerified;
    }

    /**
     * Sets the verification status of the user.
     * 
     * @param verified the verification status.
     */
    public void setIsVerified(Boolean verified) {
        isVerified = verified;
    }

    /**
     * Retrieves the current verification code.
     * 
     * @return the code string.
     */
    public String getVerificationCode() {
        return verificationCode;
    }

    /**
     * Sets a new verification code.
     * 
     * @param verificationCode the code to set.
     */
    public void setVerificationCode(String verificationCode) {
        this.verificationCode = verificationCode;
    }
}