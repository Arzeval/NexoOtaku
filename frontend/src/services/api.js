/**
 * @fileoverview Axios API client with automatic JWT token injection.
 * Handles token retrieval from localStorage (web) or SecureStore (native).
 * @module services/api
 */

import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/** @constant {string} API_URL - Base URL for all API requests */
const API_URL = "https://nexo-otaku-api-production.up.railway.app/api";

/**
 * Pre-configured Axios instance with JSON headers and base URL.
 * @type {import('axios').AxiosInstance}
 */
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request interceptor that attaches the Authorization header with a Bearer token.
 * On web, reads from localStorage; on native, reads from expo-secure-store.
 * Strips extra quotes from localStorage values if present.
 */
api.interceptors.request.use(
  async (config) => {
    try {
      let token;

      if (Platform.OS === "web") {
        token = localStorage.getItem("userToken");
        if (token && typeof token === "string") {
          if (token.startsWith('"') && token.endsWith('"')) {
            token = token.slice(1, -1);
          }
        }
      } else {
        token = await SecureStore.getItemAsync("userToken");
      }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error reading token:", error);
    }
    return config;
  },
  (error) => Promise.reject(error),
);
