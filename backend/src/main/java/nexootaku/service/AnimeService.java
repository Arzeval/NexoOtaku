package nexootaku.service;

import nexootaku.dto.AnimeSearchDTO;
import nexootaku.model.AnimeStatus;
import nexootaku.model.User;
import nexootaku.model.UserAnime;
import nexootaku.model.AnimeCache;
import nexootaku.repository.AnimeRepository;
import nexootaku.repository.UserRepository;
import nexootaku.repository.AnimeCacheRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service handling anime-related logic, including integration with the Jikan
 * API (MyAnimeList),
 * automatic translations, release schedule calculations, and local caching.
 * <p>
 * This service manages the lifecycle of anime metadata, ensuring that users
 * have access to
 * localized descriptions and accurate airing schedules synchronized with
 * Japanese broadcast times.
 * </p>
 */
@Service
public class AnimeService {

    @Autowired
    private AnimeRepository userAnimeRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private AnimeCacheRepository animeCacheRepository;

    /** Base URL for the Jikan (MyAnimeList) API. */
    private final String JIKAN_URL = "https://api.jikan.moe/v4/anime";

    // --- 1. QUICK SEARCH ---

    /**
     * Searches for anime series by title using the Jikan API.
     * <p>
     * Performs a lightweight search limited to 5 results to provide quick
     * suggestions during user input.
     * </p>
     * 
     * @param query The search keyword or title.
     * @return A list of matching {@link AnimeSearchDTO} results.
     */
    public List<AnimeSearchDTO> searchAnime(String query) {
        RestTemplate restTemplate = new RestTemplate();
        String url = JIKAN_URL + "?q=" + query + "&limit=5";

        try {
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            List<Map<String, Object>> data = (List<Map<String, Object>>) response.get("data");

            return data.stream().map(item -> {
                Map<String, Object> images = (Map<String, Object>) item.get("images");
                String imageUrl = (String) ((Map<String, Object>) images.get("jpg")).get("image_url");

                Integer episodes = (item.get("episodes") != null) ? (Integer) item.get("episodes") : null;
                Double score = (item.get("score") != null) ? Double.valueOf(item.get("score").toString()) : null;
                String statusRaw = (String) item.get("status");

                LocalDateTime nextEp = null;
                if ("Currently Airing".equalsIgnoreCase(statusRaw)) {
                    Map<String, Object> broadcast = (Map<String, Object>) item.get("broadcast");
                    String broadcastStr = (broadcast != null) ? (String) broadcast.get("string") : null;
                    nextEp = (broadcastStr != null) ? calculateNextEpisode(broadcastStr) : null;
                }

                Map<String, Object> aired = (Map<String, Object>) item.get("aired");
                LocalDate startDate = (aired != null && aired.get("from") != null)
                        ? LocalDate.parse(((String) aired.get("from")).substring(0, 10))
                        : null;

                return new AnimeSearchDTO(
                        (Integer) item.get("mal_id"),
                        (String) item.get("title"),
                        imageUrl,
                        translateStatus(statusRaw),
                        episodes, startDate, null, null, score, nextEp);
            }).collect(Collectors.toList());
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Error en Jikan");
        }
    }

    // --- 2. EXACT DETAILS ---

