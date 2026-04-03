package nexootaku.service;

import nexootaku.model.Follow;
import nexootaku.model.User;
import nexootaku.repository.FollowRepository;
import nexootaku.repository.UserRepository;
import nexootaku.security.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * Service responsible for managing user accounts, authentication, and social
 * interactions.
 * <p>
 * This class handles core identity features including JWT-based login,
 * multi-step registration
 * with email verification, profile customization, and the follower/following
 * social graph.
 * </p>
 */
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FollowRepository followRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private ImageStorageService imageStorageService;

    // --- 1. PERFIL Y SOCIAL ---

    /**
     * Retrieves a public user profile enriched with social statistics and
     * relationship metadata.
     *
     * @param userId     The ID of the user profile being requested.
     * @param observerId The ID of the user requesting the profile (to check
     *                   following status).
     * @return A map containing public profile data and social counts.
     * @throws ResponseStatusException if the user is not found.
     */
    public Map<String, Object> getUserProfile(Long userId, Long observerId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no existe"));

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("normalisedUsername", user.getNormalisedUsername());
        response.put("avatar", (user.getProfileImage() != null) ? user.getProfileImage() : "");
        response.put("bannerUrl", (user.getBannerImage() != null) ? user.getBannerImage() : "");
        response.put("description", (user.getDescription() != null) ? user.getDescription() : "");
        response.put("joinDate", user.getCreatedAt());
        response.put("role", (user.getRole() != null) ? user.getRole().toLowerCase() : "user");

        response.put("followersCount", followRepository.countByFollowedId(userId));
        response.put("followingCount", followRepository.countByFollowerId(userId));

        boolean isFollowing = false;
        if (observerId != null && !observerId.equals(userId)) {
            isFollowing = followRepository.existsByFollowerIdAndFollowedId(observerId, userId);
        }
        response.put("isFollowing", isFollowing);

        return response;
    }

    /**
     * Toggles the follow relationship between two users.
     * <p>
     * If the relationship exists, it is deleted (unfollow). Otherwise, it is
     * created (follow).
     * </p>
     *
     * @param followerId The ID of the user initiating the action.
     * @param followedId The ID of the user being followed/unfollowed.
     * @return true if now following, false if now unfollowed.
     * @throws ResponseStatusException if attempting to self-follow or user is
     *                                 missing.
     */
    @Transactional
    public boolean toggleFollow(Long followerId, Long followedId) {
        if (followerId.equals(followedId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No puedes seguirte a ti mismo");
        }

        if (followRepository.existsByFollowerIdAndFollowedId(followerId, followedId)) {
            followRepository.deleteByFollowerIdAndFollowedId(followerId, followedId);
            return false;
        } else {
            User follower = userRepository.findById(followerId).orElseThrow();
            User followed = userRepository.findById(followedId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

            Follow follow = new Follow();
            follow.setFollower(follower);
            follow.setFollowed(followed);
            followRepository.save(follow);
            return true;
        }
    }

    /**
     * Retrieves the list of users who are following the specified user.
     *
     * @param userId The ID of the user to get followers for.
     * @return A list of user maps representing the followers.
     */
    public List<Map<String, Object>> getFollowers(Long userId) {
        if (!userRepository.existsById(userId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado");

        return followRepository.findByFollowedId(userId).stream()
                .map(follow -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", follow.getFollower().getId());
                    map.put("username", follow.getFollower().getUsername());
                    map.put("avatar",
                            follow.getFollower().getProfileImage() != null ? follow.getFollower().getProfileImage()
                                    : "");
                    return map;
                }).collect(Collectors.toList());
    }

    /**
     * Retrieves the list of users that the specified user is following.
     *
     * @param userId The ID of the user to get following list for.
     * @return A list of user maps representing the followed users.
     */
    public List<Map<String, Object>> getFollowing(Long userId) {
        if (!userRepository.existsById(userId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado");

        return followRepository.findByFollowerId(userId).stream()
                .map(follow -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", follow.getFollowed().getId());
                    map.put("username", follow.getFollowed().getUsername());
                    map.put("avatar",
                            follow.getFollowed().getProfileImage() != null ? follow.getFollowed().getProfileImage()
                                    : "");
                    return map;
                }).collect(Collectors.toList());
    }

    /**
     * Authenticates a user and generates a JWT token.
     * <p>
     * Requires the account to be verified via email before allowing access.
     * </p>
     *
     * @param user Object containing email and raw password.
     * @return A valid JWT token.
     * @throws ResponseStatusException if authentication fails or account is
     *                                 unverified.
     */
    public String login(User user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El email es obligatorio");
        }

        User foundUser = userRepository.findByEmail(user.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));

        if (!foundUser.getIsVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Debes verificar tu cuenta primero");
        }

        if (passwordEncoder.matches(user.getPassword(), foundUser.getPassword())) {
            return jwtService.generateToken(foundUser.getId());
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Contraseña incorrecta");
    }

    /**
     * Registers a new user account and triggers the email verification process.
     * <p>
     * Normalizes the username to prevent duplicate accounts with different
     * casing/spacing.
     * </p>
     *
     * @param user The user details for registration.
     * @return A status message indicating the code was sent.
     * @throws ResponseStatusException if the username is taken or email delivery
     *                                 fails.
     */
    @Transactional
    public Map<String, String> register(User user) {
        if (user.getUsername() == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username requerido");
        String normalizedUsername = user.getUsername().trim().toLowerCase().replace(" ", "");
        if (userRepository.findByNormalisedUsername(normalizedUsername).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username ya existe");
        }
        User newUser = new User();
        newUser.setUsername(user.getUsername());
        newUser.setNormalisedUsername(normalizedUsername);
        newUser.setEmail(user.getEmail());
        newUser.setPassword(passwordEncoder.encode(user.getPassword()));
        newUser.setCreatedAt(LocalDateTime.now());
        newUser.setRole("USER");
        newUser.setIsVerified(false);

        String code = String.format("%06d", new Random().nextInt(999999));
        newUser.setVerificationCode(code);

        userRepository.save(newUser);

        try {
            emailService.sendVerificationEmail(newUser.getEmail(), code);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error al enviar email");
        }

        return Map.of("message", "Código enviado a tu email.");
    }

    /**
     * Validates the 6-digit code sent via email to activate a user account.
     *
     * @param email The user's email.
     * @param code  The verification code provided by the user.
     * @return A JWT token upon successful verification.
     */
    public String verifyUser(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        if (user.getIsVerified())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ya verificado");
        if (!code.equals(user.getVerificationCode()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código incorrecto");

        user.setIsVerified(true);
        user.setVerificationCode(null);
        userRepository.save(user);

        return jwtService.generateToken(user.getId());
    }

    /**
     * Internal helper to fetch a User entity by ID.
     *
     * @param id The ID of the user.
     * @return The User entity.
     */
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No existe"));
    }

    /**
     * Updates profile information and handles the rotation of profile/banner images
     * in Cloudinary.
     *
     * @param userId       The ID of the user.
     * @param username     The new username.
     * @param description  The new description.
     * @param profileImage The new profile image URL.
     * @param bannerImage  The new banner image URL.
     * @return The updated User entity.
     */
    @Transactional
    public User updateProfile(Long userId, String username, String description, String profileImage,
            String bannerImage) {
        User user = getUserById(userId);

        if (username != null && !username.isBlank()) {
            user.setUsername(username);
            user.setNormalisedUsername(username.toLowerCase());
        }
        if (description != null)
            user.setDescription(description);

        if (profileImage != null) {
            if (user.getProfileImage() != null)
                imageStorageService.deleteImageFromCloudinary(user.getProfileImage());
            user.setProfileImage(profileImage);
        }
        if (bannerImage != null) {
            if (user.getBannerImage() != null)
                imageStorageService.deleteImageFromCloudinary(user.getBannerImage());
            user.setBannerImage(bannerImage);
        }

        return userRepository.save(user);
    }

    /**
     * Performs a soft-deletion of the user account.
     * <p>
     * Instead of a hard delete (which would break foreign key constraints in
     * posts/comments),
     * this method obfuscates personal data, removes images, and randomizes the
     * password.
     * </p>
     *
     * @param userId The ID of the user to "delete".
     */
    @Transactional
    public void deleteAccount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        if (user.getProfileImage() != null)
            imageStorageService.deleteImageFromCloudinary(user.getProfileImage());
        if (user.getBannerImage() != null)
            imageStorageService.deleteImageFromCloudinary(user.getBannerImage());

        user.setEmail("eliminado_" + user.getId() + "@nexootaku.com");
        user.setUsername("Usuario Eliminado");
        user.setNormalisedUsername("eliminado_" + user.getId());
        String randomPassword = java.util.UUID.randomUUID().toString();
        user.setPassword(passwordEncoder.encode(randomPassword));
        user.setIsVerified(false);

        userRepository.save(user);
    }
}