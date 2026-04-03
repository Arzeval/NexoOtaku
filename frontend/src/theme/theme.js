/**
 * @fileoverview Application theme configuration using Material Design 3.
 * Defines light and dark color palettes with custom font configuration.
 * @module theme/theme
 */

import { MD3LightTheme, MD3DarkTheme, configureFonts } from "react-native-paper";

/** @type {Object} Custom font configuration using Montserrat */
const fontConfig = {
  fontFamily: "Montserrat_400Regular",
};

/**
 * Light theme color palette.
 * Based on a blue primary with warm coral accents.
 * @type {Object}
 */
const lightColors = {
  ...MD3LightTheme.colors,


  primary: "#2196F3",
  onPrimary: "#FFFFFF",
  primaryContainer: "#E3F2FD",
  onPrimaryContainer: "#1565C0",


  secondary: "#546E7A",
  onSecondary: "#FFFFFF",
  secondaryContainer: "#ECEFF1",
  onSecondaryContainer: "#37474F",


  tertiary: "#FF8A65",
  onTertiary: "#FFFFFF",
  tertiaryContainer: "#FFCCBC",
  onTertiaryContainer: "#BF360C",


  background: "#F5F7FA",
  onBackground: "#1A1C1E",
  surface: "#FFFFFF",
  onSurface: "#1A1C1E",
  surfaceVariant: "#E1E5EB",
  onSurfaceVariant: "#40484C",


  outline: "#B0BEC5",
  outlineVariant: "#CFD8DC",


  error: "#BA1A1A",


  surfaceTint: "#2196F3",
};

/**
 * Dark theme color palette.
 * Uses lighter primary tones for readability on dark backgrounds.
 * @type {Object}
 */
const darkColors = {
  ...MD3DarkTheme.colors,

  primary: "#90CAF9",
  onPrimary: "#00325B",
  primaryContainer: "#1565C0",
  onPrimaryContainer: "#D1E4FF",

  secondary: "#B0BEC5",
  onSecondary: "#253238",
  secondaryContainer: "#37474F",
  onSecondaryContainer: "#CFD8DC",

  tertiary: "#FFAB91",
  onTertiary: "#5D1000",
  tertiaryContainer: "#BF360C",
  onTertiaryContainer: "#FFDBD0",

  background: "#121212",
  onBackground: "#E1E1E1",
  surface: "#1E1E1E",
  onSurface: "#E1E1E1",
  surfaceVariant: "#2C3A45",
  onSurfaceVariant: "#C4C7C5",

  outline: "#8C9DA8",
  outlineVariant: "#444746",

  error: "#CF6679",
  onError: "#690005",

  surfaceTint: "#90CAF9",
};

/** @type {Object} Light theme configuration for React Native Paper */
export const lightTheme = {
  ...MD3LightTheme,
  roundness: 16,
  colors: lightColors,
  fonts: configureFonts({ config: fontConfig }),
};

/** @type {Object} Dark theme configuration for React Native Paper */
export const darkTheme = {
  ...MD3DarkTheme,
  roundness: 16,
  colors: darkColors,
  fonts: configureFonts({ config: fontConfig }),
};

/** @type {Object} Default export for backward compatibility */
export const theme = lightTheme;