    /**
     * Fetches full details for a specific anime, managing synopsis translation and
     * caching.
     * <p>
     * If the anime exists in the local cache, it returns the cached Spanish
     * synopsis.
     * Otherwise, it fetches data from Jikan, translates it via external API, and
     * saves it.
     * </p>
     * 
     * @param malId The unique MyAnimeList identifier.
     * @return Detailed information mapped to {@link AnimeSearchDTO}.
     */
    public AnimeSearchDTO getAnimeDetails(Integer malId) {
        RestTemplate restTemplate = new RestTemplate();
        String url = JIKAN_URL + "/" + malId;

        try {
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            Map<String, Object> item = (Map<String, Object>) response.get("data");

            String rawStatus = (String) item.get("status");
            Double score = (item.get("score") != null) ? Double.valueOf(item.get("score").toString()) : null;
            Integer episodes = (item.get("episodes") != null) ? (Integer) item.get("episodes") : null;
            String imageUrl = (String) ((Map<String, Object>) ((Map<String, Object>) item.get("images")).get("jpg"))
                    .get("image_url");

            LocalDateTime nextAt = null;
            String broadcastStr = null;
            if ("Currently Airing".equalsIgnoreCase(rawStatus)) {
                Map<String, Object> broadcast = (Map<String, Object>) item.get("broadcast");
                broadcastStr = (broadcast != null) ? (String) broadcast.get("string") : null;
                nextAt = (broadcastStr != null) ? calculateNextEpisode(broadcastStr) : null;
            }

            Map<String, Object> aired = (Map<String, Object>) item.get("aired");
            LocalDate start = (aired.get("from") != null)
                    ? LocalDate.parse(((String) aired.get("from")).substring(0, 10))
                    : null;
            LocalDate end = (aired.get("to") != null) ? LocalDate.parse(((String) aired.get("to")).substring(0, 10))
                    : null;

            String synopsisEs;
            Optional<AnimeCache> cachedOpt = animeCacheRepository.findById(malId);

            if (cachedOpt.isPresent()) {
                AnimeCache cached = cachedOpt.get();
                synopsisEs = cached.getSynopsisEs();

                if (nextAt != null) {
                    cached.setNextEpisodeAt(nextAt);
                    cached.setBroadcast(broadcastStr);
                    animeCacheRepository.save(cached);
                }
            } else {
                synopsisEs = translateToSpanish((String) item.get("synopsis"));
                AnimeCache newCache = new AnimeCache();
                newCache.setMalId(malId);
                newCache.setTitle((String) item.get("title"));
                newCache.setSynopsisEs(synopsisEs);
                newCache.setImageUrl(imageUrl);
                newCache.setNextEpisodeAt(nextAt);
                newCache.setBroadcast(broadcastStr);
                animeCacheRepository.save(newCache);
            }

            return new AnimeSearchDTO(
                    malId, (String) item.get("title"),
                    imageUrl, translateStatus(rawStatus), episodes, start, end, synopsisEs, score, nextAt);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Anime no encontrado");
        }
    }

    // --- 3. TRACKING ---

    /**
     * Registers or updates an anime series in a user's personal list.
     * <p>
     * This method also refreshes the "Next Episode" date for the user's agenda
     * by fetching the latest airing info.
     * </p>
     * 
     * @param userId     The ID of the user.
     * @param malId      The MAL ID of the anime.
     * @param statusName The watch status (WATCHING, COMPLETED, etc.).
     * @return The saved {@link UserAnime} record.
     */
    public UserAnime trackAnime(Long userId, Integer malId, String statusName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        UserAnime tracker = userAnimeRepository.findByUserIdAndMalId(userId, malId)
                .orElse(new UserAnime());

        tracker.setUser(user);
        tracker.setMalId(malId);

        try {
            tracker.setStatus(AnimeStatus.valueOf(statusName.toUpperCase()));
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado no válido");
        }

        AnimeSearchDTO details = getAnimeDetails(malId);
        tracker.setNextEpisodeAt(details.getNextEpisodeDate());
        tracker.setUpdatedAt(LocalDateTime.now());

        return userAnimeRepository.save(tracker);
    }

    // --- TRANSLATION AND UTILITIES ---

    /**
     * Translates synopsis from English to Spanish using the Lingva API.
     * <p>
     * Includes text sanitization to remove bracketed citations and redundant spaces
     * before sending to the translation engine.
     * </p>
     * 
     * @param text English text.
     * @return Translated Spanish text.
     */
    private String translateToSpanish(String text) {
        if (text == null || text.isEmpty())
            return "Sin descripción.";
        String cleanLine = text.replaceAll("\\[.*?\\]", "").replaceAll(",+", ",").replaceAll("[\\r\\n]+", " ")
                .replaceAll("\\s{2,}", " ").trim();
        try {
            int limit = Math.min(cleanLine.length(), 800);
            String textToTranslate = cleanLine.substring(0, limit);
            if (limit == 800 && textToTranslate.contains(".")) {
                textToTranslate = textToTranslate.substring(0, textToTranslate.lastIndexOf(".") + 1);
            }
            String encodedText = URLEncoder.encode(textToTranslate, StandardCharsets.UTF_8);
            String url = "https://lingva.ml/api/v1/en/es/" + encodedText;
            RestTemplate restTemplate = new RestTemplate();
            Map<String, Object> res = restTemplate.getForObject(url, Map.class);
            if (res != null && res.containsKey("translation")) {
                return URLDecoder.decode((String) res.get("translation"), StandardCharsets.UTF_8).replace("+", " ")
                        .replaceAll("\\s{2,}", " ");
            }
            return textToTranslate;
        } catch (Exception e) {
            return cleanLine;
        }
    }

