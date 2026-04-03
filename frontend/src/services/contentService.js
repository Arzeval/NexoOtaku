/**
 * @fileoverview Content service for events, posts, communities, and feed.
 * Provides data fetching, creation, updating, and mapping utilities
 * that transform backend API responses into frontend-friendly structures.
 * @module services/contentService
 */

import { api } from "./api";

/**
 * Calculates a human-readable relative time string (e.g., "2h ago", "5m ago").
 * @param {string} dateString - ISO date string or date portion.
 * @param {string|null} [timeString=null] - Optional time portion (HH:mm).
 * @returns {string} Relative time string or formatted date for older entries.
 */
const calculateTimeAgo = (dateString, timeString = null) => {
  if (!dateString) return "";

  try {
    const now = new Date();
    let past;
    const dateStr = dateString.toString();

    if (dateStr.includes("T") && dateStr.includes(":")) {
      past = new Date(dateStr);
    } else if (timeString && timeString !== "--:--" && timeString !== "null") {
      const [datePart] = dateStr.split(/[ T]/);
      past = new Date(`${datePart}T${timeString}:00`);
    } else {
      const [datePart] = dateStr.split(/[ T]/);
      past = new Date(`${datePart}T12:00:00`);
    }

    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMins < 1) return "Now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1d ago";
    if (diffDays < 7) return `${diffDays}d ago`;

    return past.toLocaleDateString("en-US", { day: "2-digit", month: "short" });
  } catch (e) {
    return "";
  }
};

/**
 * Formats a date string into a short card-friendly format (e.g., "04 Feb").
 * @param {string} dateString - ISO date string or YYYY-MM-DD.
 * @returns {string} Formatted date string or "?? ???" if invalid.
 */
const formatDatePretty = (dateString) => {
  if (!dateString) return "?? ???";
  try {
    const dateStr = dateString.toString();
    let date;

    if (dateStr.includes("T")) {
      date = new Date(dateStr);
    } else if (dateStr.includes("-")) {
      date = new Date(`${dateStr}T12:00:00`);
    } else {
      date = new Date(dateStr);
    }

    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleString("en-US", { month: "short" });
    return `${day} ${month}`;
  } catch (e) {
    return "?? ???";
  }
};

/**
 * Maps a raw backend post/event object to a normalized frontend structure.
 * Handles multiple backend response formats (upcoming, feed, events, etc.).
 * @param {Object} apiData - Raw API response object.
 * @returns {Object} Normalized post object with consistent field names.
 */
