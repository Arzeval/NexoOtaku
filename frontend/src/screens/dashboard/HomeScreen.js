/**
 * @fileoverview Home screen with an upcoming events carousel and an infinite-scroll user feed.
 * @module HomeScreen
 */
import React, { useState, useCallback, useContext } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import {
  Text,
  Avatar,
  IconButton,
  useTheme,
  Icon,
  Surface,
  ActivityIndicator,
  Button,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

import Header from "../../components/header/Header";
import ScreenBackground from "../../components/common/ScreenBackground";
import { AuthContext } from "../../context/AuthContext";
import {
  getUpcomingEvents,
  getFeed,
  togglePostLike,
} from "../../services/contentService";

/**
 * Main landing screen of the application. Displays a horizontal carousel of upcoming events
 * and a vertically scrolling feed of posts tailored to the user.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {React.ReactElement} The rendered home screen.
 */
export default function HomeScreen({ navigation }) {
  const theme = useTheme();
  const { userToken } = useContext(AuthContext);
  const { t } = useTranslation();

  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [feedPosts, setFeedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [feedPage, setFeedPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreFeed, setHasMoreFeed] = useState(true);

  /**
   * Fetches the initial data for the home screen, including the upcoming events
   * and the first page of the main post feed.
   */
  const loadHomeData = async () => {
    try {
      // Load horizontal carousel events
      const eventsData = await getUpcomingEvents();
      setUpcomingEvents(eventsData);

      // Load first page of the vertical feed
      const feedResult = await getFeed(0);
      const posts = feedResult.posts || feedResult.content || feedResult;

      setFeedPosts(Array.isArray(posts) ? posts : []);
      setHasMoreFeed(feedResult.hasNext || false);
      setFeedPage(0);
    } catch (error) {
      console.error("❌ Error loading Home data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Fetches the next page of feed posts and appends them to the current list.
   * Prevents concurrent fetches if a load is already in progress.
   */
  const loadMoreFeed = async () => {
    if (loadingMore || !hasMoreFeed) return;

    setLoadingMore(true);
    try {
      const nextPage = feedPage + 1;
      const feedResult = await getFeed(nextPage);
      const newPosts = feedResult.posts || feedResult.content || feedResult;

      setFeedPosts((prev) => [
        ...prev,
        ...(Array.isArray(newPosts) ? newPosts : []),
      ]);
      setHasMoreFeed(feedResult.hasNext || false);
      setFeedPage(nextPage);
    } catch (error) {
      console.error("❌ Error loading more posts:", error);
    } finally {
      setLoadingMore(false);
    }
  };

  /**
   * Reloads the home screen data whenever the screen comes into focus
   * or when the user authentication token changes.
   */
  useFocusEffect(
    useCallback(() => {
      loadHomeData();
    }, [userToken]),
  );

  /**
   * Handles the manual pull-to-refresh action.
   */
  const onRefresh = () => {
    setRefreshing(true);
    loadHomeData();
  };

  /**
   * Navigates to the community details screen when a community name is pressed.
   *
   * @param {Object} post - The post containing the community data.
   */
  const handleCommunityPress = (post) => {
    if (post.communityId) {
      navigation.navigate("CommunityDetail", {
        event: {
          id: post.communityId,
          name: post.community?.name || post.communityName,
        },
      });
    }
  };

  /**
   * Handles toggling the like status on a post.
   * Optimistically updates the UI first, then calls the API. Reverts changes on failure.
   *
   * @param {Object} post - The post to toggle the like status for.
   */
  const handleLike = async (post) => {
    const wasLiked = post.isLiked;

    // Optimistic UI update
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
            ...p,
            isLiked: !wasLiked,
            likes: wasLiked
              ? Math.max(0, (p.likes || 0) - 1)
              : (p.likes || 0) + 1,
          }
          : p,
      ),
    );

    try {
      await togglePostLike(post.id);
    } catch (error) {
      // Revert optimistic update on failure
      setFeedPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
              ...p,
              isLiked: wasLiked,
              likes: wasLiked
                ? (p.likes || 0) + 1
                : Math.max(0, (p.likes || 0) - 1),
            }
            : p,
        ),
      );
    }
  };

  /**
   * Renders an individual post card for the feed.
   *
   * @param {Object} post - The post data to render.
   * @returns {React.ReactElement} The rendered post card.
   */
  const renderPost = (post) => (
    <TouchableOpacity
      key={post.id}
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate("PostDetail", { postId: post.id, post })
      }
    >
      <Surface
        style={[styles.postSurface, { backgroundColor: theme.colors.surface }]}
        elevation={1}
      >
        <View style={styles.postHeader}>
          <Avatar.Image
            size={40}
            source={{
              uri: post.avatar || "https://via.placeholder.com/150",
            }}
          />
          <View style={{ marginLeft: 12, flex: 1 }}>
            {post.community && (
              <TouchableOpacity onPress={() => handleCommunityPress(post)}>
                <Text
                  style={[
                    styles.communityText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {post.community?.name || post.communityName}
                </Text>
              </TouchableOpacity>
            )}
            <Text style={styles.userText}>
              {post.organizer} • {post.timeAgo}
            </Text>
          </View>
          <IconButton icon="dots-vertical" size={20} onPress={() => { }} />
        </View>

        <View style={styles.postContent}>
          <Text style={[styles.postTitle, { color: theme.colors.onSurface }]}>
            {post.title}
          </Text>
          {post.description ? (
            <Text
              style={[
                styles.postBody,
                { color: theme.colors.onSurfaceVariant },
              ]}
              numberOfLines={3}
            >
              {post.description}
            </Text>
          ) : null}
        </View>

        {post.image && (
          <Image source={{ uri: post.image }} style={styles.postImage} />
        )}

        <View style={styles.postFooter}>
          <View style={styles.leftActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleLike(post)}
            >
              <Icon
                source={post.isLiked ? "heart" : "heart-outline"}
                size={24}
                color={
                  post.isLiked
                    ? theme.colors.error
                    : theme.colors.onSurfaceVariant
                }
              />
              <Text
                style={[
                  styles.actionText,
                  post.isLiked && { color: theme.colors.error },
                ]}
              >
                {post.likes}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Icon
                source="comment-outline"
                size={22}
                color={theme.colors.onSurfaceVariant}
              />
              <Text style={styles.actionText}>{post.comments}</Text>
            </TouchableOpacity>
          </View>
          <IconButton icon="bookmark-outline" size={24} />
        </View>
      </Surface>
    </TouchableOpacity>
  );

  return (
    <ScreenBackground>
      <Header navigation={navigation} />

      {loading && !refreshing ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
        >
          <View style={styles.sectionHeader}>
            <Text
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              {userToken
                ? t("home.my_upcoming_events")
                : t("home.featured_events")}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Calendar")}>
              <Text
                style={{
                  color: theme.colors.primary,
                  fontWeight: "600",
                }}
              >
                {t("home.view_calendar")}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eventList}
          >
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate("Event", { event: item })}
                >
                  <Surface
                    style={[
                      styles.eventCard,
                      { backgroundColor: theme.colors.surface },
                    ]}
                    elevation={2}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={styles.eventCardImage}
                    />
                    <View style={styles.eventCardBadge}>
                      <Text style={styles.badgeText}>
                        {item.formattedDate?.split(" ")[0] || "??"}
                      </Text>
                      <Text style={[styles.badgeText, { fontSize: 10 }]}>
                        {item.formattedDate?.split(" ")[1] || "MES"}
                      </Text>
                    </View>
                    <View style={styles.eventCardContent}>
                      <Text
                        style={[
                          styles.eventCardTitle,
                          { color: theme.colors.onSurface },
                        ]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                      <View style={styles.eventCardInfo}>
                        <Icon
                          source="map-marker-outline"
                          size={14}
                          color="gray"
                        />
                        <Text style={styles.eventCardSub} numberOfLines={1}>
                          {item.location}
                        </Text>
                      </View>
                    </View>
                  </Surface>
                </TouchableOpacity>
              ))
            ) : (
              <Text
                style={{
                  marginLeft: 20,
                  color: "gray",
                  fontStyle: "italic",
                }}
              >
                {t("home.no_upcoming_events")}
              </Text>
            )}
          </ScrollView>

          <View style={[styles.sectionHeader, { marginTop: 20 }]}>
            <Text
              style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
            >
              {t("home.for_you")}
            </Text>

          </View>

          <View style={styles.feedContainer}>
            {feedPosts.length > 0 ? (
              <>
                {feedPosts.map((post) => renderPost(post))}
                {loadingMore && (
                  <ActivityIndicator
                    size="large"
                    color={theme.colors.primary}
                    style={{ marginTop: 20 }}
                  />
                )}
                <Button
                  mode="outlined"
                  onPress={loadMoreFeed}
                  disabled={loadingMore || !hasMoreFeed}
                  style={{ marginTop: 20, marginBottom: 20 }}
                >
                  {hasMoreFeed ? t("home.load_more") : t("home.no_more")}
                </Button>
              </>
            ) : (
              <Text
                style={{
                  textAlign: "center",
                  marginTop: 20,
                  color: "gray",
                }}
              >
                {t("home.no_recent_posts")}
              </Text>
            )}
          </View>
        </ScrollView>
      )}
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  eventList: { paddingLeft: 20, paddingRight: 10, paddingBottom: 10 },
  eventCard: {
    width: 220,
    marginRight: 15,
    borderRadius: 16,
    overflow: "hidden",
  },
  eventCardImage: { width: "100%", height: 120 },
  eventCardBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 6,
    borderRadius: 8,
    alignItems: "center",
    minWidth: 40,
  },
  badgeText: { fontWeight: "800", fontSize: 14, color: "#000" },
  eventCardContent: { padding: 12 },
  eventCardTitle: { fontWeight: "700", fontSize: 15, marginBottom: 4 },
  eventCardInfo: { flexDirection: "row", alignItems: "center" },
  eventCardSub: { fontSize: 12, color: "gray", marginLeft: 4, flex: 1 },
  feedContainer: { paddingHorizontal: 16 },
  postSurface: { borderRadius: 16, marginBottom: 20, overflow: "hidden" },
  postHeader: { flexDirection: "row", alignItems: "center", padding: 12 },
  communityText: { fontWeight: "800", fontSize: 14 },
  userText: { fontSize: 11, color: "gray" },
  postContent: { paddingHorizontal: 16, paddingBottom: 12 },
  postTitle: { fontWeight: "700", fontSize: 16, marginBottom: 4 },
  postBody: { fontSize: 14, lineHeight: 20 },
  postImage: {
    width: "92%",
    height: 200,
    alignSelf: "center",
    borderRadius: 12,
    marginBottom: 8,
  },
  postFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  leftActions: { flexDirection: "row", alignItems: "center" },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    marginRight: 8,
  },
  actionText: {
    marginLeft: 6,
    fontWeight: "700",
    fontSize: 13,
    color: "#333",
  },
});