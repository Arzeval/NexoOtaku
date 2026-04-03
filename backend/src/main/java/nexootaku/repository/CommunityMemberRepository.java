package nexootaku.repository;

import nexootaku.model.CommunityMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for managing {@link CommunityMember} persistence.
 * <p>
 * This interface provides methods to handle the membership status of users
 * within
 * communities, including joining, leaving, and verifying active participation.
 * </p>
 */
@Repository
public interface CommunityMemberRepository extends JpaRepository<CommunityMember, Long> {

    /**
     * Checks if a specific user is already a member of a given community.
     *
     * @param userId      The unique identifier of the user.
     * @param communityId The unique identifier of the community.
     * @return true if the membership exists, false otherwise.
     */
    boolean existsByUserIdAndCommunityId(Long userId, Long communityId);

    /**
     * Retrieves a specific membership record for a user and community pair.
     *
     * @param userId      The unique identifier of the user.
     * @param communityId The unique identifier of the community.
     * @return An {@link Optional} containing the membership if found.
     */
    Optional<CommunityMember> findByUserIdAndCommunityId(Long userId, Long communityId);

    /**
     * Calculates the total number of members in a specific community.
     *
     * @param communityId The unique identifier of the community.
     * @return The total count of members.
     */
    long countByCommunityId(Long communityId);

    /**
     * Retrieves all community memberships for a specific user.
     * <p>
     * This is useful for displaying a list of "Joined Communities"
     * from the user's profile perspective.
     * </p>
     *
     * @param userId The unique identifier of the user.
     * @return A list of {@link CommunityMember} records for the user.
     */
    List<CommunityMember> findAllByUserId(Long userId);
}