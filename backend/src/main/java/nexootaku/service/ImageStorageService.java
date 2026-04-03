package nexootaku.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * Service responsible for managing image assets stored in the Cloudinary cloud
 * provider.
 * <p>
 * While the frontend typically handles uploads directly to the cloud for
 * performance,
 * this service provides the necessary backend logic to perform cleanup
 * operations,
 * ensuring that deleted posts or communities do not leave orphaned files in
 * storage.
 * </p>
 */
@Service
public class ImageStorageService {

    @Autowired
    private Cloudinary cloudinary;

    /**
     * Deletes an image from Cloudinary storage using its full public URL.
     * <p>
     * The method first validates that the URL belongs to Cloudinary, extracts the
     * internal public ID, and then triggers the 'destroy' command via the
     * Cloudinary SDK.
     * </p>
     *
     * @param url The full HTTP(S) URL of the image to be deleted.
     */
    public void deleteImageFromCloudinary(String url) {
        if (url != null && url.contains("cloudinary.com")) {
            try {
                String publicId = extractPublicId(url);
                if (publicId != null) {
                    cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
                }
            } catch (Exception e) {
                // Log as error in production to monitor storage leaks
                System.err.println("Error borrar imagen de Cloudinary: " + e.getMessage());
            }
        }
    }

    /**
     * Extracts the public identifier used internally by Cloudinary from a standard
     * URL.
     * <p>
     * For example, given a URL like:
     * {@code https://res.cloudinary.com/demo/image/upload/v12345/folder/sample.jpg}
     * this method parses out the path {@code folder/sample}.
     * </p>
     *
     * @param url The public URL of the asset.
     * @return The extracted Public ID, or {@code null} if the format is invalid.
     */
    private String extractPublicId(String url) {
        try {
            // Locate the segment after the standard upload path
            String[] parts = url.split("/upload/");
            if (parts.length < 2)
                return null;

            String path = parts[1];

            // Skip the versioning segment (e.g., 'v162524...') if present
            if (path.contains("/") && path.startsWith("v")) {
                path = path.substring(path.indexOf("/") + 1);
            }

            // Remove the file extension to get the pure public ID
            return path.substring(0, path.lastIndexOf("."));
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Deletes multiple images from Cloudinary in a single request.
     *
     * @param urls List of public URLs of the images to delete.
     */
    public void deleteMultipleImagesFromCloudinary(java.util.List<String> urls) {
        if (urls == null || urls.isEmpty())
            return;

        // Convert URLs to Public IDs
        java.util.List<String> publicIds = urls.stream()
                .map(this::extractPublicId)
                .filter(id -> id != null)
                .collect(java.util.stream.Collectors.toList());

        if (!publicIds.isEmpty()) {
            try {
                // Use Cloudinary administrative API to bulk delete
                cloudinary.api().deleteResources(publicIds, ObjectUtils.emptyMap());
            } catch (Exception e) {
                System.err.println("Error deleting multiple images from Cloudinary: " + e.getMessage());
            }
        }
    }
}