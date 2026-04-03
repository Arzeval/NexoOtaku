package nexootaku.controller;

import nexootaku.model.Post;
import nexootaku.model.PostType;
import nexootaku.model.Community;
import nexootaku.repository.PostRepository;
import nexootaku.repository.CommunityRepository;
import nexootaku.service.PostService;
import nexootaku.service.CommunityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for managing profile-specific data retrieval.
 * <p>
 * This controller provides endpoints to fetch posts, events, and communities
 * associated with a specific user. It supports both the "me" context (own profile)
 * and public profile viewing for other users.
 * </p>
 */
@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommunityRepository communityRepository;

    @Autowired
    private PostService postService;

    @Autowired
    private CommunityService communityService;

    /**
     * Retrieves events associated with a user (both created and joined).
     * <p>
     * If no {@code userId} is provided, it attempts to fetch events for the
     * currently authenticated user.
     * </p>
     *
     * @param userId the ID of the user whose events are being requested (optional).
     * @return a {@link ResponseEntity} containing a list of events with metadata.
     * @throws ResponseStatusException if no target ID is found and user is unauthenticated.
     */
    @GetMapping({"/events", "/events/{userId}"})
    public ResponseEntity<?> getUserEvents(@PathVariable(required = false) Long userId) {
        Long currentUserId = getOptionalCurrentUserId(); // The observer
        Long targetId = (userId != null) ? userId : currentUserId; // The profile being visited

        if (targetId == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "...");

        List<Post> events = postRepository.findUserEventsAndJoined(targetId, PostType.EVENT);
        return ResponseEntity.ok(events.stream()
                .map(post -> postService.mapPostWithMetadata(post, currentUserId))
                .collect(Collectors.toList()));
    }

    /**
     * Retrieves communities associated with a user (both created and joined).
     *
     * @param userId the ID of the user whose communities are being requested (optional).
     * @return a {@link ResponseEntity} containing a list of communities with metadata.
     * @throws ResponseStatusException if no ID is provided and the user is not logged in.
     */
    @GetMapping({"/communities", "/communities/{userId}"})
    public ResponseEntity<?> getUserCommunities(@PathVariable(required = false) Long userId) {
        Long targetId = (userId != null) ? userId : getOptionalCurrentUserId();

        if (targetId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Debes especificar un ID o estar logueado");
        }

        List<Community> communities = communityRepository.findAllUserRelated(targetId);
        return ResponseEntity.ok(communities.stream()
                .map(community -> communityService.mapCommunityWithMetadata(community, targetId))
                .collect(Collectors.toList()));
    }

    /**
     * Retrieves paginated posts created by a specific user.
     * <p>
     * This method distinguishes between the 'targetId' (whose posts we are seeing)
     * and the 'currentUserId' (the person viewing them) to correctly handle
     * interaction flags like "isLiked".
     * </p>
     *
     * @param userId the ID of the user whose posts are being requested (optional).
     * @param page   the page number for pagination.
     * @return a {@link ResponseEntity} containing paginated post data.
     * @throws ResponseStatusException if no ID is provided and the user is not logged in.
     */
    @GetMapping({"/posts", "/posts/{userId}"})
    public ResponseEntity<?> getUserPosts(
            @PathVariable(required = false) Long userId,
            @RequestParam(name = "page", defaultValue = "0") int page) {

        Long currentUserId = getOptionalCurrentUserId();
        Long targetId = (userId != null) ? userId : currentUserId;

        if (targetId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Debes especificar un ID o estar logueado");
        }

        return ResponseEntity.ok(postService.getUserPostsPaginated(targetId, currentUserId, page));
    }

    /**
     * Safely retrieves the current user's ID from the security context.
     * <p>
     * Unlike {@code requireCurrentUserId}, this does not throw an exception
     * and allows for anonymous viewing where permitted.
     * </p>
     *
     * @return the current user ID or {@code null} if the user is not authenticated.
     */
    private Long getOptionalCurrentUserId() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof Long) return (Long) principal;
        } catch (Exception e) {
            return null;
        }
        return null;
    }
}