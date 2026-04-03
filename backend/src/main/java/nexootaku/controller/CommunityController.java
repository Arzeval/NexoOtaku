package nexootaku.controller;

import nexootaku.model.Community;
import nexootaku.service.CommunityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/**
 * REST controller for managing community-related operations.
 * <p>
 * Handles the lifecycle of communities including creation, retrieval,
 * updating, deleting, and managing user memberships (joining/leaving).
 * </p>
 */
@RestController
@RequestMapping("/api/communities")
public class CommunityController {

    @Autowired
    private CommunityService communityService;

    /**
     * Retrieves a list of communities based on optional filters.
     *
     * @param name      optional filter by community name.
     * @param creatorId optional filter by the ID of the community creator.
     * @param memberId  optional filter by the ID of a community member.
     * @return a {@link ResponseEntity} containing a list of community data maps.
     */
    @GetMapping
    public ResponseEntity<?> getCommunities(
            @RequestParam(name = "name", required = false) String name,
            @RequestParam(name = "creatorId", required = false) Long creatorId,
            @RequestParam(name = "memberId", required = false) Long memberId,
            @RequestParam(name = "page", defaultValue = "0") int page) {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity
                .ok(communityService.getCommunitiesFullPaginated(name, memberId, creatorId, currentUserId, page));
    }

    /**
     * Retrieves detailed information for a specific community.
     *
     * @param id the unique identifier of the community.
     * @return a {@link ResponseEntity} containing the community details.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getCommunityById(@PathVariable Long id) {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity.ok(communityService.getCommunityDetail(id, currentUserId));
    }

    /**
     * Updates an existing community's details.
     *
     * @param id               the unique identifier of the community to update.
     * @param communityDetails the new data for the community.
     * @return a {@link ResponseEntity} containing the updated {@link Community}
     *         object.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCommunity(@PathVariable Long id, @RequestBody Community communityDetails) {
        Long userId = requireCurrentUserId();
        Community updated = communityService.updateCommunity(id, userId, communityDetails);
        return ResponseEntity.ok(updated);
    }

    /**
     * Allows the authenticated user to join a community.
     *
     * @param id the unique identifier of the community to join.
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinCommunity(@PathVariable("id") Long id) {
        Long userId = requireCurrentUserId();
        communityService.joinCommunity(id, userId);
        return ResponseEntity.ok(Map.of("message", "Successfully joined the community"));
    }

    /**
     * Allows the authenticated user to leave a community.
     *
     * @param id the unique identifier of the community to leave.
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @DeleteMapping("/{id}/leave")
    public ResponseEntity<?> leaveCommunity(@PathVariable("id") Long id) {
        Long userId = requireCurrentUserId();
        communityService.leaveCommunity(id, userId);
        return ResponseEntity.ok(Map.of("message", "Successfully left the community"));
    }

    /**
     * Creates a new community.
     *
     * @param community the community entity to be created.
     * @return a {@link ResponseEntity} containing the creation status and the new
     *         community ID.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PostMapping
    public ResponseEntity<?> createCommunity(@RequestBody Community community) {
        Long userId = requireCurrentUserId();
        Community created = communityService.createCommunity(community, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Community created successfully",
                "id", created.getId()));
    }

    /**
     * Deletes a community.
     *
     * @param id the unique identifier of the community to delete.
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCommunity(@PathVariable("id") Long id) {
        Long userId = requireCurrentUserId();
        communityService.deleteCommunity(id, userId);
        return ResponseEntity.ok(Map.of("message", "Community deleted successfully"));
    }

    /**
     * Extracts the current user's ID from the security context.
     *
     * @return the user ID if found, otherwise null.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof Long) {
            return (Long) principal;
        }
        return null;
    }

    /**
     * Ensures the user is authenticated and returns their ID.
     *
     * @return the authenticated user's ID.
     * @throws ResponseStatusException with 401 UNAUTHORIZED status if the session
     *                                 is missing.
     */
    private Long requireCurrentUserId() {
        Long userId = getCurrentUserId();
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized: No session found");
        }
        return userId;
    }
}