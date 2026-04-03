/**
 * @fileoverview Authentication context provider.
 * Manages user session state including token storage, login, logout,
 * email verification, and user profile data.
 * @module context/AuthContext
 */

import React, { createContext, useState, useEffect } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { api } from "../services/api";
import { getMyProfile, deleteMyAccount } from "../services/userService";

/** @type {React.Context} Authentication context */
export const AuthContext = createContext();

/**
 * Provides authentication state and methods to the component tree.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components.
 * @returns {JSX.Element} Context provider wrapping children.
 */
export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Persists the auth token to platform-specific secure storage.
   * @param {string} token - JWT token to save.
   */
  const saveToken = async (token) => {
    if (Platform.OS === "web") localStorage.setItem("userToken", token);
    else await SecureStore.setItemAsync("userToken", token);
  };

  /**
   * Retrieves the stored auth token.
   * @returns {Promise<string|null>} The stored token or null.
   */
  const getToken = async () => {
    if (Platform.OS === "web") return localStorage.getItem("userToken");
    else {
      try {
        return await SecureStore.getItemAsync("userToken");
      } catch (e) {
        return null;
      }
    }
  };

  /**
   * Deletes the stored auth token.
   */
  const deleteToken = async () => {
    if (Platform.OS === "web") localStorage.removeItem("userToken");
    else await SecureStore.deleteItemAsync("userToken");
  };

  /**
   * Fetches and updates the current user's profile data from the API.
   */
  const refreshUser = async () => {
    try {
      const data = await getMyProfile();
      setUserData(data);
    } catch (error) {
      console.error("Error refreshing user data:", error);
    }
  };

  // Bootstrap: Check for existing token on app start
  useEffect(() => {
    const bootstrapAsync = async () => {
      const token = await getToken();
      if (token) {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setUserToken(token);
        await refreshUser();
      }
      setIsLoading(false);
    };
    bootstrapAsync();
  }, []);

  /**
   * Authenticates a user with email and password.
   * On success, saves the token and loads the user profile.
   * @param {string} email - User's email.
   * @param {string} password - User's password.
   * @returns {Promise<boolean>} True on successful login.
   * @throws {Error} If authentication fails.
   */
  const login = async (email, password) => {
    try {
      const response = await api.post("/users/login", { email, password });
      const token = response.data.token;
      if (token) {
        await saveToken(token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setUserToken(token);
        await refreshUser();
        return true;
      }
    } catch (error) {
      throw error;
    }
  };

  /**
   * Verifies a user's email with a code sent after registration.
   * On success, saves the token and loads the user profile.
   * @param {string} email - User's email.
   * @param {string} code - Verification code.
   * @returns {Promise<boolean>} True on successful verification.
   * @throws {Error} If verification fails.
   */
  const verifyAccount = async (email, code) => {
    try {
      const response = await api.post("/users/verify", { email, code });
      const token = response.data.token;
      if (token) {
        await saveToken(token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setUserToken(token);
        await refreshUser();
        return true;
      }
    } catch (error) {
      throw error;
    }
  };

  /**
   * Logs out the current user by clearing all session data.
   */
  const logout = async () => {
    setUserToken(null);
    setUserData(null);
    delete api.defaults.headers.common["Authorization"];
    await deleteToken();
  };

  /**
   * Deletes (anonymizes) the current user's account and clears the session.
   * @returns {Promise<boolean>} True on successful deletion.
   * @throws {Error} If deletion fails.
   */
  const deleteAccount = async () => {
    try {
      await deleteMyAccount();
      await logout();
      return true;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        verifyAccount,
        deleteAccount,
        userToken,
        userData,
        refreshUser,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
