package nexootaku.service;

import nexootaku.model.EventAttendee;
import nexootaku.model.Post;
import nexootaku.model.PostType;
import nexootaku.model.User;
import nexootaku.repository.EventAttendeeRepository;
import nexootaku.repository.PostRepository;
import nexootaku.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service responsible for managing community events and user attendance.
 * <p>
 * It handles the lifecycle of event participation, including joining/leaving
 * meetups,
 * filtering events by proximity (geospatial), and enforcing temporal
 * constraints
 * (e.g., preventing interaction with expired events).
 * </p>
 * * @version 1.9: Added isExpired flag for past events and attendance security.
 */
@Service
public class EventService {

    @Autowired
    private EventAttendeeRepository attendeeRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Retrieves a list of upcoming events.
     * <p>
     * If a userId is provided, it returns events the user is attending.
     * Otherwise, it returns the top 5 upcoming events globally.
     * </p>
     *
     * @param userId The ID of the authenticated user (Optional).
     * @return A list of simplified event maps.
     */
    public List<Map<String, Object>> getUpcomingEvents(Long userId) {
        List<Post> events;
        if (userId != null) {
            events = attendeeRepository.findPostsByUserId(userId);
        } else {
            events = postRepository.findTop5ByTypeAndEventDateAfterOrderByEventDateAsc(PostType.EVENT,
                    LocalDateTime.now());
        }

        return events.stream().map(event -> {
            Map<String, Object> map = mapToSimpleEventMap(event);
            boolean isOwner = (userId != null) && event.getAuthor().getId().equals(userId);
            map.put("isOwner", isOwner);
            return map;
        }).collect(Collectors.toList());
    }

    /**
     * Retrieves events based on complex filters including geolocation and title
     * keyword.
     *
     * @param title         The title to search for.
     * @param authorId      The ID of the event author.
     * @param eventDate     The date of the event.
     * @param category      The category of the event.
     * @param lat           The user's latitude.
     * @param lng           The user's longitude.
     * @param radius        The search radius.
     * @param currentUserId The user ID to check for 'isJoined' and 'isOwner'
     *                      metadata.
     * @param page          The page number.
     * @return A list of events matching the filter criteria.
     */
    public Map<String, Object> getEventsSimplePaginated(String title, Long authorId, LocalDate eventDate,
            String category, Double lat, Double lng, Double radius,
            Long currentUserId, int page) {
        Pageable pageable = PageRequest.of(page, 10); // 10 events per page

        Page<Post> eventPage = postRepository.filterPostsWithDistance(
                PostType.EVENT, authorId, title, eventDate, category, lat, lng, radius, pageable);

        List<Map<String, Object>> content = eventPage.getContent().stream()
                .map(event -> {
                    Map<String, Object> map = mapToSimpleEventMap(event);
                    map.put("isJoined", (currentUserId != null)
                            && attendeeRepository.existsByUserIdAndPostId(currentUserId, event.getId()));
                    map.put("isOwner", (currentUserId != null) && event.getAuthor().getId().equals(currentUserId));
                    return map;
                }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("currentPage", eventPage.getNumber());
        response.put("totalPages", eventPage.getTotalPages());
        response.put("totalElements", eventPage.getTotalElements());
        response.put("hasNext", eventPage.hasNext());

        return response;
    }

    /**
     * Maps an event Post to a simple map structure for list views.
     * <p>
     * Calculates the {@code isExpired} status based on the current system time.
     * </p>
     *
     * @param event The event entity to map.
     * @return A map containing basic event details.
     */
    private Map<String, Object> mapToSimpleEventMap(Post event) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", event.getId());
        map.put("titulo", event.getTitle());
        map.put("image", event.getImageUrl());
        map.put("categoria", event.getCategory());
        map.put("location_name", event.getLocationName());
        map.put("event_date", event.getEventDate());

        // Temporal Logic: Mark if the event has already passed
        boolean isExpired = event.getEventDate() != null && event.getEventDate().isBefore(LocalDateTime.now());
        map.put("isExpired", isExpired);

        map.put("author_id", event.getAuthor().getId());
        map.put("author_name", event.getAuthor().getUsername());
        map.put("author_avatar", event.getAuthor().getProfileImage());
        return map;
    }

