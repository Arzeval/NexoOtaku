/**
 * @fileoverview Settings screen with theme toggle, language selection, and account actions.
 * @module SettingsMenu
 */
import React, { useState, useContext } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Linking,
  SafeAreaView,
  Platform,
  StatusBar,
} from "react-native";
import {
  List,
  Surface,
  IconButton,
  useTheme,
  Text,
  Avatar,
  Divider,
  Switch,
  Button,
  Portal,
  Dialog,
  RadioButton,
} from "react-native-paper";
import { useTranslation } from "react-i18next";
import { ThemeContext } from "../../context/ThemeContext";
import { AuthContext } from "../../context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ScreenBackground from "../common/ScreenBackground";

/**
 * Renders the application settings menu.
 * Provides controls for notifications, theme generation, language preferences,
 * and user account options such as logout.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {React.ReactElement} The settings menu screen.
 */
export default function SettingsMenu({ navigation }) {
  const theme = useTheme();
  const { logout, userData, userToken } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  const { t, i18n } = useTranslation();
  const [isLanguageDialogVisible, setLanguageDialogVisible] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const LANGUAGES = {
    en: "English",
    es: "Español",
    zh: "中文",
    jp: "日本語",
  };

  const currentLangCode = i18n?.language || "es";
  const currentLangLabel = LANGUAGES[currentLangCode] || "Español";

  /**
   * Updates the application language and persists the choice.
   * @param {string} lang - The selected language code (e.g., 'es', 'en').
   */
  const changeLanguage = async (lang) => {
    setLanguageDialogVisible(false);

    try {
      await AsyncStorage.setItem("user-language", lang);
    } catch (e) {
      console.error("Error guardando idioma", e);
    }

    setTimeout(() => {
      if (i18n && i18n.changeLanguage) {
        i18n.changeLanguage(lang);
      }
    }, 300);
  };

  /**
   * Prompts the user to confirm and then logs them out of the application.
   */
  const handleLogout = () => {
    Alert.alert(
      t("settings.logout_confirm_title"),
      t("settings.logout_confirm_message"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.exit"),
          style: "destructive",
          onPress: async () => {
            try {
              navigation.navigate("MainTabs", { screen: "Home" });
              setTimeout(async () => {
                await logout();
              }, 500);
            } catch (error) {
              console.error("Error al salir:", error);
            }
          },
        },
      ],
    );
  };

  /**
   * Opens an external URL using the device's native browser.
   * @param {string} url - The URL to open.
   */
  const openLink = (url) => {
    Linking.openURL(url).catch((err) => console.error(err));
  };

  /**
   * Retrieves the current user's avatar image URL or generates a fallback image.
   * @returns {Object} Image source object with a URI.
   */
  const getUserImage = () => {
    if (userData?.profileImage) return { uri: userData.profileImage };
    if (userData?.avatar) return { uri: userData.avatar };
    return {
      uri: `https://ui-avatars.com/api/?name=${userData?.username || "User"}&background=random`,
    };
  };

  return (
    <ScreenBackground style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
            {t("settings.title")}
          </Text>
          <View style={{ width: 48 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {userToken && userData ? (
            <>
              <View style={styles.profileSection}>
                <Avatar.Image
                  size={80}
                  source={getUserImage()}
                  style={{ backgroundColor: theme.colors.surfaceVariant }}
                />
                <Text
                  variant="titleLarge"
                  style={{ fontWeight: "bold", marginTop: 10 }}
                >
                  {userData.username}
                </Text>
                <Text variant="bodyMedium" style={{ color: "gray" }}>
                  {userData.email}
                </Text>
                <Button
                  mode="text"
                  compact
                  onPress={() => navigation.navigate("EditProfileScreen")}
                  style={{ marginTop: 5 }}
                >
                  {t("settings.edit_profile")}
                </Button>
              </View>
              <Divider style={{ marginVertical: 10 }} />
            </>
          ) : null}

          <Text style={styles.sectionTitle}>{t("settings.app_section")}</Text>
          <Surface
            style={[
              styles.settingsCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
            elevation={0}
          >
            <List.Item
              title={t("settings.notifications")}
              left={(props) => <List.Icon {...props} icon="bell-outline" />}
              right={() => (
                <Switch
                  value={notificationsEnabled}
                  onValueChange={() =>
                    setNotificationsEnabled(!notificationsEnabled)
                  }
                  color={theme.colors.primary}
                />
              )}
            />
            <Divider />
            <List.Item
              title={t("settings.dark_mode")}
              left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
              right={() => (
                <Switch
                  value={isDarkMode}
                  onValueChange={toggleTheme}
                  color={theme.colors.primary}
                />
              )}
            />
          </Surface>

          <Text style={styles.sectionTitle}>
            {t("settings.preferences_section")}
          </Text>
          <Surface
            style={[
              styles.settingsCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
            elevation={0}
          >
            <List.Item
              title={t("settings.language")}
              description={currentLangLabel}
              left={(props) => <List.Icon {...props} icon="translate" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => setLanguageDialogVisible(true)}
            />
          </Surface>

          <Text style={styles.sectionTitle}>{t("settings.info_section")}</Text>
          <Surface
            style={[
              styles.settingsCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
            elevation={0}
          >
            <List.Item
              title={t("settings.terms")}
              left={(props) => (
                <List.Icon {...props} icon="file-document-outline" />
              )}
              onPress={() => openLink("https://nexootaku-terms.carrd.co/")}
              right={(props) => (
                <List.Icon {...props} icon="open-in-new" size={20} />
              )}
            />
            <Divider />
            <List.Item
              title={t("settings.app_version")}
              description="v1.0.0 (MVP)"
              left={(props) => (
                <List.Icon {...props} icon="information-outline" />
              )}
            />
          </Surface>

          {userToken ? (
            <View style={styles.logoutContainer}>
              <Surface
                style={[
                  styles.settingsCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.outlineVariant,
                  },
                ]}
                elevation={0}
              >
                <List.Item
                  title={t("settings.logout_button")}
                  titleStyle={{ color: theme.colors.error, fontWeight: "bold" }}
                  left={(props) => (
                    <List.Icon
                      {...props}
                      icon="logout"
                      color={theme.colors.error}
                    />
                  )}
                  onPress={handleLogout}
                />
              </Surface>
              <Button
                mode="text"
                compact
                textColor="gray"
                style={{ marginTop: 20 }}
                onPress={() =>
                  Alert.alert(
                    t("common.delete_account"),
                    t("common.delete_account_msg"),
                  )
                }
              >
                {t("settings.delete_account")}
              </Button>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>

      <Portal>
        <Dialog
          visible={isLanguageDialogVisible}
          onDismiss={() => setLanguageDialogVisible(false)}
          style={{ backgroundColor: theme.colors.surface, borderRadius: 12 }}
        >
          <Dialog.Title>{t("settings.select_language")}</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={changeLanguage}
              value={currentLangCode}
            >
              <RadioButton.Item
                label="Español"
                value="es"
                color={theme.colors.primary}
              />
              <RadioButton.Item
                label="English"
                value="en"
                color={theme.colors.primary}
              />
              <RadioButton.Item
                label="中文"
                value="zh"
                color={theme.colors.primary}
              />
              <RadioButton.Item
                label="日本語 "
                value="jp"
                color={theme.colors.primary}
              />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLanguageDialogVisible(false)}>
              {t("common.cancel")}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  scrollContent: { padding: 20, paddingBottom: 50 },
  profileSection: { alignItems: "center", marginBottom: 10 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "gray",
    marginBottom: 8,
    marginTop: 20,
    marginLeft: 4,
  },
  settingsCard: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
  },
  logoutContainer: { marginTop: 40, alignItems: "center" },
});