    /**
     * Maps API airing status to user-friendly Spanish terms.
     *
     * @param status The raw status string from the API.
     * @return The translated status string.
     */
    private String translateStatus(String status) {
        if (status == null)
            return "Desconocido";
        return switch (status) {
            case "Finished Airing" -> "Finalizado";
            case "Currently Airing" -> "En emisión";
            case "Not yet aired" -> "Próximamente";
            default -> status;
        };
    }

    /**
     * Calculates the next episode release date/time in the system's local timezone.
     * <p>
     * Parses the Jikan broadcast string, treats it as <b>Asia/Tokyo (JST)</b>,
     * and shifts the timestamp to the server's local zone.
     * </p>
     * 
     * @param broadcastStr String like "Saturdays at 23:00 (JST)".
     * @return The local {@link LocalDateTime} of the next broadcast.
     */
    private LocalDateTime calculateNextEpisode(String broadcastStr) {
        try {
            if (broadcastStr == null || !broadcastStr.contains(" at "))
                return null;
            String[] parts = broadcastStr.split(" at ");
            String dayPart = parts[0].replace("s", "").toUpperCase();
            String timePart = parts[1].split(" ")[0];
            DayOfWeek day = DayOfWeek.valueOf(dayPart);
            LocalTime time = LocalTime.parse(timePart);
            ZonedDateTime nextJp = ZonedDateTime.now(ZoneId.of("Asia/Tokyo")).with(TemporalAdjusters.nextOrSame(day))
                    .with(time).withSecond(0).withNano(0);
            if (nextJp.isBefore(ZonedDateTime.now(ZoneId.of("Asia/Tokyo"))))
                nextJp = nextJp.plusWeeks(1);
            return nextJp.withZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime();
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Retrieves the complete anime tracking list for a user.
     *
     * @param userId The unique identifier of the user.
     * @return A list of {@link UserAnime} entities representing the tracked series.
     */
    public List<UserAnime> getUserList(Long userId) {
        return userAnimeRepository.findByUserId(userId);
    }

    /**
     * <b>Daily Background Task:</b> Updates all cached anime metadata.
     * <p>
     * Runs every day at 4:00 AM. Uses a delay between requests to respect
     * Jikan's rate limits (403/429 prevention).
     * </p>
     */
    @Scheduled(cron = "0 0 4 * * *")
    public void updateAnimeCacheBackground() {
        System.out.println("Iniciando actualización nocturna de la caché de animes...");
        List<AnimeCache> cachedAnimes = animeCacheRepository.findAll();
        for (AnimeCache cache : cachedAnimes) {
            try {
                getAnimeDetails(cache.getMalId());
                Thread.sleep(500);
            } catch (Exception e) {
                System.err.println(
                        "Error actualizando en background el anime ID: " + cache.getMalId() + " - " + e.getMessage());
            }
        }
        System.out.println("Actualización nocturna completada.");
    }

    /**
     * <b>Weekly Maintenance Task:</b> Cleans up orphaned cache entries.
     * <p>
     * Runs every Sunday at 3:00 AM. Deletes entries from {@code AnimeCache}
     * that are no longer associated with any user's tracking list.
     * </p>
     */
    @Scheduled(cron = "0 0 3 * * SUN")
    public void cleanupUnusedCache() {
        System.out.println("Iniciando limpieza de animes huérfanos en la caché...");
        animeCacheRepository.deleteUntrackedAnimes();
        System.out.println("Limpieza de animes completada.");
    }

    /**
     * <b>Hourly Task:</b> Shifts release dates for the next week.
     * <p>
     * Checks for tracked anime whose scheduled "Next Episode" date has passed
     * and increments them by 7 days.
     * </p>
     */
    @Scheduled(cron = "0 0 * * * *")
    public void refreshNextEpisodes() {
        LocalDateTime now = LocalDateTime.now();
        List<UserAnime> expiredTracks = userAnimeRepository.findAllByNextEpisodeAtBefore(now);
        if (!expiredTracks.isEmpty()) {
            for (UserAnime track : expiredTracks) {
                if (track.getNextEpisodeAt() != null) {
                    track.setNextEpisodeAt(track.getNextEpisodeAt().plusWeeks(1));
                    userAnimeRepository.save(track);
                }
            }
        }
    }
}