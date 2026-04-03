package nexootaku.service;

import nexootaku.model.Community;
import nexootaku.model.CommunityMember;
import nexootaku.model.User;
import nexootaku.repository.CommunityMemberRepository;
import nexootaku.repository.CommunityRepository;
import nexootaku.repository.PostRepository;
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
 * Service responsible for managing communities and their memberships.
 * <p>
 * It handles the lifecycle of a community (creation, updates, deletion),
 * the administrative rules, and the join/leave logic for members. It also
 * provides enriched data transfer objects (DTOs) for the frontend.
 * </p>
 */
@Service
public class CommunityService {

    @Autowired
    private CommunityRepository communityRepository;

    @Autowired
    private CommunityMemberRepository communityMemberRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private ImageStorageService imageStorageService;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private nexootaku.repository.CommentRepository commentRepository;

    /**
     * Converts a {@link Community} entity into a basic data map.
     * <p>
     * Includes core fields such as name, description, rules, and creator metadata.
     * </p>
     *
     * @param community The community entity to map.
     * @return A map containing serialized community data.
     */
    public Map<String, Object> mapCommunityToMap(Community community) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", community.getId());
        map.put("name", community.getName());
        map.put("description", community.getDescription());
        map.put("rules", community.getRules());
        map.put("categoryTheme", community.getCategoryTheme());
        map.put("coverImageUrl", community.getCoverImageUrl());
        map.put("createdAt", community.getCreatedAt());

        Map<String, Object> creatorData = new HashMap<>();
        creatorData.put("id", community.getCreator().getId());
        creatorData.put("username", community.getCreator().getUsername());
        creatorData.put("avatar", community.getCreator().getProfileImage());
        map.put("creator", creatorData);

        map.put("membersCount", communityMemberRepository.countByCommunityId(community.getId()));