    /**
     * Retrieves full details for a specific event, including the participants list
     * and geographic coordinates.
     *
     * @param id            The event (Post) ID.
     * @param currentUserId The user ID for metadata calculations.
     * @return A detailed map of the event.
     * @throws ResponseStatusException if the post is not found or is not of type
     *                                 EVENT.
     */
    public Map<String, Object> getEventDetail(Long id, Long currentUserId) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró el evento"));

        if (post.getType() != PostType.EVENT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El post no es un evento");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", post.getId());
        response.put("type", post.getType());
        response.put("title", post.getTitle());
        response.put("imageUrl", post.getImageUrl());

        Map<String, Object> authorData = new HashMap<>();
        authorData.put("id", post.getAuthor().getId());
        authorData.put("username", post.getAuthor().getUsername());
        authorData.put("avatar", post.getAuthor().getProfileImage());
        response.put("author", authorData);

        Map<String, Object> eventDetails = new HashMap<>();
        eventDetails.put("date", post.getEventDate());
        eventDetails.put("locationName", post.getLocationName());
        eventDetails.put("description", post.getDescription());

        boolean isExpired = post.getEventDate() != null && post.getEventDate().isBefore(LocalDateTime.now());
        eventDetails.put("isExpired", isExpired);

        Map<String, Object> coords = new HashMap<>();
        coords.put("lat", post.getLocationLat() != null ? post.getLocationLat() : 0.0);
        coords.put("lng", post.getLocationLng() != null ? post.getLocationLng() : 0.0);
        eventDetails.put("coordinates", coords);

        boolean isJoined = (currentUserId != null) && attendeeRepository.existsByUserIdAndPostId(currentUserId, id);
        boolean isOwner = (currentUserId != null) && post.getAuthor().getId().equals(currentUserId);

        eventDetails.put("isJoined", isJoined);
        eventDetails.put("isOwner", isOwner);

        List<EventAttendee> attendees = attendeeRepository.findByPostId(id);
        eventDetails.put("participantsCount", attendees.size());

        eventDetails.put("participants", attendees.stream().map(a -> {
            Map<String, Object> pData = new HashMap<>();
            pData.put("id", a.getUser().getId());
            pData.put("username", a.getUser().getUsername());
            pData.put("avatar", a.getUser().getProfileImage());
            return pData;
        }).collect(Collectors.toList()));

        response.put("eventDetails", eventDetails);
        return response;
    }

    /**
     * Registers a user's attendance for an event.
     * <p>
     * <b>Security:</b> Prevents users from joining events that have already
     * finished.
     * </p>
     *
     * @param postId The event ID.
     * @param userId The user ID.
     */
    @Transactional
    public void attendEvent(Long postId, Long userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento no encontrado"));

        if (post.getEventDate() != null && post.getEventDate().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No puedes unirte a un evento que ya ha finalizado");
        }

        if (attendeeRepository.existsByUserIdAndPostId(userId, postId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ya estás apuntado");
        }

        User user = userRepository.findById(userId).orElseThrow();
        EventAttendee attendee = new EventAttendee();
        attendee.setUser(user);
        attendee.setPost(post);
        attendee.setStatus(EventAttendee.AttendanceStatus.GOING);
        attendeeRepository.save(attendee);
    }

    /**
     * Removes a user's attendance from an event.
     * <p>
     * <b>Security:</b> Prevents users from leaving events that have already
     * finished.
     * </p>
     *
     * @param postId The event ID.
     * @param userId The user ID.
     */
    @Transactional
    public void unattendEvent(Long postId, Long userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento no encontrado"));

        if (post.getEventDate() != null && post.getEventDate().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No puedes desapuntarte de un evento que ya ha finalizado");
        }

        EventAttendee attendee = attendeeRepository.findByUserIdAndPostId(userId, postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No estás apuntado"));
        attendeeRepository.delete(attendee);
    }
}