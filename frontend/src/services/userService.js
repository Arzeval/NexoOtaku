/**
 * @fileoverview User profile service for fetching and updating user data.
 * Provides endpoints for the authenticated user's own profile as well as
 * viewing other users' profiles, events, communities, and posts.
 * @module services/userService
 */

import { api } from "./api";

/**
 * Fetches the authenticated user's profile.
 * @returns {Promise<Object>} The current user's profile data.
 * @throws {Error} If the request fails.
 */
export const getMyProfile = async () => {
  try {
    const response = await api.get("/users/me");
    return response.data;
  } catch (error) {
    console.error("Error fetching profile:", error);
    throw error;
  }
};

/**
 * Fetches another user's public profile by ID.
 * @param {number|string} userId - The target user's ID.
 * @returns {Promise<Object>} The user's public profile data.
 * @throws {Error} If the request fails.
 */
export const getUserProfile = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching profile for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Updates the authenticated user's profile (bio, avatar, banner, etc.).
 * @param {Object} userData - Fields to update.
 * @param {string} [userData.username] - New username (may be ignored by backend).
 * @param {string} [userData.description] - New bio/description.
 * @param {string} [userData.profileImage] - New avatar URL.
 * @param {string} [userData.bannerImage] - New banner URL.
 * @returns {Promise<Object>} The updated profile data.
 * @throws {Error} If the request fails.
 */
export const updateMyProfile = async (userData) => {
  try {
    const response = await api.put("/users/me", userData);
    return response.data;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
};

/**
 * Fetches the authenticated user's agenda (events + anime).
 * @returns {Promise<Array<Object>>} List of agenda items, or empty array on error.
 */
export const getMyAgenda = async () => {
  try {
    const response = await api.get("/users/me/agenda");
    return response.data;
  } catch (error) {
    console.error("Error fetching agenda:", error);
    return [];
  }
};

/**
 * Fetches events created or joined by a specific user.
 * @param {number|string} userId - The target user's ID.
 * @returns {Promise<Array<Object>>} List of events, or empty array on error.
 */
export const getUserEvents = async (userId) => {
  try {
    const response = await api.get(`/profile/events/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching events for user ${userId}:`, error);
    return [];
  }
};

/**
 * Fetches communities created or joined by a specific user.
 * @param {number|string} userId - The target user's ID.
 * @returns {Promise<Array<Object>>} List of communities, or empty array on error.
 */
export const getUserCommunities = async (userId) => {
  try {
    const response = await api.get(`/profile/communities/${userId}`);
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error(`Error fetching communities for user ${userId}:`, error);
    return [];
  }
};

/**
 * Fetches posts (wall) created by a specific user with pagination.
 * @param {number|string} userId - The target user's ID.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Object>} Paginated response with content array.
 */
export const getUserPosts = async (userId, page = 0) => {
  try {
    const response = await api.get(`/profile/posts/${userId}`, {
      params: { page },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching posts for user ${userId}:`, error);
    return { content: [], totalPages: 0, currentPage: 0, hasNext: false };
  }
};

/**
 * Fetches the authenticated user's events with ownership/join status.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Object>} Paginated response with content array.
 */
export const getMyEvents = async (page = 0) => {
  try {
    const response = await api.get("/profile/events", {
      params: { page },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching my events:", error);
    return { content: [], totalPages: 0, currentPage: 0, hasNext: false };
  }
};

/**
 * Fetches the authenticated user's communities with ownership/join status.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Object>} Paginated response with content array.
 */
export const getMyCommunities = async (page = 0) => {
  try {
    const response = await api.get("/profile/communities", {
      params: { page },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching my communities:", error);
    return { content: [], totalPages: 0, currentPage: 0, hasNext: false };
  }
};

/**
 * Fetches the authenticated user's posts with pagination.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Object>} Paginated response with content array.
 */
export const getMyPosts = async (page = 0) => {
  try {
    const response = await api.get("/profile/posts", {
      params: { page },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching my posts:", error);
    return { content: [], totalPages: 0, currentPage: 0, hasNext: false };
  }
};

/**
 * Fetches full details for a specific post by ID.
 * @param {number|string} postId - The post's ID.
 * @returns {Promise<Object>} The complete post data.
 * @throws {Error} If the request fails.
 */
export const getPostDetail = async (postId) => {
  try {
    const response = await api.get(`/posts/${postId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching post details for ${postId}:`, error);
    throw error;
  }
};

/**
 * Deletes (anonymizes) the authenticated user's account.
 * @returns {Promise<Object>} Server response with confirmation message.
 * @throws {Error} If the request fails.
 */
export const deleteMyAccount = async () => {
  try {
    const response = await api.delete("/users/me");
    return response.data;
  } catch (error) {
    console.error("Error deleting account:", error);
    throw error;
  }
};

/**
 * Toggles follow/unfollow status for a target user.
 * @param {number|string} followedId - The user ID to follow or unfollow.
 * @returns {Promise<Object>} Response with { isFollowing: boolean, message: string }.
 * @throws {Error} If the request fails.
 */
export const toggleFollow = async (followedId) => {
  try {
    const response = await api.post("/users/follow", { followedId });
    return response.data;
  } catch (error) {
    console.error(`Error toggling follow for user ${followedId}:`, error);
    throw error;
  }
};

/**
 * Fetches the authenticated user's followers list.
 * @returns {Promise<Array<Object>>} List of follower users.
 */
export const getMyFollowers = async () => {
  try {
    const response = await api.get("/users/me/followers");
    return response.data;
  } catch (error) {
    console.error("Error fetching my followers:", error);
    return [];
  }
};

/**
 * Fetches the list of users that the authenticated user follows.
 * @returns {Promise<Array<Object>>} List of followed users.
 */
export const getMyFollowing = async () => {
  try {
    const response = await api.get("/users/me/following");
    return response.data;
  } catch (error) {
    console.error("Error fetching my following:", error);
    return [];
  }
};

/**
 * Fetches the followers of a specific user.
 * @param {number|string} userId - The target user's ID.
 * @returns {Promise<Array<Object>>} List of follower users.
 */
export const getUserFollowers = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}/followers`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching followers for user ${userId}:`, error);
    return [];
  }
};

/**
 * Fetches the list of users that a specific user follows.
 * @param {number|string} userId - The target user's ID.
 * @returns {Promise<Array<Object>>} List of followed users.
 */
export const getUserFollowing = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}/following`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching following for user ${userId}:`, error);
    return [];
  }
};
