package nexootaku.repository;

import nexootaku.model.Community;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for managing {@link Community} persistence.
 * <p>
 * This interface handles the retrieval of community hubs, focusing on discovery
 * via search
 * and relationship-based filtering (ownership vs. membership).
 * </p>
 * Note: Method names are maintained for full compatibility with existing
 * service logic.
 */
@Repository
public interface CommunityRepository extends JpaRepository<Community, Long> {

    /**
     * Searches for communities whose name contains the specified string.
     *
     * @param name The substring to search for.
     * @return A list of matching {@link Community} entities, case-insensitive.
     */
    Page<Community> findByNameContainingIgnoreCase(String name, Pageable pageable);

    /**
     * Retrieves all communities created by a specific user (Owner).
     *
     * @param creatorId The unique identifier of the user who created the community.
     * @return A list of communities owned by the user.
     */
    Page<Community> findByCreatorId(Long creatorId, Pageable pageable);

    /**
     * Retrieves all communities that a specific user has joined as a member.
     * <p>
     * This query navigates the relationship through the CommunityMember join table.
     * </p>
     *
     * @param userId The unique identifier of the member.
     * @return A list of communities where the user is a participant.
     */
    @Query("SELECT cm.community FROM CommunityMember cm WHERE cm.user.id = :userId")
    Page<Community> findByMemberId(@Param("userId") Long userId, Pageable pageable);

    /**
     * Retrieves a distinct list of communities where the user is either the creator
     * OR a member.
     * <p>
     * Primarily used for populating the global "My Communities" view in the user
     * profile.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @return A comprehensive list of all communities related to the user.
     */
    @Query("SELECT DISTINCT c FROM Community c " +
            "LEFT JOIN CommunityMember cm ON c.id = cm.community.id " +
            "WHERE c.creator.id = :userId OR cm.user.id = :userId")
    List<Community> findAllUserRelated(@Param("userId") Long userId);
}