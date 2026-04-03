/**
 * @fileoverview Authentication service for user registration and login.
 * @module services/authService
 */

import { api } from "./api";

/**
 * Registers a new user account.
 * @param {Object} userData - The registration payload.
 * @param {string} userData.username - Desired username.
 * @param {string} userData.email - User's email address.
 * @param {string} userData.password - User's password.
 * @returns {Promise<Object>} The server response data.
 * @throws {Object} Server error response or connection error string.
 */
export const registerUser = async (userData) => {
  try {
    const response = await api.post("/users/register", userData);
    return response.data;
  } catch (error) {
    console.error("Registration error:", error.response?.data || error.message);
    throw error.response?.data || "Server connection error";
  }
};

/**
 * Authenticates a user with email and password.
 * @param {Object} credentials - The login credentials.
 * @param {string} credentials.email - User's email address.
 * @param {string} credentials.password - User's password.
 * @returns {Promise<Object>} The server response containing the auth token.
 * @throws {Object} Server error response or credentials error string.
 */
export const loginUser = async (credentials) => {
  try {
    const response = await api.post("/users/login", credentials);
    return response.data;
  } catch (error) {
    console.error("Login error:", error.response?.data || error.message);
    throw error.response?.data || "Invalid credentials";
  }
};
