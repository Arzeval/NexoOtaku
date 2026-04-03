package nexootaku.repository;

import nexootaku.model.AnimeCache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * Repository interface for managing {@link AnimeCache} persistence.
 * <p>
 * This repository handles the local storage of anime metadata retrieved from
 * external APIs,
 * providing methods for standard CRUD operations and custom maintenance tasks.
 * </p>
 */
@Repository
public interface AnimeCacheRepository extends JpaRepository<AnimeCache, Integer> {

    /**
     * Removes anime entries from the cache that are no longer being tracked by any
     * user.
     * <p>
     * This maintenance query identifies records in the {@code AnimeCache} table
     * whose
     * {@code malId} is not present in the {@code UserAnime} table.
     * </p>
     *
     * @Modifying indicates that this is a DML (Data Manipulation Language)
     *            operation
     *            rather than a standard select query.
     * @Transactional ensures that the deletion is performed within a transaction
     *                context to maintain database consistency.
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM AnimeCache a WHERE a.malId NOT IN (SELECT u.malId FROM UserAnime u)")
    void deleteUntrackedAnimes();
}