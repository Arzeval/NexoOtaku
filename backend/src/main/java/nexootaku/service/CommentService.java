package nexootaku.service;

import nexootaku.model.Comment;
import nexootaku.model.User;
import nexootaku.repository.CommentRepository;
import nexootaku.repository.UserRepository;
import nexootaku.repository.PostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service responsible for managing user interactions through comments.
 * <p>
 * It handles the creation of new comments, ensures data integrity by verifying
 * the existence of parent posts, and provides paginated retrieval of
 * comment feeds for the frontend.
 * </p>
 */
@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    /**
     * Persists a new comment linked to an author and a specific post.
     * <p>
     * This method validates that both the author and the target post exist
     * before saving to prevent orphaned comments or foreign key violations.
     * </p>
     *
     * @param authorId The unique identifier of the user writing the comment.
     * @param postId   The unique identifier of the post being commented on.
     * @param content  The text content of the comment.
     * @return The saved {@link Comment} entity.
     * @throws ResponseStatusException if the user or post is not found.
     */
    @Transactional
    public Comment addComment(Long authorId, Long postId, String content) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        // Validation: Prevent saving comments for non-existent or deleted posts
        if (!postRepository.existsById(postId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El post al que intentas comentar no existe");
        }

        Comment comment = new Comment();
        comment.setContent(content);
        comment.setPostId(postId);
        comment.setAuthor(author);

        return commentRepository.save(comment);
    }

    /**
     * Retrieves a paginated list of comments for a post, transformed for API consumption.
     * <p>
     * Returns a map containing the comment list and pagination metadata (current page,
     * total elements, etc.) to facilitate infinite scrolling or paged navigation
     * in the mobile/web interface.
     * </p>
     *
     * @param postId The ID of the post whose comments are being requested.
     * @param page   The page number to retrieve (starting from 0).
     * @return A {@link Map} containing the serialized comment data and page metadata.
     */
    public Map<String, Object> getCommentsByPostPaginated(Long postId, int page) {
        // Request 10 comments per page to balance load and UX
        Pageable pageable = PageRequest.of(page, 10);

        Page<Comment> commentPage = commentRepository.findByPostIdOrderByCreatedAtDesc(postId, pageable);

        List<Map<String, Object>> content = commentPage.getContent().stream()
                .map(c -> Map.<String, Object>of(
                        "id", c.getId(),
                        "content", c.getContent(),
                        "authorId", c.getAuthor().getId(),
                        "authorName", c.getAuthor().getUsername(),
                        "authorAvatar", (c.getAuthor().getProfileImage() != null) ? c.getAuthor().getProfileImage() : "",
                        "createdAt", c.getCreatedAt()
                )).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("currentPage", commentPage.getNumber());
        response.put("totalPages", commentPage.getTotalPages());
        response.put("totalElements", commentPage.getTotalElements());
        response.put("hasNext", commentPage.hasNext());

        return response;
    }
}