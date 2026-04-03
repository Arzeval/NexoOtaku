# 🎌 NexoOtaku

A cross-platform mobile social network for anime and manga fans, built with **React Native** and **Expo**. NexoOtaku connects otaku communities by offering an event calendar, community hubs, anime browsing, social feeds, and more — all wrapped in a polished Material Design 3 interface with dark mode support.

---

## ✨ Features

### 🏠 Home Feed
- Upcoming events carousel with horizontal scrolling
- Infinite-scroll social feed with posts from followed communities
- Like/unlike posts directly from the feed
- Pull-to-refresh for the latest content

### 📅 Calendar
- Interactive calendar view of anime events
- Browse events by date with a visual month grid
- Quick access to event details

### 🎬 Anime Browser
- Browse and search a curated anime catalog
- Detailed anime pages with synopsis, genres, and metadata

### 🗺️ Communities
- Discover and join otaku communities
- Create and edit communities with cover images
- Community detail pages with member posts
- Map view integration for local meetups

### 👤 User Profiles
- Registration and login with email verification
- Editable profiles with avatar and bio
- View other users' profiles and their posts
- Account deletion support

### 📝 Posts
- Create rich posts with images (via device camera or gallery)
- Post within communities
- Detail view with full content and interactions
- Like system with optimistic UI updates

### 🎨 Theming
- **Light** and **Dark** mode with dynamic backgrounds
- Material Design 3 color system powered by React Native Paper
- Montserrat typography via Google Fonts
- Custom splash screen with themed logo

### 🌐 Internationalization (i18n)
- Multi-language support: **Spanish**, **English**, **Chinese**, and **Japanese**
- Automatic device-locale detection on first launch
- Persistent language preference saved to local storage

### ⚙️ Settings
- Language selector
- Theme toggle (light/dark)
- Notifications screen (placeholder)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [React Native](https://reactnative.dev/) 0.81 + [Expo](https://expo.dev/) SDK 54 |
| **Navigation** | [React Navigation](https://reactnavigation.org/) v7 (Native Stack + Bottom Tabs) |
| **UI Library** | [React Native Paper](https://callstack.github.io/react-native-paper/) (Material Design 3) |
| **State / Context** | React Context API (`AuthContext`, `ThemeContext`) |
| **HTTP Client** | [Axios](https://axios-http.com/) |
| **i18n** | [i18next](https://www.i18next.com/) + react-i18next + expo-localization |
| **Storage** | AsyncStorage / Expo SecureStore |
| **Maps** | react-native-maps |
| **Image Picker** | expo-image-picker |
| **Fonts** | @expo-google-fonts/montserrat |
| **Icons** | react-native-vector-icons + React Native Paper icons |

---

<p align="center">
  Made with ❤️ by the NexoOtaku team
</p>