export const mapPostToFrontend = (apiData) => {
  const details = apiData.eventDetails || {};

  const rawDate =
    apiData.eventDate ||
    apiData.event_date ||
    details.date ||
    apiData.nextEpisodeDate ||
    apiData.nextEpisodeAt ||
    apiData.startDate ||
    apiData.createdAt ||
    apiData.date;

  let dateStr = null;
  let timeStr = "--:--";

  if (rawDate) {
    const parts = rawDate.toString().split(/[ T]/);
    dateStr = parts[0];
    if (parts[1]) timeStr = parts[1].substring(0, 5);
  }

  const rawTime = apiData.hora || details.hora;
  if (rawTime && rawTime !== "null") timeStr = rawTime.substring(0, 5);

  const finalImage =
    apiData.imageUrl ||
    apiData.image ||
    apiData.coverImageUrl ||
    apiData.image_url ||
    null;

  const basePost = {
    id: apiData.id || apiData.malId,
    title: apiData.titulo || apiData.title || "Untitled",
    image: finalImage,

    organizer: apiData.author_name
      ? `@${apiData.author_name}`
      : apiData.author?.username
        ? `@${apiData.author.username}`
        : apiData.type === "ANIME"
          ? "JST"
          : "Anonymous",

    avatar:
      apiData.author_avatar ||
      apiData.author?.avatar ||
      apiData.author?.profileImage ||
      null,

    organizerId: apiData.author_id || apiData.author?.id,

    type:
      apiData.type ||
      (apiData.categoria ? "EVENT" : apiData.malId ? "ANIME" : "FORUM"),

    date: dateStr,
    hora: timeStr,
    formattedDate: formatDatePretty(dateStr),
    timeAgo: calculateTimeAgo(rawDate, timeStr),

    community: apiData.community || null,
    communityName: apiData.community?.name || null,
    communityId: apiData.community?.id || null,

    author: apiData.author || null,

    isJoined: details.isJoined ?? apiData.isJoined ?? false,
    participants:
      details.participants || apiData.participants || apiData.attendees || [],

    likes: apiData.likesCount ?? apiData.likes ?? 0,
    likesCount: apiData.likesCount ?? apiData.likes ?? 0,
    comments: apiData.commentsCount ?? apiData.comments ?? 0,
    isLiked: apiData.isLiked || false,

    isOwner: apiData.isOwner || false,
  };

  if (basePost.type === "EVENT" || apiData.categoria || apiData.location_name) {
    return {
      ...basePost,
      description:
        apiData.description || details.description || apiData.content || "",
      location:
        apiData.location_name ||
        details.locationName ||
        apiData.locationName ||
        apiData.location ||
        "TBD",
      lat: details.coordinates?.lat || apiData.latitude || apiData.locationLat,
      lng: details.coordinates?.lng || apiData.longitude || apiData.locationLng,
      theme: apiData.categoria || apiData.category || "Event",
      isEvent: true,
      participantsCount:
        details.participantsCount || apiData.attendeesCount || 0,
    };
  }

  if (basePost.type === "ANIME") {
    return {
      ...basePost,
      description: apiData.synopsisEs || apiData.synopsis || "",
      theme: "Anime",
      isEvent: false,
    };
  }

  return {
    ...basePost,
    description: apiData.description || apiData.content || "",
    theme: apiData.category || "General",
    isEvent: false,
  };
};

/**
 * Maps a raw backend community object to a normalized frontend structure.
 * @param {Object} apiData - Raw community API response.
 * @returns {Object} Normalized community object.
 */
export const mapCommunityToFrontend = (apiData) => {
  const creatorId =
    apiData.creatorId ||
    apiData.created_by ||
    apiData.author?.id ||
    apiData.creator?.id;

  const creatorUsername =
    apiData.creator?.username ||
    apiData.author?.username ||
    apiData.creatorName ||
    null;

  const isJoined = apiData.isJoined || apiData.isMember || false;

  let imageUrl =
    apiData.imageUrl ||
    apiData.coverImageUrl ||
    apiData.image ||
    "https://via.placeholder.com/800x400";

  if (imageUrl.startsWith("file://")) {
    imageUrl = "https://via.placeholder.com/800x400";
  }

  return {
    id: apiData.id,
    name: apiData.name || apiData.title || "Unnamed",
    title: apiData.name || apiData.title || "Unnamed",
    description: apiData.description || "",
    image: imageUrl,
    coverImageUrl: imageUrl,
    categoryTheme: apiData.categoryTheme || apiData.category || "General",
    theme: apiData.categoryTheme || apiData.category || "General",
    memberCount:
      apiData.membersCount ||
      apiData.memberCount ||
      (Array.isArray(apiData.members) ? apiData.members.length : 0),
    members: Array.isArray(apiData.members)
      ? apiData.members.length
      : apiData.membersCount || apiData.memberCount || apiData.members || 0,
    creatorId,
    organizer: creatorUsername ? `@${creatorUsername}` : "Anonymous",
    creator: apiData.creator || apiData.author,
    isJoined,
    isOwner: apiData.isOwner || false,
    rules: apiData.rules || "",
  };
};

/**
 * Fetches upcoming events. If authenticated, returns joined events; otherwise featured ones.
 * @returns {Promise<Array<Object>>} Mapped list of upcoming events.
 */
export const getUpcomingEvents = async () => {
  try {
    const response = await api.get("/events/upcoming");
    const data = response.data;
    const items = Array.isArray(data) ? data : data.content || [];
    return items.map(mapPostToFrontend);
  } catch (error) {
    console.error("Error loading upcoming events:", error);
    return [];
  }
};

/**
 * Fetches the "For You" feed with pagination.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Array<Object>>} Mapped list of feed posts.
 */