        return map;
    }

    /**
     * Maps a community entity with additional metadata relative to the current
     * user.
     * <p>
     * Adds 'isJoined' and 'isOwner' flags to customize the UI experience.
     * </p>
     *
     * @param community     The community entity.
     * @param currentUserId The ID of the authenticated user.
     * @return An enriched map with relationship metadata.
     */
    public Map<String, Object> mapCommunityWithMetadata(Community community, Long currentUserId) {
        Map<String, Object> map = mapCommunityToMap(community);

        boolean isJoined = (currentUserId != null) &&
                communityMemberRepository.existsByUserIdAndCommunityId(currentUserId, community.getId());
        boolean isOwner = (currentUserId != null) &&
                community.getCreator().getId().equals(currentUserId);

        map.put("isJoined", isJoined);
        map.put("isOwner", isOwner);

        return map;
    }

    /**
     * Retrieves communities based on various optional filters.
     *
     * @param name      Optional name filter (case-insensitive search).
     * @param memberId  Optional filter for communities a user has joined.
     * @param creatorId Optional filter for communities a user owns.
     * @param pageable  Pagination and sorting information.
     * @return A list of matching {@link Community} entities.
     */
    public Page<Community> getCommunities(String name, Long memberId, Long creatorId, Pageable pageable) {
        if (memberId != null)
            return communityRepository.findByMemberId(memberId, pageable);
        if (creatorId != null)
            return communityRepository.findByCreatorId(creatorId, pageable);
        if (name != null && !name.isBlank())
            return communityRepository.findByNameContainingIgnoreCase(name, pageable);
        return communityRepository.findAll(pageable);
    }

    /**
     * Retrieves a list of communities enriched with membership status in an
     * optimized way.
     * <p>
     * Uses a Set to track joined communities, preventing redundant database calls
     * in loops.
     * </p>
     *
     * @param name          Name filter.
     * @param memberId      Member filter.
     * @param creatorId     Owner filter.
     * @param currentUserId The user requesting the data.
     * @param page          The page number to retrieve.
     * @return A list of maps representing communities and their relationship to the
     *         user.
     */
    public Map<String, Object> getCommunitiesFullPaginated(String name, Long memberId, Long creatorId,
            Long currentUserId, int page) {
        Pageable pageable = PageRequest.of(page, 10, Sort.by("createdAt").descending());
        Page<Community> communityPage = this.getCommunities(name, memberId, creatorId, pageable);

        java.util.Set<Long> joinedCommunityIds = new java.util.HashSet<>();
        if (currentUserId != null) {
            joinedCommunityIds = communityMemberRepository.findAllByUserId(currentUserId).stream()
                    .map(m -> m.getCommunity().getId())
                    .collect(Collectors.toSet());
        }

        final java.util.Set<Long> finalJoinedIds = joinedCommunityIds;

        List<Map<String, Object>> content = communityPage.getContent().stream()
                .map(c -> {
                    Map<String, Object> map = mapCommunityToMap(c);
                    map.put("isJoined", finalJoinedIds.contains(c.getId()));
                    map.put("isOwner", (currentUserId != null) && c.getCreator().getId().equals(currentUserId));
                    return map;
                }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("currentPage", communityPage.getNumber());
        response.put("totalPages", communityPage.getTotalPages());
        response.put("totalElements", communityPage.getTotalElements());
        response.put("hasNext", communityPage.hasNext());

        return response;
    }

    /**
     * Fetches details for a single community.
     *
     * @param id            The community ID.
     * @param currentUserId The ID of the authenticated user.
     * @return A map with detailed community info and user-specific metadata.
     */
    public Map<String, Object> getCommunityDetail(Long id, Long currentUserId) {
        Community community = communityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comunidad no encontrada"));

        return mapCommunityWithMetadata(community, currentUserId);
    }

    /**
     * Creates a new community and automatically adds the creator as the first
     * member.
     *
     * @param community The community details.
     * @param creatorId The ID of the user creating the community.
     * @return The newly created {@link Community} entity.
     */
    @Transactional
    public Community createCommunity(Community community, Long creatorId) {
        User creator = userService.getUserById(creatorId);
        community.setCreator(creator);
        community.setCreatedAt(LocalDateTime.now());
        Community saved = communityRepository.save(community);

        joinCommunity(saved.getId(), creatorId);
        return saved;
    }

    /**
     * Updates an existing community's details.
     * <p>
     * Only the original creator (owner) has permission to update the community.
     * </p>
     *
     * @param communityId The ID of the community to update.
     * @param userId      The ID of the user attempting the update.
     * @param details     The new community information.
     * @return The updated {@link Community} entity.
     */
    @Transactional
    public Community updateCommunity(Long communityId, Long userId, Community details) {
        Community community = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "La comunidad no existe."));

        if (!community.getCreator().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para editar esta comunidad.");
        }

        community.setName(details.getName());
        community.setDescription(details.getDescription());
        community.setRules(details.getRules());
        community.setCategoryTheme(details.getCategoryTheme());
        community.setCoverImageUrl(details.getCoverImageUrl());

        return communityRepository.save(community);
    }

    /**
     * Deletes a community and its associated cloud images.
     *
     * @param communityId The ID of the community to delete.
     * @param requesterId The ID of the user attempting the deletion.
     */
    @Transactional
    public void deleteCommunity(Long communityId, Long requesterId) {
        Community community = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comunidad no encontrada"));

        if (!community.getCreator().getId().equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permisos para eliminar esta comunidad.");
        }

        // 1. Get all image URLs from posts in this community
        List<String> postImageUrls = postRepository.findImageUrlsByCommunityId(communityId);

        // 2. Bulk delete post images from Cloudinary (if any)
        if (!postImageUrls.isEmpty()) {
            imageStorageService.deleteMultipleImagesFromCloudinary(postImageUrls);
        }

        // 3. Mass delete all posts from the database (Manual Cascade Fix)
        postRepository.deleteAttendeesByCommunityId(communityId);
        postRepository.deleteLikesByCommunityId(communityId);
        commentRepository.deleteByPostCommunityId(communityId);
        postRepository.deleteByCommunityId(communityId);

        // 4. Delete the community cover image
        if (community.getCoverImageUrl() != null) {
            imageStorageService.deleteImageFromCloudinary(community.getCoverImageUrl());
        }

        // 5. Delete the community (Members will be deleted automatically due to
        // CascadeType.ALL in the model)
        communityRepository.delete(community);
    }

    /**
     * Registers a user as a member of a community.
     *
     * @param communityId The target community ID.
     * @param userId      The user ID joining the community.
     */
    @Transactional
    public void joinCommunity(Long communityId, Long userId) {
        if (communityMemberRepository.existsByUserIdAndCommunityId(userId, communityId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ya eres miembro de esta comunidad");
        }

        User user = userService.getUserById(userId);
        Community community = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comunidad no encontrada"));

        CommunityMember member = new CommunityMember();
        member.setUser(user);
        member.setCommunity(community);
        member.setJoinedAt(LocalDateTime.now());

        communityMemberRepository.save(member);
    }

    /**
     * Removes a user from a community's member list.
     * <p>
     * Owners cannot leave their own communities; they must delete them instead.
     * </p>
     *
     * @param communityId The target community ID.
     * @param userId      The user ID leaving the community.
     */
    @Transactional
    public void leaveCommunity(Long communityId, Long userId) {
        Community community = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comunidad no encontrada"));

        if (community.getCreator().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "El creador no puede abandonar la comunidad. Debes eliminarla.");
        }

        CommunityMember member = communityMemberRepository.findByUserIdAndCommunityId(userId, communityId)
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "No eres miembro de esta comunidad"));

        communityMemberRepository.delete(member);
    }
}