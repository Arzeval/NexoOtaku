/**
 * @fileoverview Anime service for searching, viewing details, and tracking anime.
 * Communicates with the backend API for all anime-related operations.
 * @module services/animeService
 */

import { api } from "./api";

/**
 * Searches for anime by name. If no query is provided, returns popular/random results.
 * @param {string} [query=""] - Search query string.
 * @returns {Promise<Array<Object>>} List of AnimeSearchDTO results.
 * @throws {Error} If the API request fails.
 */
export const searchAnime = async (query = "") => {
  try {
    const response = await api.get(
      `/anime/search?query=${encodeURIComponent(query)}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error searching anime:", error);
    throw error;
  }
};

/**
 * Retrieves full details for a specific anime by its MyAnimeList ID.
 * @param {number} malId - The MyAnimeList ID of the anime.
 * @returns {Promise<Object>} Full AnimeSearchDTO data.
 * @throws {Error} If the API request fails.
 */
export const getAnimeDetails = async (malId) => {
  try {
    const response = await api.get(`/anime/${malId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching anime details for ${malId}:`, error);
    throw error;
  }
};

/**
 * Saves or updates the tracking status of an anime in the user's list.
 * Requires authentication (JWT token identifies the user).
 * @param {number} malId - The MyAnimeList ID of the anime to track.
 * @param {string} [status="WATCHING"] - Tracking status (WATCHING, COMPLETED, ON_HOLD, PLAN_TO_WATCH, DROPPED).
 * @returns {Promise<Object>} The saved UserAnime object.
 * @throws {Error} If the API request fails.
 */
export const trackAnime = async (malId, status = "WATCHING") => {
  try {
    const payload = { malId, status };
    const response = await api.post("/anime/track", payload);
    return response.data;
  } catch (error) {
    console.error("Error tracking anime:", error);
    throw error;
  }
};

/**
 * Retrieves all anime saved in a user's tracking list.
 * @param {number|string} userId - The user ID whose list to fetch.
 * @returns {Promise<Array<Object>>} List of UserAnime entries.
 * @throws {Error} If the API request fails.
 */
export const getUserAnimeList = async (userId) => {
  try {
    const response = await api.get(`/anime/list/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching anime list for user ${userId}:`, error);
    throw error;
  }
};