export const getFeed = async (page = 0) => {
  try {
    const response = await api.get("/posts/feed", { params: { page } });
    const data = response.data;
    const posts = Array.isArray(data) ? data : data.content || [];
    const mappedPosts = posts.map(mapPostToFrontend);
    return {
      posts: mappedPosts,
      content: mappedPosts,
      hasNext: data.hasNext || false,
      totalPages: data.totalPages || 1,
    };
  } catch (error) {
    console.error("Error loading feed:", error);
    return { posts: [], content: [], hasNext: false, totalPages: 0 };
  }
};

/**
 * Fetches a filtered list of events for the community search/browser.
 * @param {Object} [filters={}] - Optional filters (category, eventDate, etc.).
 * @returns {Promise<Array<Object>>} Mapped list of events.
 */
export const getEvents = async (page = 0, filters = {}) => {
  try {
    const params = { page, ...filters };
    const response = await api.get("/events", { params });
    const data = response.data;
    const events = Array.isArray(data) ? data : data.content || [];
    return {
      content: events.map(mapPostToFrontend),
      hasNext: data.hasNext || false,
      totalPages: data.totalPages || 1,
      currentPage: data.currentPage || 0,
    };
  } catch (error) {
    console.error("Error fetching events:", error);
    return { content: [], hasNext: false, totalPages: 0, currentPage: 0 };
  }
};

/**
 * Fetches full details for a specific post.
 * @param {number|string} id - The post ID.
 * @returns {Promise<Object>} Mapped post detail.
 * @throws {Error} If the request fails.
 */
export const getPostDetail = async (id) => {
  try {
    const response = await api.get(`/posts/${id}`);
    return mapPostToFrontend(response.data);
  } catch (error) {
    console.error("Error loading post detail:", error);
    throw error;
  }
};

/**
 * Fetches full details for a specific event.
 * @param {number|string} id - The event ID.
 * @returns {Promise<Object>} Mapped event detail.
 * @throws {Error} If the request fails.
 */
export const getEventDetail = async (id) => {
  try {
    const response = await api.get(`/events/${id}`);
    return mapPostToFrontend(response.data);
  } catch (error) {
    console.error("Error loading event detail:", error);
    throw error;
  }
};

/**
 * Creates a new global event.
 * @param {Object} eventData - Event data payload.
 * @param {string} eventData.title - Event title.
 * @param {string} [eventData.content] - Event description.
 * @param {string} [eventData.category] - Event category.
 * @param {string} [eventData.location] - Location name.
 * @param {number} [eventData.locationLat] - Latitude.
 * @param {number} [eventData.locationLng] - Longitude.
 * @param {string} [eventData.eventDate] - Event date (ISO format).
 * @param {string} [eventData.imageUrl] - Cover image URL.
 * @returns {Promise<Object>} Created event data.
 * @throws {Error} If the request fails.
 */
export const createGlobalEvent = async (eventData) => {
  try {
    const payload = {
      title: eventData.title,
      description: eventData.content || eventData.description,
      category: eventData.category,
      locationName: eventData.location || eventData.locationName,
      locationLat: eventData.locationLat || eventData.latitude,
      locationLng: eventData.locationLng || eventData.longitude,
      eventDate: eventData.eventDate,
      imageUrl: eventData.imageUrl,
    };
    console.log(
      `[createGlobalEvent] Payload to send:`,
      JSON.stringify(payload, null, 2),
    );
    const response = await api.post("/posts/event", payload);
    return response.data;
  } catch (error) {
    console.error(
      "Error creating event:",
      error.response?.data || error.message,
    );
    throw error;
  }
};

/**
 * Updates an existing global event.
 * @param {number|string} id - The event ID to update.
 * @param {Object} eventData - Updated event data (same shape as createGlobalEvent).
 * @returns {Promise<Object>} Updated event data.
 * @throws {Error} If the request fails.
 */
