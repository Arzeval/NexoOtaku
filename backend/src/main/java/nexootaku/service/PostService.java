package nexootaku.service;

import nexootaku.model.*;
import nexootaku.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service responsible for managing all user-generated content (Posts).
 * <p>
 * This class orchestrates the creation, retrieval, and deletion of both forum
 * posts
 * and community events. It includes advanced features such as a personalized
 * feed
 * algorithm, paginated liked content retrieval, and rich metadata mapping for
 * the frontend.
 * </p>
 */
@Service
public class PostService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommunityRepository communityRepository;

    @Autowired
    private CommunityMemberRepository communityMemberRepository;

    @Autowired
    private EventAttendeeRepository eventAttendeeRepository;

    @Autowired
    private LikedPostRepository likedPostRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private ImageStorageService imageStorageService;

    @Autowired
    private CommentRepository commentRepository;

    /**
     * Retrieves a paginated list of posts liked by a specific user.
     *
     * @param userId The ID of the user whose likes are being fetched.
     * @param page   The page number (0-indexed).
     * @return A map formatted for paged response including the posts and metadata.
     */
    public Map<String, Object> getUserLikedPosts(Long userId, int page) {
        Pageable pageable = PageRequest.of(page, 10, Sort.by("createdAt").descending());
        Page<LikedPost> likedEntries = likedPostRepository.findByUserId(userId, pageable);

        List<Post> posts = likedEntries.getContent().stream()
                .map(LikedPost::getPost)
                .collect(Collectors.toList());

        return convertToPagingResponse(posts, likedEntries, "/api/posts/liked", userId);
    }

    /**
     * Retrieves a paginated list of posts authored by a specific user (User Profile
     * Wall).
     *
     * @param targetId   The author whose posts are being viewed.
     * @param observerId The user viewing the profile (used to calculate 'isLiked'
     *                   metadata).
     * @param page       The page number.
     * @return A map containing the user's posts and paging info.
     */
    public Map<String, Object> getUserPostsPaginated(Long targetId, Long observerId, int page) {
        Pageable pageable = PageRequest.of(page, 10, Sort.by("createdAt").descending());
        Page<Post> postPage = postRepository.findByAuthorId(targetId, pageable);

        return convertToPagingResponse(postPage.getContent(), postPage, "/api/profile/posts/" + targetId, observerId);
    }

    /**
     * Generates a personalized "For You" feed for a user.
     * <p>
     * If the user follows other users or communities, the feed shows relevant
     * content.
     * If the feed is empty or the user is anonymous, it defaults to a general forum
     * feed.
     * </p>
     *
     * @param userId The ID of the user requesting the feed.
     * @param page   The page number.
     * @return A map with the personalized feed data.
     */
    public Map<String, Object> getFeed(Long userId, int page) {
        Pageable pageable = PageRequest.of(page, 10, Sort.by("createdAt").descending());
        Page<Post> postPage;

        if (userId != null) {
            postPage = postRepository.findFeedForUser(userId, pageable);
            if (postPage.isEmpty()) {
                postPage = postRepository.findByType(PostType.FORUM, pageable);
            }
        } else {
            postPage = postRepository.findByType(PostType.FORUM, pageable);
        }

        return convertToPagingResponse(postPage.getContent(), postPage, "/api/posts/feed", userId);
    }

    /**
     * Helper to unify the pagination response format expected by the frontend.
     * <p>
     * Includes URL generation for the next page and serialization of post content.
     * </p>
     */
    private Map<String, Object> convertToPagingResponse(List<Post> posts, Page<?> pageInfo, String baseUrl,
            Long observerId) {
        List<Map<String, Object>> content = posts.stream()
                .map(p -> mapPostWithMetadata(p, observerId))
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("totalPages", pageInfo.getTotalPages());
        response.put("totalElements", pageInfo.getTotalElements());
        response.put("hasNext", pageInfo.hasNext());
        response.put("nextPageUrl", pageInfo.hasNext() ? baseUrl + "?page=" + (pageInfo.getNumber() + 1) : null);
        response.put("currentPage", pageInfo.getNumber());

        return response;
    }

    /**
     * Retrieves all forum posts belonging to a specific community.
     *
     * @param communityId   The ID of the community.
     * @param currentUserId The ID of the user viewing the posts.
     * @param page          The page number to retrieve.
     * @return A map with paginated community post data.
     */
    public Map<String, Object> getPostsByCommunity(Long communityId, Long currentUserId, int page) {
        Pageable pageable = PageRequest.of(page, 10, Sort.by("createdAt").descending());
        Page<Post> postPage = postRepository.findByCommunityIdAndType(communityId, PostType.FORUM, pageable);

        return convertToPagingResponse(postPage.getContent(), postPage, "/api/posts/community/" + communityId,
                currentUserId);
    }

    /**
     * Toggles the "Like" status of a post for a specific user.
     *
     * @param postId The ID of the post.
     * @param userId The ID of the user.
     * @return true if the post was liked, false if the like was removed.
     */
    @Transactional
    public boolean toggleLike(Long postId, Long userId) {
        if (likedPostRepository.existsByUserIdAndPostId(userId, postId)) {
            likedPostRepository.deleteByUserIdAndPostId(userId, postId);
            return false;
        } else {
            Post post = postRepository.findById(postId).orElseThrow(() -> new RuntimeException("Post no encontrado"));
            User user = userService.getUserById(userId);
            LikedPost like = new LikedPost();
            like.setUser(user);
            like.setPost(post);
            likedPostRepository.save(like);
            return true;
        }
    }

    /**
     * Fetches details for a single forum post including rich metadata.
     *
     * @param postId        The ID of the post.
     * @param currentUserId The ID of the user viewing the post.
     * @return A map containing detailed post metadata.
     */
    public Map<String, Object> getPostDetailForum(Long postId, Long currentUserId) {
        Post post = postRepository.findByIdAndType(postId, PostType.FORUM)
                .orElseThrow(() -> new RuntimeException("Post de foro no encontrado con ID: " + postId));
        return mapPostWithMetadata(post, currentUserId);
    }

    /**
     * Enriches a basic post map with interaction metadata (likes count, comments
     * count,
     * and relationship flags like isLiked or isJoined).
     *
     * @param post          The Post entity.
     * @param currentUserId The ID of the user viewing the post.
     * @return The enriched post map.
     */
    public Map<String, Object> mapPostWithMetadata(Post post, Long currentUserId) {
        Map<String, Object> map = mapPostToMap(post);
        int likesCount = (post.getLikes() != null) ? post.getLikes().size() : 0;
        map.put("likesCount", likesCount);
        map.put("commentsCount", commentRepository.countByPostId(post.getId()));

        boolean isLiked = false;
        if (currentUserId != null && post.getLikes() != null) {
            isLiked = post.getLikes().stream().anyMatch(like -> like.getUser().getId().equals(currentUserId));
        }
        map.put("isLiked", isLiked);
        map.put("isOwner", (currentUserId != null) && post.getAuthor().getId().equals(currentUserId));

        boolean isJoined = false;
        if (currentUserId != null) {
            if (post.getType() == PostType.EVENT) {
                isJoined = map.get("isOwner").equals(true)
                        || eventAttendeeRepository.existsByUserIdAndPostId(currentUserId, post.getId());
            } else if (post.getCommunity() != null) {
                isJoined = communityMemberRepository.existsByUserIdAndCommunityId(currentUserId,
                        post.getCommunity().getId());
            }
        }
        map.put("isJoined", isJoined);
        return map;
    }

    /**
     * Transforms a Post entity into a generic serializable map.
     *
     * @param post The Post entity.
     * @return A map containing the serialized post data.
     */
    public Map<String, Object> mapPostToMap(Post post) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", post.getId());
        map.put("type", post.getType());
        map.put("title", post.getTitle());
        map.put("description", post.getDescription());
        map.put("imageUrl", post.getImageUrl());
        map.put("createdAt", post.getCreatedAt());
        map.put("category", post.getCategory());

        Map<String, Object> author = new HashMap<>();
        author.put("id", post.getAuthor().getId());
        author.put("username", post.getAuthor().getUsername());
        author.put("avatar", post.getAuthor().getProfileImage());
        map.put("author", author);

        if (post.getCommunity() != null) {
            Map<String, Object> comm = new HashMap<>();
            comm.put("id", post.getCommunity().getId());
            comm.put("name", post.getCommunity().getName());
            comm.put("coverImageUrl", post.getCommunity().getCoverImageUrl());
            map.put("community", comm);
        }

        if (post.getType() == PostType.EVENT) {
            map.put("eventDate", post.getEventDate());
            map.put("locationName", post.getLocationName());
            map.put("locationLat", post.getLocationLat());
            map.put("locationLng", post.getLocationLng());
            boolean isExpired = post.getEventDate() != null && post.getEventDate().isBefore(LocalDateTime.now());
            map.put("isExpired", isExpired);
        }
        return map;
    }

    /**
     * Creates a new post and associates it with the author and optional community.
     *
     * @param userId   The ID of the author.
     * @param postData The properties of the new post.
     * @return The saved Post entity.
     */
    @Transactional
    public Post createPost(Long userId, Post postData) {
        User author = userService.getUserById(userId);
        postData.setAuthor(author);
        postData.setCreatedAt(LocalDateTime.now());
        validateAndCleanPostData(postData);
        Long targetId = (postData.getCommunityId() != null) ? postData.getCommunityId()
                : (postData.getCommunity() != null ? postData.getCommunity().getId() : null);
        if (targetId != null) {
            Community community = communityRepository.findById(targetId)
                    .orElseThrow(() -> new RuntimeException("Community not found"));
            postData.setCommunity(community);
        }
        return postRepository.save(postData);
    }

    /**
     * Creates a standalone event post (independent of a community).
     *
     * @param userId    The ID of the author.
     * @param eventData The event data to save.
     * @return The saved Post entity representing the event.
     */
    @Transactional
    public Post createIndependentEvent(Long userId, Post eventData) {
        User author = userService.getUserById(userId);
        eventData.setAuthor(author);
        eventData.setType(PostType.EVENT);
        eventData.setCreatedAt(LocalDateTime.now());
        validateAndCleanPostData(eventData);
        return postRepository.save(eventData);
    }

    /**
     * Updates an existing post's content and metadata.
     *
     * @param postId  The ID of the post to update.
     * @param userId  The ID of the user attempting to update.
     * @param details The new details.
     * @return The updated Post entity.
     */
    @Transactional
    public Post updatePost(Long postId, Long userId, Post details) {
        Post post = postRepository.findById(postId).orElseThrow(() -> new RuntimeException("Post not found"));
        if (!post.getAuthor().getId().equals(userId))
            throw new RuntimeException("No permission");
        post.setTitle(details.getTitle());
        post.setDescription(details.getDescription());
        post.setCategory(details.getCategory());
        post.setImageUrl(details.getImageUrl());
        if (post.getType() == PostType.EVENT) {
            post.setEventDate(details.getEventDate());
            post.setLocationName(details.getLocationName());
            post.setLocationLat(details.getLocationLat());
            post.setLocationLng(details.getLocationLng());
        }
        validateAndCleanPostData(post);
        return postRepository.save(post);
    }

    /**
     * Validates required fields based on the post type (Forum vs. Event).
     *
     * @param postData The generic post data to validate.
     */
    private void validateAndCleanPostData(Post postData) {
        if (postData.getType() == PostType.EVENT) {
            if (postData.getCategory() == null || postData.getCategory().isBlank())
                throw new RuntimeException("Category required");
            if (postData.getEventDate() == null)
                throw new RuntimeException("Date required");
            if (postData.getLocationLat() == null || postData.getLocationLng() == null)
                throw new RuntimeException("Coordinates required");
        } else {
            postData.setType(PostType.FORUM);
            postData.setEventDate(null);
            postData.setLocationLat(null);
            postData.setLocationLng(null);
        }
    }

    /**
     * Deletes a post and cleans up associated remote image storage.
     *
     * @param postId The ID of the post.
     * @param userId The ID of the user requesting deletion.
     */
    @Transactional
    public void deletePost(Long postId, Long userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post no encontrado"));

        if (!post.getAuthor().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para borrar este post");
        }

        if (post.getImageUrl() != null && !post.getImageUrl().isBlank()) {
            imageStorageService.deleteImageFromCloudinary(post.getImageUrl());
        }

        // Manual cascade delete for unmapped entities to prevent foreign key violations
        commentRepository.deleteByPostId(postId);
        eventAttendeeRepository.deleteByPostId(postId);

        postRepository.delete(post);
    }
}