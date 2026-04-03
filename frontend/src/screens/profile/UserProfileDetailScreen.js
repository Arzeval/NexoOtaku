/**
 * @fileoverview Screen for viewing another users profile.
 * @module UserProfileDetailScreen
 */
import React, { useState, useEffect } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useTheme, Text, Button } from "react-native-paper";
import {
  getUserProfile,
  getUserEvents,
  getUserCommunities,
  getUserPosts,
} from "../../services/userService";
import UserProfileView from "../../components/profile/UserProfileView";
import {
  mapPostToFrontend,
  mapCommunityToFrontend,
} from "../../services/contentService";

/**
 * Renders the detail view for another user's profile, including their items.
 * Fetches and displays their public events, communities, and posts.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route containing params like userId.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The user profile detail screen.
 */
export default function UserProfileDetailScreen({ route, navigation }) {
  const theme = useTheme();
  const [user, setUser] = useState(null);
  const [userEvents, setUserEvents] = useState([]);
  const [userCommunities, setUserCommunities] = useState([]);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const { userId } = route.params || {};

  useEffect(() => {
    if (!userId) {
      navigation.goBack();
      return;
    }

    loadUserProfile();
  }, [userId]);

  /**
   * Loads the current user's profile information, events, communities, and posts in parallel.
   */
  const loadUserProfile = async () => {
    try {
      setLoading(true);

      const userData = await getUserProfile(userId);
      setUser(userData);

      const [eventsData, communitiesData, postsData] = await Promise.all([
        getUserEvents(userId),
        getUserCommunities(userId),
        getUserPosts(userId, 0),
      ]);

      const eventsArray = Array.isArray(eventsData)
        ? eventsData
        : eventsData.content || [];
      const mappedEvents = eventsArray.map(mapPostToFrontend);
      setUserEvents(mappedEvents);

      const communitiesArray = Array.isArray(communitiesData)
        ? communitiesData
        : communitiesData.content || [];
      const mappedCommunities = communitiesArray.map(mapCommunityToFrontend);
      setUserCommunities(mappedCommunities);

      const postsArray = Array.isArray(postsData)
        ? postsData
        : postsData.content || [];
      const mappedPosts = postsArray.map(mapPostToFrontend);
      setUserPosts(mappedPosts);
    } catch (error) {
      console.error("Error loading perfil:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 10, color: "gray" }}>Cargando perfil...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View
        style={[
          styles.errorContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text style={{ color: theme.colors.onBackground }}>
          No se pudo cargar el perfil
        </Text>
        <Button onPress={() => navigation.goBack()} style={{ marginTop: 16 }}>
          Volver
        </Button>
      </View>
    );
  }

  return (
    <UserProfileView
      user={user}
      events={userEvents}
      communities={userCommunities}
      posts={userPosts}
      isOwnProfile={false}
      navigation={navigation}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
});
