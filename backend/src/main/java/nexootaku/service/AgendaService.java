package nexootaku.service;

import nexootaku.dto.AgendaItemDTO;
import nexootaku.dto.AnimeSearchDTO;
import nexootaku.model.*;
import nexootaku.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service in charge of building the user's personal calendar.
 * <p>
 * It merges two distinct data sources into a unified chronological feed:
 * <ul>
 * <li>Local community events where the user is an attendee.</li>
 * <li>External anime release schedules for series tracked by the user.</li>
 * </ul>
 * </p>
 *
 * @author NexoOtaku Team
 * @version 1.6
 */
@Service
public class AgendaService {

    @Autowired
    private EventAttendeeRepository attendeeRepository;

    @Autowired
    private AnimeRepository userAnimeRepository;

    @Autowired
    private AnimeCacheRepository animeCacheRepository;

    @Autowired
    private AnimeService animeService;

    /**
     * Aggregates events and anime releases into a single unified list.
     * <p>
     * The process follows these steps:
     * <ol>
     * <li>Retrieve community events via {@link EventAttendeeRepository}.</li>
     * <li>Retrieve tracked anime and filter out DROPPED or COMPLETED series.</li>
     * <li>Cross-reference active anime with the local {@link AnimeCache} for release dates.</li>
     * <li>Perform final sanitization and chronological sorting.</li>
     * </ol>
     * </p>
     *
     * @param userId The ID of the authenticated user.
     * @return A list of {@link AgendaItemDTO} sorted by date and time.
     */
    public List<AgendaItemDTO> getUserAgenda(Long userId) {
        List<AgendaItemDTO> agenda = new ArrayList<>();

        // 1. PROCESS EVENTS: Fetching community meetups the user is attending
        List<EventAttendee> participaciones = attendeeRepository.findByUserId(userId);
        for (EventAttendee ea : participaciones) {
            if (ea.getPost() != null) {
                agenda.add(mapPostToEventDTO(ea.getPost()));
            }
        }

        // 2. PROCESS ANIMES: Fetching tracked series
        List<UserAnime> allUserAnimes = userAnimeRepository.findByUserId(userId);

        // Map used for the final security filter to ensure consistent state
        Map<Integer, String> animeStatuses = allUserAnimes.stream()
                .collect(Collectors.toMap(
                        UserAnime::getMalId,
                        ua -> ua.getStatus() != null ? ua.getStatus().name() : "WATCHING",
                        (v1, v2) -> v1
                ));

        for (UserAnime ua : allUserAnimes) {
            Integer malId = ua.getMalId();
            String statusName = (ua.getStatus() != null) ? ua.getStatus().name() : "";

            // Do not show animes that the user is no longer actively watching
            if ("DROPPED".equalsIgnoreCase(statusName) || "COMPLETED".equalsIgnoreCase(statusName)) {
                continue;
            }

            /**
             * We only check the local cache for performance. If the data is missing,
             * the scheduled background task will eventually refresh it.
             * This avoids blocking the user on slow external API calls.
             */
            java.util.Optional<AnimeCache> cacheOpt = animeCacheRepository.findById(malId);
            if (cacheOpt.isPresent() && cacheOpt.get().getNextEpisodeAt() != null) {
                agenda.add(mapCacheToAgendaItem(cacheOpt.get()));
            }
        }

        // 3. FINAL SANITIZATION AND CHRONOLOGICAL SORTING
        return agenda.stream()
                .filter(item -> {
                    if ("ANIME".equals(item.getType())) {
                        String s = animeStatuses.get(item.getId().intValue());
                        return s != null && !"DROPPED".equalsIgnoreCase(s) && !"COMPLETED".equalsIgnoreCase(s);
                    }
                    return true;
                })
                .filter(item -> item.getDate() != null && !item.getDate().equals("Pendiente"))
                .sorted(Comparator.comparing(AgendaItemDTO::getDate)
                        .thenComparing(AgendaItemDTO::getHora))
                .collect(Collectors.toList());
    }

    /**
     * Helper that checks the local cache and applies the "upcoming episode" filter.
     * @param malId The MyAnimeList ID.
     * @param agenda The agenda list to populate.
     */
    private void checkCacheWithEmissionFilter(Integer malId, List<AgendaItemDTO> agenda) {
        animeCacheRepository.findById(malId).ifPresent(cache -> {
            if (cache.getNextEpisodeAt() != null) {
                agenda.add(mapCacheToAgendaItem(cache));
            }
        });
    }

    // --- Mapper Methods ---

    /**
     * Maps a Post entity to an AgendaItemDTO for community events.
     */
    private AgendaItemDTO mapPostToEventDTO(Post post) {
        AgendaItemDTO dto = new AgendaItemDTO();
        dto.setId(post.getId());
        dto.setType("EVENT");
        dto.setTitle(post.getTitle());
        dto.setDescription(post.getDescription());
        if (post.getEventDate() != null) {
            dto.setDate(post.getEventDate().toLocalDate().toString());
            dto.setHora(post.getEventDate().toLocalTime().toString().substring(0, 5));
        } else {
            dto.setDate("9999-12-31");
            dto.setHora("00:00");
        }
        dto.setImage(post.getImageUrl());
        dto.setTheme("Evento");
        dto.setLocation(post.getLocationName());
        return dto;
    }

    /**
     * Maps external search details to an AgendaItemDTO.
     */
    private AgendaItemDTO mapAnimeSearchDTOToAgendaItem(AnimeSearchDTO details) {
        AgendaItemDTO dto = new AgendaItemDTO();
        dto.setId(Long.valueOf(details.getMalId()));
        dto.setType("ANIME");
        dto.setTitle(details.getTitle());
        dto.setDescription("Estreno de nuevo capítulo");
        if (details.getNextEpisodeDate() != null) {
            dto.setDate(details.getNextEpisodeDate().toLocalDate().toString());
            dto.setHora(details.getNextEpisodeDate().toLocalTime().toString().substring(0, 5));
        } else {
            dto.setDate("Pendiente");
            dto.setHora("--:--");
        }
        dto.setImage(details.getImageUrl());
        dto.setTheme("Anime");
        dto.setLocation(null);
        return dto;
    }

    /**
     * Maps a cached anime record to an AgendaItemDTO.
     */
    private AgendaItemDTO mapCacheToAgendaItem(AnimeCache cache) {
        AgendaItemDTO dto = new AgendaItemDTO();
        dto.setId(Long.valueOf(cache.getMalId()));
        dto.setType("ANIME");
        dto.setTitle(cache.getTitle());
        dto.setDescription("Estreno de nuevo capítulo");
        if (cache.getNextEpisodeAt() != null) {
            dto.setDate(cache.getNextEpisodeAt().toLocalDate().toString());
            dto.setHora(cache.getNextEpisodeAt().toLocalTime().toString().substring(0, 5));
        } else {
            dto.setDate("Pendiente");
            dto.setHora("--:--");
        }
        dto.setImage(cache.getImageUrl());
        dto.setTheme("Anime");
        dto.setLocation(null);
        return dto;
    }
}