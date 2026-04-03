/**
 * @fileoverview Reusable background wrapper component.
 * Renders day or night background image based on the current theme mode.
 * @module components/common/ScreenBackground
 */
import React, { useContext } from "react";
import { ImageBackground, StyleSheet } from "react-native";
import { ThemeContext } from "../../context/ThemeContext";

const bgDay = require("../../../assets/background-day.jpg");
const bgNight = require("../../../assets/background-night.jpg");

/**
 * Renders a full-screen background image that changes based on the application's active theme.
 * @param {Object} props - Component properties.
 * @param {React.ReactNode} props.children - Child components to render over the background.
 * @param {Object|Array} [props.style] - Additional style for the ImageBackground wrapper container.
 * @returns {JSX.Element} ImageBackground wrapper containing children.
 */
export default function ScreenBackground({ children, style }) {
  const { isDarkMode } = useContext(ThemeContext);
  const bgImage = isDarkMode ? bgNight : bgDay;

  return (
    <ImageBackground
      source={bgImage}
      style={[styles.bg, style]}
      resizeMode="cover"
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
});
