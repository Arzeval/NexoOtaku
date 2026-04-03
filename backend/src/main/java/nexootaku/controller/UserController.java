package nexootaku.controller;

import nexootaku.dto.AgendaItemDTO;
import nexootaku.dto.UserFollowRequest;
import nexootaku.model.User;
import nexootaku.service.AgendaService;
import nexootaku.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/**
 * REST controller for managing user-related operations.
 * <p>
 * This controller handles authentication (login, registration, verification),
 * user profile management for both the authenticated user and public views,
 * social networking features like following/unfollowing, and personal agenda
 * retrieval.
 * </p>
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private AgendaService agendaService;

    // --- MY PROFILE (Me context) ---

    /**
     * Retrieves the profile data of the currently authenticated user.
     *
     * @return a {@link ResponseEntity} containing the current user's profile
     *         details.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @GetMapping("/me")
    public ResponseEntity<?> getMyData() {
        Long myId = getCurrentUserId();
        return ResponseEntity.ok(userService.getUserProfile(myId, myId));
    }

    /**
     * Retrieves the list of users following the currently authenticated user.
     *
     * @return a {@link ResponseEntity} containing the list of followers.
     */
    @GetMapping("/me/followers")
    public ResponseEntity<?> getMyFollowers() {
        return ResponseEntity.ok(userService.getFollowers(getCurrentUserId()));
    }

    /**
     * Retrieves the list of users that the currently authenticated user follows.
     *
     * @return a {@link ResponseEntity} containing the list of followed users.
     */
    @GetMapping("/me/following")
    public ResponseEntity<?> getMyFollowing() {
        return ResponseEntity.ok(userService.getFollowing(getCurrentUserId()));
    }

    /**
     * Retrieves the personal agenda of the currently authenticated user.
     *
     * @return a {@link ResponseEntity} containing a list of {@link AgendaItemDTO}.
     */
    @GetMapping("/me/agenda")
    public ResponseEntity<List<AgendaItemDTO>> getMyAgenda() {
        return ResponseEntity.ok(agendaService.getUserAgenda(getCurrentUserId()));
    }

    /**
     * Updates the profile information for the currently authenticated user.
     *
     * @param updates a map containing updated fields such as 'username',
     *                'description',
     *                'profileImage', and 'bannerImage'.
     * @return a {@link ResponseEntity} containing the updated {@link User} object.
     */
    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> updates) {
        Long userId = getCurrentUserId();
        User updatedUser = userService.updateProfile(
                userId,
                updates.get("username"),
                updates.get("description"),
                updates.get("profileImage"),
                updates.get("bannerImage"));
        return ResponseEntity.ok(updatedUser);
    }

    /**
     * Permanently deletes the account of the currently authenticated user.
     *
     * @return a {@link ResponseEntity} with a success message.
     */
    @DeleteMapping("/me")
    public ResponseEntity<?> deleteMyAccount() {
        Long userId = getCurrentUserId();
        userService.deleteAccount(userId);
        return ResponseEntity
                .ok(Map.of("message", "Cuenta eliminada con éxito. Ya puedes volver a registrarte con tu correo."));
    }

    /**
     * Toggles the follow status (follow/unfollow) between the current user
     * and another user.
     *
     * @param request the request body containing the 'followedId'.
     * @return a {@link ResponseEntity} indicating the new follow status and a
     *         message.
     * @throws ResponseStatusException if followedId is missing or user is
     *                                 unauthenticated.
     */
    @PostMapping("/follow")
    public ResponseEntity<?> toggleFollow(@RequestBody UserFollowRequest request) {
        Long currentUserId = getCurrentUserId();
        if (request.getFollowedId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "followedId es obligatorio");
        }
        boolean isFollowing = userService.toggleFollow(currentUserId, request.getFollowedId());
        return ResponseEntity.ok(Map.of(
                "isFollowing", isFollowing,
                "message", isFollowing ? "Ahora sigues a este usuario" : "Has dejado de seguir a este usuario"));
    }

    /**
     * Retrieves a specific user's public profile.
     *
     * @param userId the ID of the user whose profile is being requested.
     * @return a {@link ResponseEntity} containing the user's profile and metadata
     *         relative to the observer.
     */
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        Long observerId = getOptionalCurrentUserId();
        return ResponseEntity.ok(userService.getUserProfile(userId, observerId));
    }

    /**
     * Retrieves the followers of a specific user.
     *
     * @param userId the ID of the user.
     * @return a {@link ResponseEntity} containing the list of followers.
     */
    @GetMapping("/{userId}/followers")
    public ResponseEntity<?> getFollowers(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getFollowers(userId));
    }

    /**
     * Retrieves the users followed by a specific user.
     *
     * @param userId the ID of the user.
     * @return a {@link ResponseEntity} containing the list of following.
     */
    @GetMapping("/{userId}/following")
    public ResponseEntity<?> getFollowing(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getFollowing(userId));
    }

    /**
     * Registers a new user in the system.
     *
     * @param user the {@link User} entity to be registered.
     * @return a {@link ResponseEntity} containing the registered user details.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        return ResponseEntity.ok(userService.register(user));
    }

    /**
     * Verifies a user's registration via email and a verification code.
     *
     * @param payload a map containing 'email' and 'code'.
     * @return a {@link ResponseEntity} containing the authentication token.
     */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyCode(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String code = payload.get("code");
        String token = userService.verifyUser(email, code);
        return ResponseEntity.ok(Map.of("token", token));
    }

    /**
     * Authenticates a user and generates a session token.
     *
     * @param user a {@link User} object containing login credentials.
     * @return a {@link ResponseEntity} containing the authentication token.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        String token = userService.login(user);
        return ResponseEntity.ok(Map.of("token", token));
    }

    /**
     * Helper method to retrieve the current user's ID or throw an exception if not
     * found.
     *
     * @return the current user's ID.
     * @throws ResponseStatusException 401 UNAUTHORIZED if the session is missing.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof Long)
            return (Long) principal;
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Inicia sesión para continuar");
    }

    /**
     * Helper method to safely retrieve the current user's ID without throwing an
     * exception.
     *
     * @return the current user's ID or null if unauthenticated.
     */
    private Long getOptionalCurrentUserId() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof Long)
                return (Long) principal;
        } catch (Exception e) {
            return null;
        }
        return null;
    }
}