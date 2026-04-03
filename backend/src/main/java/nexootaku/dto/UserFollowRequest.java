package nexootaku.dto;

/**
 * Data Transfer Object for handling user follow and unfollow requests.
 * <p>
 * This class is used to capture the unique identifier of the user
 * that the current authenticated user intends to follow or unfollow.
 * </p>
 */
public class UserFollowRequest {

    /**
     * The unique identifier of the user to be followed or unfollowed.
     */
    private Long followedId;

    /**
     * Retrieves the ID of the user being targeted for the follow action.
     *
     * @return the ID of the followed user.
     */
    public Long getFollowedId() {
        return followedId;
    }

    /**
     * Sets the ID of the user to be targeted for the follow action.
     *
     * @param followedId the user ID to set.
     */
    public void setFollowedId(Long followedId) {
        this.followedId = followedId;
    }
}