/**
 * @fileoverview Theme context provider for dark/light mode toggling.
 * Persists the user's preference to AsyncStorage and falls back
 * to the device's system theme on first launch.
 * @module context/ThemeContext
 */

import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

/** @type {React.Context} Theme context */
export const ThemeContext = createContext();

/**
 * Provides theme state (isDarkMode) and a toggle function to the component tree.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components.
 * @returns {JSX.Element} Context provider wrapping children.
 */
export const ThemeProvider = ({ children }) => {
    const deviceTheme = useColorScheme();
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        loadTheme();
    }, []);

    /**
     * Loads the saved theme preference from AsyncStorage.
     * Falls back to the device's system theme if no preference is stored.
     */
    const loadTheme = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem("user-theme");
            if (storedTheme) {
                setIsDarkMode(storedTheme === "dark");
            } else {
                setIsDarkMode(deviceTheme === "dark");
            }
        } catch (e) {
            // Silently ignore storage errors
        }
    };

    /**
     * Toggles between dark and light mode and persists the choice.
     */
    const toggleTheme = async () => {
        try {
            const newMode = !isDarkMode;
            setIsDarkMode(newMode);
            await AsyncStorage.setItem("user-theme", newMode ? "dark" : "light");
        } catch (e) {
            // Silently ignore storage errors
        }
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
