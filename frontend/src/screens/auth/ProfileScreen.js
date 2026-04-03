/**
 * @fileoverview Profile screen that shows guest view or authenticated user profile.
 * @module ProfileScreen
 */
import React, { useContext, useState, useCallback } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useTheme, Text, Button, Avatar } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

import { AuthContext } from "../../context/AuthContext";
import {
  getMyProfile,
  getMyEvents,
  getMyCommunities,
  getMyPosts,
} from "../../services/userService";
import {
  mapPostToFrontend,
  mapCommunityToFrontend,
  getLikedPosts,
} from "../../services/contentService";
import UserProfileView from "../../components/profile/UserProfileView";

/**
 * Renders the main user profile. Displays prompt to login for guests,
 * and fetches detailed metrics (events, communities, posts) for logged-in users.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The profile screen.
 */
const ProfileScreen = ({ navigation }) => {
  const theme = useTheme();
  const { userToken, logout } = useContext(AuthContext);
  const { t } = useTranslation();

  const [userData, setUserData] = useState(null);
  const [userEvents, setUserEvents] = useState([]);
  const [userCommunities, setUserCommunities] = useState([]);
  const [userPosts, setUserPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchProfileData = async () => {
        if (!userToken) {
          if (isActive) setIsLoading(false);
          return;
        }

        if (!userData) setIsLoading(true);

        try {
          const profile = await getMyProfile();

          if (isActive) {
            setUserData(profile);

            const [eventsData, communitiesData, postsData, likedData] =
              await Promise.all([
                getMyEvents(0),
                getMyCommunities(0),
                getMyPosts(0),
                getLikedPosts(),
              ]);

            const eventsArray = Array.isArray(eventsData)
              ? eventsData
              : eventsData.content || [];
            const mappedEvents = eventsArray.map(mapPostToFrontend);
            setUserEvents(mappedEvents);

            const communitiesArray = Array.isArray(communitiesData)
              ? communitiesData
              : communitiesData.content || [];
            const mappedCommunities = communitiesArray.map(
              mapCommunityToFrontend,
            );
            setUserCommunities(mappedCommunities);

            const postsArray = Array.isArray(postsData)
              ? postsData
              : postsData.content || [];
            const mappedPosts = postsArray.map(mapPostToFrontend);
            setUserPosts(mappedPosts);

            setLikedPosts(Array.isArray(likedData) ? likedData : []);
          }
        } catch (error) {
          console.error("Error loading profile data:", error);
        } finally {
          if (isActive) setIsLoading(false);
        }
      };

      fetchProfileData();

      return () => {
        isActive = false;
      };
    }, [userToken]),
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!userToken || !userData) {
    return (
      <View
        style={[
          styles.center,
          { padding: 30, backgroundColor: theme.colors.background },
        ]}
      >
        <Avatar.Icon
          size={100}
          icon="account-circle-outline"
          style={{ backgroundColor: theme.colors.secondaryContainer }}
        />
        <Text
          variant="headlineMedium"
          style={{ fontWeight: "bold", marginTop: 20, textAlign: "center" }}
        >
          {t("auth.join_us")}
        </Text>
        <Button
          mode="contained"
          onPress={() => navigation.navigate("Login")}
          style={{ width: "100%", marginTop: 20 }}
        >
          {t("auth.log_in")}
        </Button>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate("Register")}
          style={{ width: "100%", marginTop: 10 }}
        >
          {t("auth.sign_up")}
        </Button>
      </View>
    );
  }

  return (
    <UserProfileView
      user={userData}
      events={userEvents}
      communities={userCommunities}
      posts={userPosts}
      likedPosts={likedPosts}
      isOwnProfile={true}
      onEditPress={() => navigation.navigate("EditProfileScreen")}
      onLogoutPress={logout}
      navigation={navigation}
    />
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});

export default ProfileScreen;