export const updateGlobalEvent = async (id, eventData) => {
  try {
    const payload = {
      title: eventData.title,
      description: eventData.content || eventData.description,
      category: eventData.category,
      locationName: eventData.location || eventData.locationName,
      locationLat: eventData.locationLat || eventData.latitude,
      locationLng: eventData.locationLng || eventData.longitude,
      eventDate: eventData.eventDate,
      imageUrl: eventData.imageUrl,
    };
    console.log(
      `[updateGlobalEvent] Payload to send:`,
      JSON.stringify(payload, null, 2),
    );
    const response = await api.put(`/posts/${id}`, payload);
    return response.data;
  } catch (error) {
    console.error("Error updating event:", error);
    throw error;
  }
};

/**
 * Toggles event attendance (join/leave).
 * @param {number|string} eventId - The event ID.
 * @param {boolean} attending - Current attendance state (true = already attending, will leave).
 * @returns {Promise<Object>} Server response.
 * @throws {Error} If the request fails.
 */
export const toggleEventAttendance = async (eventId, attending) => {
  try {
    const endpoint = attending ? "/events/unattend" : "/events/attend";
    const response = await api.post(endpoint, { eventId });
    return response.data;
  } catch (error) {
    console.error("Error toggling attendance:", error);
    throw error;
  }
};

/**
 * Fetches all communities, optionally filtered by creator.
 * @param {number|string|null} [userId=null] - Optional creator ID filter.
 * @returns {Promise<Array<Object>>} Mapped list of communities.
 */
export const getCommunities = async (page = 0, filters = {}) => {
  try {
    const params = { page, ...filters };
    const response = await api.get("/communities", { params });
    const data = response.data;
    const communities = Array.isArray(data) ? data : data.content || [];
    return {
      content: communities.map(mapCommunityToFrontend),
      hasNext: data.hasNext || false,
      totalPages: data.totalPages || 1,
      currentPage: data.currentPage || 0,
    };
  } catch (error) {
    console.error("Error fetching communities:", error);
    return { content: [], hasNext: false, totalPages: 0, currentPage: 0 };
  }
};

/**
 * Fetches paginated posts belonging to a specific community.
 * @param {number|string} communityId - The community ID.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<{posts: Array<Object>, pagination: Object}>} Posts and pagination metadata.
 */
export const getCommunityPosts = async (communityId, page = 0) => {
  try {
    const response = await api.get(`/posts/community/${communityId}`, {
      params: { page },
    });

    const posts = response.data.content.map(mapPostToFrontend);

    return {
      posts,
      pagination: {
        totalItems: response.data.totalItems,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        hasNext: response.data.hasNext,
        hasPrevious: response.data.hasPrevious,
        nextPageUrl: response.data.nextPageUrl,
        prevPageUrl: response.data.prevPageUrl,
      },
    };
  } catch (error) {
    console.error("Error fetching community posts:", error);
    return {
      posts: [],
      pagination: {
        totalItems: 0,
        totalPages: 0,
        currentPage: 0,
        hasNext: false,
        hasPrevious: false,
      },
    };
  }
};

/**
 * Fetches the authenticated user's agenda (events + anime).
 * @returns {Promise<Array<Object>>} Mapped list of agenda items.
 */
export const getMyAgenda = async () => {
  try {
    const response = await api.get("/users/me/agenda");
    const data = response.data;
    const items = Array.isArray(data) ? data : data.content || [];
    return items.map(mapPostToFrontend);
  } catch (error) {
    console.error("Error fetching agenda:", error);
    return [];
  }
};

/**
 * Creates a new community.
 * @param {Object} communityData - Community data payload.
 * @param {string} communityData.name - Community name.
 * @param {string} communityData.description - Community description.
 * @param {string} [communityData.category] - Category/theme.
 * @param {string} [communityData.image] - Cover image URL.
 * @returns {Promise<Object>} Created community data.
 * @throws {Error} If the request fails.
 */
export const createCommunity = async (communityData) => {
  try {
    const payload = {
      name: communityData.name,
      description: communityData.description,
      coverImageUrl:
        communityData.image || "https://via.placeholder.com/800x400",
      categoryTheme: communityData.category || "General",
      malId: communityData.malId || undefined,
      rules: communityData.rules || "",
    };
    const response = await api.post("/communities", payload);
    return response.data;
  } catch (error) {
    console.error("Error creating community:", error);
    throw error;
  }
};

