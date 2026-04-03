/**
 * @fileoverview Application header bar with logo, navigation icons, and user avatar.
 * Shows login button for guests and settings/profile icons for authenticated users.
 * @module components/header/Header
 */
import React, { useContext } from "react";
import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import {
  Surface,
  IconButton,
  Avatar,
  Button,
  useTheme,
} from "react-native-paper";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";
import { ThemeContext } from "../../context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const logoDay = require("../../../assets/logo-day.png");
const logoNight = require("../../../assets/logo-night.png");

export default function Header({ navigation }) {
  const theme = useTheme();
  const { userToken, userData } = useContext(AuthContext);
  const { isDarkMode } = useContext(ThemeContext);
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Surface
      style={[
        styles.topBar,
        {
          backgroundColor: theme.colors.surface,
          paddingTop: Math.max(insets.top, 20) + 10,
        },
      ]}
      elevation={2}
    >
      <TouchableOpacity
        onPress={() => navigation.navigate("Home")}
        activeOpacity={0.7}
      >
        <Image
          source={isDarkMode ? logoNight : logoDay}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={styles.actions}>
        <IconButton
          icon="cog-outline"
          size={24}
          onPress={() => navigation.navigate("Settings")}
        />

        {userToken ? (
          <>
            <TouchableOpacity
              onPress={() => navigation.navigate("Profile")}
              style={styles.avatarContainer}
            >
              {userData && (userData.profileImage || userData.avatar) ? (
                <Avatar.Image
                  size={32}
                  source={{ uri: userData.profileImage || userData.avatar }}
                />
              ) : (
                <Avatar.Icon
                  size={32}
                  icon="account"
                  style={{ backgroundColor: theme.colors.primaryContainer }}
                />
              )}
            </TouchableOpacity>
          </>
        ) : (
          <Button
            mode="contained"
            compact
            onPress={() => navigation.navigate("Login")}
            style={{ borderRadius: 20 }}
            labelStyle={{ fontSize: 12, marginHorizontal: 12 }}
          >
            {t("header.login_button")}
          </Button>
        )}
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  logoImage: {
    height: 32,
    width: 140,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    marginLeft: 8,
    justifyContent: "center",
  },
});
