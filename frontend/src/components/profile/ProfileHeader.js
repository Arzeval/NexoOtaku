/**
 * @fileoverview Profile header component displaying the user's banner, avatar, 
 * handle, bio, and follow statistics.
 * @module ProfileHeader
 */
import React from "react";
import { View, StyleSheet } from "react-native";
import { Text, Avatar, Button, useTheme, IconButton } from "react-native-paper";

/**
 * Renders the top section of the user profile.
 * Handles fallback data fields to accommodate differences between
 * the standard backend user model and the user DTO.
 *
 * @param {Object} props - React component props.
 * @param {Object} props.user - The user data object.
 * @param {function(): void} props.onEdit - Callback fired when the "Edit Profile" button is pressed.
 * @returns {React.ReactElement} The rendered profile header component.
 */
export default function ProfileHeader({ user, onEdit }) {
  const theme = useTheme();

  const avatarUrl = user.profileImage || user.avatar || user.image;
  const rawDate = user.createdAt || user.joinDate;

  /**
   * Formats a raw date value into a localized, human-readable string.
   *
   * If `rawDate` is provided, it converts the value into a Date object and
   * formats it using `toLocaleDateString` with the following options:
   * - year: numeric (e.g., 2026)
   * - month: long (e.g., February)
   * - day: numeric (e.g., 23)
   *
   * If `rawDate` is null, undefined, or otherwise falsy, an empty string is returned.
   *
   * @param {string | number | Date | null | undefined} rawDate - The raw date value to format.
   * @returns {string} The formatted date string or an empty string if no date is provided.
   */
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    : "";

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View
        style={[
          styles.banner,
          { backgroundColor: theme.colors.secondaryContainer },
        ]}
      />

      <View style={styles.profileContent}>
        <View
          style={[
            styles.avatarWrapper,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          {avatarUrl ? (
            <Avatar.Image size={110} source={{ uri: avatarUrl }} />
          ) : (
            <Avatar.Icon size={110} icon="account" />
          )}
        </View>

        <Text variant="headlineMedium" style={styles.handle}>
          @{user.username}
        </Text>

        {formattedDate ? (
          <Text
            variant="labelMedium"
            style={{ color: "gray", marginBottom: 5 }}
          >
            Se unió el {formattedDate}
          </Text>
        ) : null}

        <Text variant="bodyMedium" style={styles.bio}>
          {user.description || user.bio || "Sin descripción"}
        </Text>

        {(user.followersCount !== undefined ||
          user.followingCount !== undefined ||
          user.stats) && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <IconButton icon="account" size={16} style={{ margin: 0 }} />
                <Text variant="bodyMedium" style={{ fontWeight: "bold" }}>
                  {user.followingCount ?? user.stats?.following ?? 0} seguidos
                </Text>
              </View>
              <View style={styles.statItem}>
                <IconButton
                  icon="account-group"
                  size={16}
                  style={{ margin: 0 }}
                />
                <Text variant="bodyMedium" style={{ fontWeight: "bold" }}>
                  {user.followersCount ?? user.stats?.followers ?? 0} Seguidores
                </Text>
              </View>
            </View>
          )}

        <Button
          mode="contained-tonal"
          onPress={onEdit}
          icon="pencil"
          style={styles.editButton}
          contentStyle={{ height: 40 }}
        >
          Editar Perfil
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  banner: {
    height: 150,
    width: "100%",
  },
  profileContent: {
    alignItems: "center",
    marginTop: -55,
  },
  avatarWrapper: {
    padding: 4,
    borderRadius: 100,
  },
  handle: {
    fontWeight: "bold",
    marginTop: 10,
  },
  bio: {
    textAlign: "center",
    color: "gray",
    marginTop: 5,
    paddingHorizontal: 40,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 15,
    marginTop: 10,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    marginTop: 15,
    borderRadius: 20,
    width: "50%",
  },
});