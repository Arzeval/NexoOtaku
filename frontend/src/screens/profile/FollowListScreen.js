/**
 * @fileoverview Screen for viewing a user's followers or following list.
 * @module FollowListScreen
 */
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Platform,
} from "react-native";
import {
  Text,
  useTheme,
  IconButton,
  Avatar,
  Divider,
} from "react-native-paper";
import { useTranslation } from "react-i18next";
import {
  getMyFollowers,
  getMyFollowing,
  getUserFollowers,
  getUserFollowing,
} from "../../services/userService";

/**
 * Screen that displays lists of users that a person is following or followed by.
 * Supports both standard users and the logged-in user.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route containing params like userId, initialTab, etc.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The follow list screen.
 */
export default function FollowListScreen({ route, navigation }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const {
    userId,
    initialTab = "followers",
    isOwnProfile = false,
    username = "",
  } = route.params || {};

  const [activeTab, setActiveTab] = useState(initialTab);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Triggers the initial data load, handling loading states.
   */
  const loadData = async () => {
    try {
      setLoading(true);
      await fetchData();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches the relevant followers and following data based on the profile type.
   */
  const fetchData = async () => {
    try {
      if (isOwnProfile) {
        const [followersData, followingData] = await Promise.all([
          getMyFollowers(),
          getMyFollowing(),
        ]);
        setFollowers(followersData || []);
        setFollowing(followingData || []);
      } else {
        const [followersData, followingData] = await Promise.all([
          getUserFollowers(userId),
          getUserFollowing(userId),
        ]);
        setFollowers(followersData || []);
        setFollowing(followingData || []);
      }
    } catch (error) {
      console.error("Error fetching follow data", error);
    }
  };

  /**
   * Handles the pull-to-refresh action on the lists.
   */
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  useEffect(() => {
    if (!userId && !isOwnProfile) {
      navigation.goBack();
      return;
    }
    loadData();
  }, [userId, isOwnProfile]);

  /**
   * Navigates to the tapped user's profile view, unless it is the same as the current profile.
   * @param {string} selectedUserId - ID of the user to view.
   */
  const handleUserPress = (selectedUserId) => {
    if (selectedUserId === userId) return;
    navigation.push("UserProfileDetail", { userId: selectedUserId });
  };

  /**
   * Renders an individual user list item displaying avatar and username.
   * @param {Object} props - List item prop object.
   * @param {Object} props.item - The user data to render.
   * @returns {React.ReactElement} The user item block.
   */
  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => handleUserPress(item.id)}
    >
      <Avatar.Image
        size={50}
        source={{
          uri:
            item.avatar ||
            item.profileImage ||
            "https://via.placeholder.com/150",
        }}
        style={styles.avatar}
      />
      <View style={styles.userInfo}>
        <Text style={[styles.username, { color: theme.colors.onBackground }]}>
          {item.username || "Usuario"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
        <View style={{ flex: 1, alignItems: "center", marginRight: 48 }}>
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
            {username || (isOwnProfile ? "Mi Perfil" : "Usuario")}
          </Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === "followers"
              ? { borderBottomColor: theme.colors.primary }
              : {},
          ]}
          onPress={() => setActiveTab("followers")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "followers"
                ? { color: theme.colors.primary, fontWeight: "bold" }
                : { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {followers.length}{" "}
            {t("follow.followers", { defaultValue: "Seguidores" })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === "following"
              ? { borderBottomColor: theme.colors.primary }
              : {},
          ]}
          onPress={() => setActiveTab("following")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "following"
                ? { color: theme.colors.primary, fontWeight: "bold" }
                : { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {following.length}{" "}
            {t("follow.following", { defaultValue: "Siguiendo" })}
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={activeTab === "followers" ? followers : following}
          keyExtractor={(item, index) =>
            item.id?.toString() || index.toString()
          }
          renderItem={renderUserItem}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={{ color: theme.colors.onSurfaceVariant }}>
                {activeTab === "followers"
                  ? "No hay seguidores aún."
                  : "No sigue a nadie aún."}
              </Text>
            </View>
          }
        />
      )}
    </View>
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
    height: 60,
    elevation: 2,
  },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: {
    fontSize: 16,
  },
  listContent: {
    flexGrow: 1,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: "bold",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginTop: 50,
  },
});
