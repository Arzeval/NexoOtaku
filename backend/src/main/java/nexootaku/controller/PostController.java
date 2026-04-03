package nexootaku.controller;

import nexootaku.dto.PostLikeRequest;
import nexootaku.model.Post;
import nexootaku.model.PostType;
import nexootaku.repository.PostRepository;
import nexootaku.service.PostService;
import nexootaku.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST controller for managing posts, comments, likes, and feed activities.
 * <p>
 * This controller serves as the central hub for social interactions, including
 * global feeds, community-specific posts, and the creation of events as
 * specialized posts.
 * </p>
 */
@RestController
@RequestMapping("/api/posts")
public class PostController {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private PostService postService;

    @Autowired
    private CommentService commentService;

    /**
     * Retrieves the social feed for the current user.
     *
     * @param page the page number for pagination (defaults to 0).
     * @return a {@link ResponseEntity} containing a paginated feed.
     */
    @GetMapping("/feed")
    public ResponseEntity<?> getFeed(@RequestParam(name = "page", defaultValue = "0") int page) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(postService.getFeed(userId, page));
    }

    /**
     * Retrieves a list of posts liked by the authenticated user.
     *
     * @param page the page number for pagination.
     * @return a {@link ResponseEntity} containing the user's liked posts.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @GetMapping("/liked")
    public ResponseEntity<?> getMyLikedPosts(@RequestParam(name = "page", defaultValue = "0") int page) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(postService.getUserLikedPosts(userId, page));
    }

    /**
     * Creates a new comment on a specific post.
     *
     * @param payload a map containing 'postId' (Long) and 'content' (String).
     * @return a {@link ResponseEntity} with the created comment and 201 CREATED
     *         status.
     * @throws ResponseStatusException if required fields are missing or user is
     *                                 unauthenticated.
     */
    @PostMapping("/comments")
    public ResponseEntity<?> createComment(@RequestBody Map<String, Object> payload) {
        Long userId = requireCurrentUserId();
        Object postIdObj = payload.get("postId");
        String content = (String) payload.get("content");

        if (postIdObj == null || content == null || content.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Los campos 'postId' y 'content' son obligatorios");
        }

        Long postId = Long.valueOf(postIdObj.toString());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commentService.addComment(userId, postId, content));
    }

    /**
     * Retrieves paginated comments for a specific post.
     *
     * @param postId the ID of the post whose comments are being requested.
     * @param page   the page number for pagination.
     * @return a {@link ResponseEntity} containing the list of comments.
     */
    @GetMapping("/{postId}/comments")
    public ResponseEntity<?> getPostComments(
            @PathVariable Long postId,
            @RequestParam(name = "page", defaultValue = "0") int page) {
        return ResponseEntity.ok(commentService.getCommentsByPostPaginated(postId, page));
    }

    /**
     * Retrieves posts belonging to a specific community.
     *
     * @param communityId the ID of the community.
     * @param page        the page number for pagination.
     * @return a {@link ResponseEntity} containing the community's posts.
     */
    @GetMapping("/community/{communityId}")
    public ResponseEntity<?> getCommunityPosts(
            @PathVariable Long communityId,
            @RequestParam(name = "page", defaultValue = "0") int page) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(postService.getPostsByCommunity(communityId, userId, page));
    }

    /**
     * Retrieves detailed information for a single post.
     *
     * @param id the unique identifier of the post.
     * @return a {@link ResponseEntity} with the post details.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getPostDetail(@PathVariable Long id) {
        Long observerId = getCurrentUserId();
        return ResponseEntity.ok(postService.getPostDetailForum(id, observerId));
    }

    /**
     * Toggles the "like" status on a post for the authenticated user.
     *
     * @param request the request body containing the post ID.
     * @return a {@link ResponseEntity} indicating if the post is now liked and a
     *         message.
     * @throws ResponseStatusException if postId is missing or user is
     *                                 unauthenticated.
     */
    @PostMapping("/like")
    public ResponseEntity<?> toggleLike(@RequestBody PostLikeRequest request) {
        Long userId = requireCurrentUserId();
        if (request.getPostId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El campo postId es obligatorio");
        }
        boolean isNowLiked = postService.toggleLike(request.getPostId(), userId);
        return ResponseEntity.ok(Map.of(
                "liked", isNowLiked,
                "message", isNowLiked ? "Like añadido" : "Like eliminado"));
    }

    /**
     * Creates a new standard post.
     *
     * @param post the post entity data.
     * @return a {@link ResponseEntity} with success details and 201 CREATED status.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PostMapping
    public ResponseEntity<?> createPost(@RequestBody Post post) {
        Long userId = requireCurrentUserId();
        Post createdPost = postService.createPost(userId, post);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Post created successfully",
                "id", createdPost.getId(),
                "type", createdPost.getType()));
    }

    /**
     * Creates a post specifically categorized as an independent event.
     *
     * @param event the event/post data.
     * @return a {@link ResponseEntity} with success details and 201 CREATED status.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PostMapping("/event")
    public ResponseEntity<?> createIndependentEvent(@RequestBody Post event) {
        Long userId = requireCurrentUserId();
        Post createdEvent = postService.createIndependentEvent(userId, event);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Independent event created successfully",
                "id", createdEvent.getId(),
                "type", createdEvent.getType()));
    }

    /**
     * Updates an existing post's content or metadata.
     *
     * @param id          the ID of the post to update.
     * @param postDetails the updated post data.
     * @return a {@link ResponseEntity} containing the updated post.
     * @throws ResponseStatusException with 403 FORBIDDEN if the user lacks
     *                                 permission, or 404 NOT_FOUND.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePost(@PathVariable Long id, @RequestBody Post postDetails) {
        Long userId = requireCurrentUserId();
        try {
            Post updatedPost = postService.updatePost(id, userId, postDetails);
            return ResponseEntity.ok(updatedPost);
        } catch (RuntimeException e) {
            if (e.getMessage().toLowerCase().contains("permission")
                    || e.getMessage().toLowerCase().contains("permiso")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, e.getMessage());
            }
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    /**
     * Advanced search for posts based on multiple filters including type, user,
     * category, and geolocation. Now supports pagination.
     *
     * @param type     filter by {@link PostType}.
     * @param userId   filter by author's ID.
     * @param title    filter by text in title.
     * @param date     filter by event date (ISO format).
     * @param category filter by category name.
     * @param lat      latitude for geographic search.
     * @param lng      longitude for geographic search.
     * @param radius   radius for geographic search.
     * @param page     page number for pagination.
     * @return a {@link ResponseEntity} containing a list of matching posts.
     */
    @GetMapping
    public ResponseEntity<?> getPosts(
            @RequestParam(name = "type", required = false) String type,
            @RequestParam(name = "userId", required = false) Long userId,
            @RequestParam(name = "title", required = false) String title,
            @RequestParam(name = "date", required = false) String date,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "lat", required = false) Double lat,
            @RequestParam(name = "lng", required = false) Double lng,
            @RequestParam(name = "radius", required = false) Double radius,
            @RequestParam(name = "page", defaultValue = "0") int page) {
        PostType postType = null;
        if (type != null) {
            try {
                postType = PostType.valueOf(type.toUpperCase());
            } catch (Exception ignored) {
            }
        }
        java.time.LocalDate eventDate = null;
        if (date != null) {
            try {
                eventDate = java.time.LocalDate.parse(date);
            } catch (Exception ignored) {
            }
        }

        // 1. Create the Pageable object
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, 10);

        // 2. Call the paginated repository
        Page<Post> postPage = postRepository.filterPostsWithDistance(
                postType, userId, title, eventDate, category, lat, lng, radius, pageable);

        // 3. Get current user to calculate metadata (isLiked, etc.)
        Long currentUserId = getCurrentUserId();

        List<Map<String, Object>> content = postPage.getContent().stream()
                .map(post -> postService.mapPostWithMetadata(post, currentUserId))
                .collect(Collectors.toList());

        // 4. Build paginated response
        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("currentPage", postPage.getNumber());
        response.put("totalPages", postPage.getTotalPages());
        response.put("totalElements", postPage.getTotalElements());
        response.put("hasNext", postPage.hasNext());

        return ResponseEntity.ok(response);
    }

    /**
     * Deletes a specific post.
     *
     * @param id the unique identifier of the post.
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if the user lacks permission or is
     *                                 unauthenticated.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        postService.deletePost(id, userId);
        return ResponseEntity.ok(Map.of("message", "Post eliminado correctamente"));
    }

    /**
     * Utility method to safely retrieve the current user's ID.
     *
     * @return the user ID if present, otherwise null.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return (principal instanceof Long) ? (Long) principal : null;
    }

    /**
     * Utility method that enforces authentication.
     *
     * @return the current user's ID.
     * @throws ResponseStatusException 401 UNAUTHORIZED if the user is not logged
     *                                 in.
     */
    private Long requireCurrentUserId() {
        Long userId = getCurrentUserId();
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized: No session found");
        }
        return userId;
    }

}