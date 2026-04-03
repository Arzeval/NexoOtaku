/**
 * @fileoverview Main entry point for the Expo React Native application.
 * Configures contexts, providers, navigation, and initial splash screen logic.
 * Also loads required custom fonts dynamically at launch.
 * @module App
 */
import React, { useContext, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";
import { lightTheme, darkTheme } from "./src/theme/theme";
import { ThemeProvider, ThemeContext } from "./src/context/ThemeContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";
import "./assets/i18n"; // Import i18n config
import SplashScreen from "./src/components/common/SplashScreen";
// 1. Import Expo Google Fonts hooks
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

/**
 * Inner main app wrapper that consumes ThemeContext.
 * Provides the actively selected dark/light theme to the PaperProvider
 * so all child components receive the correct Material Design tokens.
 * @returns {JSX.Element} The app with theme and navigation injected.
 */
function MainApp() {
  const { isDarkMode } = useContext(ThemeContext);
  const activeTheme = isDarkMode ? darkTheme : lightTheme;

  return (
    <PaperProvider theme={activeTheme}>
      <AppNavigator />
    </PaperProvider>
  );
}

/**
 * Root Application Component.
 * - Handles asynchronous loading of Google Fonts (Montserrat).
 * - Manages the visibility state of the initial SplashScreen component.
 * - Wraps the app in AuthProvider, ThemeProvider, and SafeAreaProvider.
 * @default
 * @returns {JSX.Element} The root app structure.
 */
export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  // 2. Load the variants we are going to use (Regular and Bold)
  let [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_700Bold,
  });

  // 3. Show splash while fonts load, or during the splash animation
  if (!fontsLoaded || showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        <SafeAreaProvider>
          <MainApp />
        </SafeAreaProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

