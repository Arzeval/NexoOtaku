package nexootaku.repository;

import nexootaku.model.Post;
import nexootaku.model.PostType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for managing {@link Post} persistence.
 * <p>
 * This repository handles complex content delivery logic, including
 * personalized feeds based on
 * community memberships, paginated profile walls, and geospatial searches for
 * location-based events.
 * </p>
 */
@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

        /**
         * Finds a post by its ID and type, eagerly loading its likes.
         *
         * @param id   The unique identifier of the post.
         * @param type The type of the post.
         * @return An {@link Optional} containing the post if found.
         */
        @EntityGraph(attributePaths = { "likes" })
        Optional<Post> findByIdAndType(Long id, PostType type);

        /**
         * Retrieves a paginated list of posts authored by a specific user.
         * <p>
         * Used to populate the "Posts" tab on a user's profile.
         * </p>
         *
         * @param authorId The unique identifier of the author.
         * @param pageable Pagination and sorting information.
         * @return A paginated list of posts.
         */
        @EntityGraph(attributePaths = { "likes" })
        Page<Post> findByAuthorId(Long authorId, Pageable pageable);

        /**
         * Generates a personalized feed for a user.
         * <p>
         * Selects posts from all communities that the user has joined.
         * Results are sorted by creation date to show the most recent content first.
         * </p>
         *
         * @param userId   The unique identifier of the user.
         * @param pageable Pagination and sorting information.
         * @return A paginated list of posts for the user's feed.
         */
        @EntityGraph(attributePaths = { "likes" })
        @Query("SELECT p FROM Post p " +
                        "WHERE p.community.id IN " +
                        "(SELECT cm.community.id FROM CommunityMember cm WHERE cm.user.id = :userId) " +
                        "ORDER BY p.createdAt DESC")
        Page<Post> findFeedForUser(@Param("userId") Long userId, Pageable pageable);

        /**
         * Retrieves posts of a specific type (e.g., FORUM) with pagination.
         * <p>
         * Often used as a fallback or global discovery feed.
         * </p>
         *
         * @param type     The type of posts to retrieve.
         * @param pageable Pagination and sorting information.
         * @return A paginated list of posts matching the given type.
         */
        @EntityGraph(attributePaths = { "likes" })
        Page<Post> findByType(PostType type, Pageable pageable);

        /**
         * Retrieves paginated posts belonging to a specific community and filtered by
         * type.
         *
         * @param communityId The unique identifier of the community.
         * @param type        The type of the post.
         * @param pageable    Pagination and sorting information.
         * @return A paginated list of posts for the community.
         */
        @EntityGraph(attributePaths = { "likes" })
        @Query("SELECT p FROM Post p WHERE p.community.id = :communityId AND p.type = :type")
        Page<Post> findByCommunityIdAndType(@Param("communityId") Long communityId, @Param("type") PostType type,
                        Pageable pageable);

        /**
         * Retrieves the next 5 upcoming events chronologically.
         * <p>
         * Used for "Upcoming Events" widgets or sidebars.
         * </p>
         *
         * @param type The type of the post (typically EVENT).
         * @param date The baseline date-time to check against.
         * @return A list of the next 5 upcoming posts.
         */
        @EntityGraph(attributePaths = { "author" })
        List<Post> findTop5ByTypeAndEventDateAfterOrderByEventDateAsc(PostType type, LocalDateTime date);

        /**
         * Retrieves all events where the user is either the author or a registered
         * attendee.
         * <p>
         * Provides the dataset for the user's personal event dashboard.
         * </p>
         *
         * @param userId The unique identifier of the user.
         * @param type   The post type (typically EVENT).
         * @return A list of posts where the user is attending or authoring.
         */
        @EntityGraph(attributePaths = { "likes" })
        @Query("SELECT DISTINCT p FROM Post p " +
                        "WHERE p.type = :type " +
                        "AND (" +
                        "  p.author.id = :userId " +
                        "  OR EXISTS (SELECT 1 FROM EventAttendee ea WHERE ea.post.id = p.id AND ea.user.id = :userId)"
                        +
                        ") " +
                        "ORDER BY p.createdAt DESC")
        List<Post> findUserEventsAndJoined(@Param("userId") Long userId, @Param("type") PostType type);

        /**
         * Advanced filtering for posts using multiple optional criteria and geospatial
         * search.
         * <p>
         * Implements the Haversine formula to calculate distance between coordinates
         * (in km)
         * directly within the SQL query, allowing for "Events near me" functionality.
         * </p>
         *
         * @param type      The type of post (Optional).
         * @param userId    The author's ID (Optional).
         * @param title     Search keyword for title (Optional).
         * @param eventDate Exact date of the event (Optional).
         * @param category  The post category (Optional).
         * @param lat       Latitude for distance search (Optional).
         * @param lng       Longitude for distance search (Optional).
         * @param radius    Maximum search radius in kilometers (Optional).
         * @return A list of posts matching all provided non-null criteria.
         */
        @Query("SELECT p FROM Post p " +
                        "WHERE (:type IS NULL OR p.type = :type) " +
                        "AND (:userId IS NULL OR p.author.id = :userId) " +
                        "AND (:title IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%'))) " +
                        "AND (:eventDate IS NULL OR CAST(p.eventDate AS date) = :eventDate) " +
                        "AND (:category IS NULL OR p.category = :category) " +
                        "AND (" +
                        "  :lat IS NULL OR :lng IS NULL OR :radius IS NULL OR " +
                        "  (6371 * acos(cos(radians(:lat)) * cos(radians(p.locationLat)) * " +
                        "  cos(radians(p.locationLng) - radians(:lng)) + " +
                        "  sin(radians(:lat)) * sin(radians(p.locationLat)))) <= :radius" +
                        ") " +
                        "ORDER BY p.createdAt DESC")
        Page<Post> filterPostsWithDistance(
                        @Param("type") PostType type,
                        @Param("userId") Long userId,
                        @Param("title") String title,
                        @Param("eventDate") LocalDate eventDate,
                        @Param("category") String category,
                        @Param("lat") Double lat,
                        @Param("lng") Double lng,
                        @Param("radius") Double radius,
                        Pageable pageable);

        /**
         * Retrieves only the image URLs of all posts from a specific community.
         *
         * @param communityId The unique identifier of the community.
         * @return A list of image URLs.
         */
        @Query("SELECT p.imageUrl FROM Post p WHERE p.community.id = :communityId AND p.imageUrl IS NOT NULL AND p.imageUrl != ''")
        List<String> findImageUrlsByCommunityId(@Param("communityId") Long communityId);

        /**
         * Mass deletes all posts belonging to a specific community.
         *
         * @param communityId The unique identifier of the community.
         */
        @Modifying
        @Query("DELETE FROM Post p WHERE p.community.id = :communityId")
        void deleteByCommunityId(@Param("communityId") Long communityId);

        /**
         * Finds posts within a specific time range. Useful for calendar-based views.
         *
         * @param type  The type of the post.
         * @param start The start boundary for the event date.
         * @param end   The end boundary for the event date.
         * @return A list of posts falling within the date range.
         */
        List<Post> findByTypeAndEventDateBetween(PostType type, LocalDateTime start, LocalDateTime end);

        @Modifying
        @Query("DELETE FROM LikedPost lp WHERE lp.post.community.id = :communityId")
        void deleteLikesByCommunityId(@Param("communityId") Long communityId);

        @Modifying
        @Query("DELETE FROM EventAttendee ea WHERE ea.post.community.id = :communityId")
        void deleteAttendeesByCommunityId(@Param("communityId") Long communityId);
}