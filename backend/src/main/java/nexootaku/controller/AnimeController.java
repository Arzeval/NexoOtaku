package nexootaku.controller;

import nexootaku.dto.AnimeSearchDTO;
import nexootaku.dto.AnimeTrackDTO;
import nexootaku.model.UserAnime;
import nexootaku.service.AnimeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * REST controller for managing anime-related operations.
 * <p>
 * Provides endpoints for searching anime, retrieving specific details,
 * and managing user-specific anime tracking lists.
 * </p>
 */
@RestController
@RequestMapping("/api/anime")
@CrossOrigin(origins = "*")
public class AnimeController {

    @Autowired
    private AnimeService animeService;

    /**
     * Searches for anime based on a text query.
     *
     * @param query the search term provided by the user.
     * @return a {@link ResponseEntity} containing a list of {@link AnimeSearchDTO}.
     */
    @GetMapping("/search")
    public ResponseEntity<List<AnimeSearchDTO>> search(@RequestParam("query") String query) {
        return ResponseEntity.ok(animeService.searchAnime(query));
    }

    /**
     * Retrieves detailed information for a specific anime by its ID.
     *
     * @param id the unique identifier of the anime (MAL ID).
     * @return a {@link ResponseEntity} containing the {@link AnimeSearchDTO} details.
     */
    @GetMapping("/{id}")
    public ResponseEntity<AnimeSearchDTO> getDetails(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(animeService.getAnimeDetails(id));
    }

    /**
     * Adds or updates an anime in the authenticated user's tracking list.
     *
     * @param dto the data transfer object containing the anime ID and status.
     * @return a {@link ResponseEntity} containing the updated {@link UserAnime} entity.
     * @throws ResponseStatusException if the user is not authenticated.
     */
    @PostMapping("/track")
    public ResponseEntity<UserAnime> trackAnime(@RequestBody AnimeTrackDTO dto) {
        Long userId = requireCurrentUserId();

        return ResponseEntity.ok(animeService.trackAnime(
                userId,
                dto.getMalId(),
                dto.getStatus()));
    }

    /**
     * Retrieves the anime tracking list for a specific user.
     *
     * @param userId the ID of the user whose list is being requested.
     * @return a {@link ResponseEntity} containing a list of {@link UserAnime}.
     */
    @GetMapping("/list/{userId}")
    public ResponseEntity<List<UserAnime>> getUserList(@PathVariable("userId") Long userId) {
        return ResponseEntity.ok(animeService.getUserList(userId));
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
     * @throws ResponseStatusException with 401 UNAUTHORIZED status if the session is missing.
     */
    private Long requireCurrentUserId() {
        Long userId = getCurrentUserId();
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized: No session found");
        }
        return userId;
    }
}