/**
 * Updates an existing community.
 * @param {number|string} id - The community ID.
 * @param {Object} communityData - Updated community data.
 * @returns {Promise<Object>} Updated community data.
 * @throws {Error} If the request fails.
 */
export const updateCommunity = async (id, communityData) => {
  try {
    console.log(`[updateCommunity] Updating community ID: ${id}`);
    console.log(
      `[updateCommunity] Received data:`,
      JSON.stringify(communityData, null, 2),
    );
    const payload = {
      name: communityData.name,
      description: communityData.description,
      coverImageUrl: communityData.image,
      categoryTheme: communityData.category || "General",
      rules: communityData.rules || "",
    };
    console.log(
      `[updateCommunity] Payload to send:`,
      JSON.stringify(payload, null, 2),
    );
    const response = await api.put(`/communities/${id}`, payload);
    console.log(`[updateCommunity] API Response:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`[updateCommunity] Error updating community ${id}:`, error);
    throw error;
  }
};

/**
 * Joins a community by ID.
 * @param {number|string} communityId - The community to join.
 * @returns {Promise<Object>} Server response.
 * @throws {Error} If the request fails.
 */
export const joinCommunity = async (communityId) => {
  try {
    const response = await api.post(`/communities/${communityId}/join`);
    return response.data;
  } catch (error) {
    console.error(`Error joining community ${communityId}:`, error);
    throw error;
  }
};

/**
 * Leaves a community by ID.
 * @param {number|string} communityId - The community to leave.
 * @returns {Promise<Object>} Server response.
 * @throws {Error} If the request fails.
 */
export const leaveCommunity = async (communityId) => {
  try {
    const response = await api.delete(`/communities/${communityId}/leave`);
    return response.data;
  } catch (error) {
    console.error(`Error leaving community ${communityId}:`, error);
    throw error;
  }
};

/**
 * Creates a new post (forum, community post, etc.).
 * @param {Object} postData - Post data payload.
 * @param {string} postData.title - Post title.
 * @param {string} [postData.content] - Post content/description.
 * @param {string} [postData.type="FORUM"] - Post type.
 * @param {string} [postData.category] - Post category.
 * @param {number|string} [postData.communityId] - Associated community ID.
 * @param {string} [postData.image] - Image URL.
 * @returns {Promise<Object>} Created post data.
 * @throws {Error} If the request fails.
 */
export const createPost = async (postData) => {
  try {
    const payload = {
      title: postData.title,
      description: postData.content || postData.description,
      type: postData.type || "FORUM",
      category: postData.category,
      community: postData.communityId
        ? { id: postData.communityId }
        : undefined,
    };

    if (postData.image) {
      payload.imageUrl = postData.image;
    }

    const response = await api.post("/posts", payload);
    return response.data;
  } catch (error) {
    console.error("Error creating post:", error);
    throw error;
  }
};

/**
 * Updates an existing post.
 * @param {number|string} postId - The post ID to update.
 * @param {Object} postData - Updated post data.
 * @returns {Promise<Object>} Updated post data.
 * @throws {Error} If the request fails.
 */
export const updatePost = async (postId, postData) => {
  try {
    const payload = {
      title: postData.title,
      description: postData.content || postData.description,
      type: "FORUM",
      category: postData.category || null,
      imageUrl: postData.image,
      communityId: postData.communityId,
    };

    const response = await api.put(`/posts/${postId}`, payload);
    return response.data;
  } catch (error) {
    console.error("Error updating post:", error);
    throw error;
  }
};

/**
 * Deletes a post permanently. Only the author can do this.
 * @param {number|string} postId - The post ID to delete.
 * @returns {Promise<Object>} Server response with confirmation message.
 * @throws {Error} If the request fails or user is not the author.
 */
export const deletePost = async (postId) => {
  try {
    const response = await api.delete(`/posts/${postId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting post ${postId}:`, error);
    throw error;
  }
};

/**
 * Toggles the like status on a post.
 * @param {number|string} postId - The post ID to like/unlike.
 * @returns {Promise<Object>} Response with { liked: boolean, message: string }.
 * @throws {Error} If the request fails.
 */
export const togglePostLike = async (postId) => {
  try {
    const response = await api.post("/posts/like", { postId });
    return response.data;
  } catch (error) {
    console.error("Error toggling like:", error);
    throw error;
  }
};

/**
 * Fetches all posts that the authenticated user has liked.
 * @param {number} [page=0] - Page number (zero-indexed).
 * @returns {Promise<Object>} Paginated list of liked posts.
 */
export const getLikedPosts = async (page = 0) => {
  try {
    const response = await api.get("/posts/liked", { params: { page } });
    const data = response.data;
    const posts = Array.isArray(data) ? data : data.content || [];
    return {
      posts: posts.map(mapPostToFrontend),
      content: posts.map(mapPostToFrontend),
      hasNext: data.hasNext || false,
      totalPages: data.totalPages || 1,
    };
  } catch (error) {
    console.error("Error fetching liked posts:", error);
    return { posts: [], content: [], hasNext: false, totalPages: 0 };
  }
};

/**
 * Fetches the full detail of a specific community by ID.
 * @param {number|string} communityId - The community ID.
 * @returns {Promise<Object>} Mapped community detail.
 * @throws {Error} If the request fails.
 */
export const getCommunityDetail = async (communityId) => {
  try {
    const response = await api.get(`/communities/${communityId}`);
    return mapCommunityToFrontend(response.data);
  } catch (error) {
    console.error("Error fetching community detail:", error);
    throw error;
  }
};

/**
 * Deletes a community permanently. Only the owner can perform this action.
 * @param {number|string} communityId - The community ID to delete.
 * @returns {Promise<Object>} Server response with confirmation message.
 * @throws {Error} If the request fails or user is not the owner.
 */
export const deleteCommunity = async (communityId) => {
  try {
    const response = await api.delete(`/communities/${communityId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting community ${communityId}:`, error);
    throw error;
  }
};

/**
 * Creates a comment on a post.
 * @param {number|string} postId - The post ID to comment on.
 * @param {string} content - The comment text content.
 * @returns {Promise<Object>} Created comment data.
 * @throws {Error} If the request fails.
 */
export const createComment = async (postId, content) => {
  try {
    const response = await api.post("/posts/comments", { postId, content });
    return response.data;
  } catch (error) {
    console.error("Error creating comment:", error);
    throw error;
  }
};

/**
 * Fetches all comments for a specific post, ordered from newest to oldest.
 * @param {number|string} postId - The post ID.
 * @param {number} page - Optional, page number for pagination.
 * @param {number} size - Optional, page size.
 * @returns {Promise<Object>} Object containing paginated comments.
 */
export const getPostComments = async (postId, page = 0, size = 10) => {
  try {
    const response = await api.get(`/posts/${postId}/comments`, {
      params: { page, size },
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching comments for post ${postId}:`, error);
    return {
      content: [],
      hasNext: false,
      currentPage: 0,
      totalPages: 0,
      totalElements: 0,
    };
  }
};

/**
 * Searches posts and events with advanced filters.
 * @param {Object} [filters={}] - Optional search filters.
 * @param {string} [filters.type] - Post type: "FORUM" or "EVENT".
 * @param {number|string} [filters.userId] - Filter by author ID.
 * @param {string} [filters.title] - Search by title.
 * @param {string} [filters.date] - Filter by event date (YYYY-MM-DD).
 * @param {string} [filters.category] - Filter by category.
 * @param {number} [filters.lat] - Latitude for geo search.
 * @param {number} [filters.lng] - Longitude for geo search.
 * @param {number} [filters.radius] - Radius in km for geo search.
 * @returns {Promise<Array<Object>>} Mapped list of matching posts/events.
 */
export const searchPosts = async (filters = {}) => {
  try {
    const params = { ...filters };
    const response = await api.get("/posts", { params });
    const data = response.data;
    const items = Array.isArray(data) ? data : data.content || [];
    return items.map(mapPostToFrontend);
  } catch (error) {
    console.error("Error searching posts:", error);
    return [];
  }
};
