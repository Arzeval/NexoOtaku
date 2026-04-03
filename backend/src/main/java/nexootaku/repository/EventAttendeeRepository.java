package nexootaku.repository;

import nexootaku.model.EventAttendee;
import nexootaku.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for managing {@link EventAttendee} persistence.
 * <p>
 * This interface manages the participation logic for community events. It
 * tracks
 * user commitment (Going/Interested) and provides data for personal event
 * calendars and attendee lists.
 * </p>
 */
@Repository
public interface EventAttendeeRepository extends JpaRepository<EventAttendee, Long> {

    /**
     * Verifies if a user is already registered for a specific event.
     *
     * @param userId The unique identifier of the user.
     * @param postId The unique identifier of the post (event).
     * @return true if an attendance record exists, false otherwise.
     */
    boolean existsByUserIdAndPostId(Long userId, Long postId);

    /**
     * Retrieves the specific attendance record for a user-event pair.
     * <p>
     * Used for updating attendance status or retrieving registration metadata.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @param postId The unique identifier of the post (event).
     * @return An {@link Optional} containing the {@link EventAttendee} record if
     *         found.
     */
    Optional<EventAttendee> findByUserIdAndPostId(Long userId, Long postId);

    /**
     * Retrieves all attendance records associated with a specific user.
     *
     * @param userId The unique identifier of the user.
     * @return A list of all {@link EventAttendee} interactions for the user.
     */
    List<EventAttendee> findByUserId(Long userId);

    /**
     * Retrieves the list of all attendees for a specific event.
     * <p>
     * Typically used to display the "Who's going" list on an event page.
     * </p>
     *
     * @param postId The unique identifier of the event.
     * @return A list of {@link EventAttendee} records for the specified event.
     */
    List<EventAttendee> findByPostId(Long postId);

    /**
     * Retrieves upcoming events for a specific user based on their attendance.
     * <p>
     * This query filters for future events where the user has a registered
     * attendance status. Results are sorted chronologically to populate
     * the user's upcoming agenda.
     * </p>
     *
     * @param userId The unique identifier of the authenticated user.
     * @return A list of {@link Post} entities representing future events the user
     *         is attending.
     */
    @Query("SELECT ea.post FROM EventAttendee ea WHERE ea.user.id = :userId " +
            "AND ea.post.eventDate >= CURRENT_TIMESTAMP ORDER BY ea.post.eventDate ASC")
    List<Post> findPostsByUserId(@Param("userId") Long userId);

    /**
     * Removes an attendance record for a specific user and event.
     * <p>
     * Effectively performs the "Unregister" or "Leave Event" action.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @param postId The unique identifier of the post (event).
     */
    void deleteByUserIdAndPostId(Long userId, Long postId);

    /**
     * Mass deletes all attendance records for a specific post.
     * <p>
     * Necessary to prevent foreign key violations when a post is deleted.
     * </p>
     *
     * @param postId The unique identifier of the post (event).
     */
    @org.springframework.data.jpa.repository.Modifying
    @Query("DELETE FROM EventAttendee ea WHERE ea.post.id = :postId")
    void deleteByPostId(@Param("postId") Long postId);
}