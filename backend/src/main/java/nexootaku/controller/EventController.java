package nexootaku.controller;

import nexootaku.model.Post;
import nexootaku.model.PostType;
import nexootaku.repository.PostRepository;
import nexootaku.repository.EventAttendeeRepository;
import nexootaku.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST controller for managing event-related operations.
 * <p>
 * This controller handles event discovery, calendar views, geolocation
 * searches,
 * and user attendance management for anime-related events.
 * </p>
 */
@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private EventAttendeeRepository attendeeRepository;

    /**
     * Retrieves a list of upcoming events for the current user.
     *
     * @return a {@link ResponseEntity} containing a list of upcoming events.
     */
    @GetMapping("/upcoming")
    public ResponseEntity<?> getUpcomingEvents() {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity.ok(eventService.getUpcomingEvents(currentUserId));
    }

    /**
     * Retrieves events based on various filters such as date, category, or
     * location.
     * <p>
     * If {@code month} and {@code year} are provided, it returns a "lightweight"
     * list of events optimized for a calendar view, including ownership and
     * attendance status for the current user. Otherwise, it performs a
     * general paginated search based on the provided parameters.
     * </p>
     *
     * @param month     the month for the calendar view.
     * @param year      the year for the calendar view.
     * @param title     optional filter by event title.
     * @param authorId  optional filter by the creator's user ID.
     * @param eventDate optional filter for a specific date.
     * @param category  optional filter by event category.
     * @param lat       latitude for geolocation search.
     * @param lng       longitude for geolocation search.
     * @param radius    search radius in kilometers for geolocation.
     * @param page      the page number for pagination in standard search mode
     *                  (defaults to 0).
     * @return a {@link ResponseEntity} containing the filtered list of events.
     */
    @GetMapping
    public ResponseEntity<?> getEvents(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) Long authorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate eventDate,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) Double radius,
            @RequestParam(name = "page", defaultValue = "0") int page) {
        Long currentUserId = getCurrentUserId();

        // CALENDAR MODE: Returns a full (non-paginated) list for the month/year
        if (month != null && year != null) {
            LocalDateTime start = LocalDateTime.of(year, month, 1, 0, 0);
            LocalDateTime end = start.plusMonths(1).minusSeconds(1);
            List<Post> calendarEvents = postRepository.findByTypeAndEventDateBetween(PostType.EVENT, start, end);

            List<Map<String, Object>> lightCalendar = calendarEvents.stream().map(event -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", event.getId());
                map.put("titulo", event.getTitle());
                map.put("image", event.getImageUrl());
                map.put("categoria", event.getCategory());
                map.put("location_name", event.getLocationName());
                map.put("event_date", event.getEventDate());
                map.put("author_id", event.getAuthor().getId());
                map.put("author_name", event.getAuthor().getUsername());
                boolean isExpired = event.getEventDate() != null && event.getEventDate().isBefore(LocalDateTime.now());
                map.put("isExpired", isExpired);

                // User-specific relationship flags
                boolean isJoined = (currentUserId != null)
                        && attendeeRepository.existsByUserIdAndPostId(currentUserId, event.getId());
                boolean isOwner = (currentUserId != null) && event.getAuthor().getId().equals(currentUserId);

                map.put("isJoined", isJoined);
                map.put("isOwner", isOwner);

                return map;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(lightCalendar);
        }

        // SEARCH/LIST MODE: Returns paginated results (10 per page by default)
        return ResponseEntity.ok(eventService.getEventsSimplePaginated(title, authorId, eventDate, category, lat, lng,
                radius, currentUserId, page));
    }

    /**
     * Retrieves the full details of a specific event.
     *
     * @param id the unique identifier of the event.
     * @return a {@link ResponseEntity} containing the detailed event data.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getEventById(@PathVariable Long id) {
        Long currentUserId = getCurrentUserId();
        return ResponseEntity.ok(eventService.getEventDetail(id, currentUserId));
    }

    /**
     * Registers the authenticated user's attendance for an event.
     *
     * @param payload a map containing the "eventId".
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if eventId is missing or the user is not
     *                                 authenticated.
     */
    @PostMapping("/attend")
    public ResponseEntity<?> attendEvent(@RequestBody Map<String, Long> payload) {
        Long eventId = payload.get("eventId");
        if (eventId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "eventId is required");
        }

        Long userId = requireCurrentUserId();
        eventService.attendEvent(eventId, userId);

        return ResponseEntity.ok(Map.of("message", "You have joined the event!"));
    }

    /**
     * Cancels the authenticated user's attendance for an event.
     *
     * @param payload a map containing the "eventId".
     * @return a {@link ResponseEntity} with a success message.
     * @throws ResponseStatusException if eventId is missing or the user is not
     *                                 authenticated.
     */
    @PostMapping("/unattend")
    public ResponseEntity<?> unattendEvent(@RequestBody Map<String, Long> payload) {
        Long eventId = payload.get("eventId");
        if (eventId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "eventId is required");
        }

        Long userId = requireCurrentUserId();
        eventService.unattendEvent(eventId, userId);

        return ResponseEntity.ok(Map.of("message", "Assistance cancelled successfully"));
    }

    /**
     * Helper method to extract the current user's ID from the security context.
     *
     * @return the user ID if authenticated, null otherwise.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof Long) {
            return (Long) principal;
        }
        return null;
    }

    /**
     * Helper method to ensure a user ID exists in the security context.
     *
     * @return the current user's ID.
     * @throws ResponseStatusException with 401 UNAUTHORIZED if no session exists.
     */
    private Long requireCurrentUserId() {
        Long userId = getCurrentUserId();
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized: No session found");
        }
        return userId;
    }
}