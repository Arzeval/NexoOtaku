/**
 * @fileoverview Internationalization (i18n) configuration for the app.
 * Supports Spanish (es), English (en), and Chinese (zh).
 * Uses AsyncStorage to persist the user's language preference and
 * falls back to the device locale on first launch.
 * @module services/i18n
 */

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

import en from "./en/en.json";
import es from "./es/es.json";
import zh from "./zh/zh.json";
import jp from "./jp/jp.json";

/** @type {Object.<string, {translation: Object}>} Available translation resources */
const resources = {
  en: { translation: en },
  es: { translation: es },
  zh: { translation: zh },
  jp: { translation: jp },
};

/**
 * Custom language detector that reads the saved preference from AsyncStorage.
 * If no preference is found, it falls back to the device's locale.
 * @type {import('i18next').LanguageDetectorAsyncModule}
 */
const languageDetector = {
  type: "languageDetector",
  async: true,

  /**
   * Detects the user's preferred language.
   * @param {Function} callback - Called with the detected language code.
   */
  detect: async (callback) => {
    try {
      const savedLanguage = await AsyncStorage.getItem("user-language");
      if (savedLanguage) {
        callback(savedLanguage);
        return;
      }
    } catch (error) {
    }

    const deviceLanguage = Localization.getLocales()[0].languageCode;
    callback(deviceLanguage);
  },

  init: () => { },

  /**
   * Persists the selected language to AsyncStorage.
   * @param {string} language - The language code to cache.
   */
  cacheUserLanguage: async (language) => {
    try {
      await AsyncStorage.setItem("user-language", language);
    } catch (error) {
    }
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "es",
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
