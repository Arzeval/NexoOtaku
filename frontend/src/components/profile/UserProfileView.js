/**
 * @fileoverview User profile view component displaying user details, follow stats,
 * and tabbed lists of associated events, communities, and posts.
 * @module UserProfileView
 */
import React, { useState, useContext } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import {
  Text,
  Avatar,
  Button,
  useTheme,
  Chip,
  Surface,
} from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";
import { toggleFollow } from "../../services/userService";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Renders the user profile interface.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.user - The user data object to display.
 * @param {Array} [props.events=[]] - List of events the user created or joined.
 * @param {Array} [props.communities=[]] - List of communities the user belongs to.
 * @param {Array} [props.posts=[]] - List of posts created by the user.
 * @param {Array} [props.likedPosts=[]] - List of posts the user has liked.
 * @param {boolean} props.isOwnProfile - Flag indicating if the logged-in user is viewing their own profile.
 * @param {function(): void} props.onEditPress - Callback fired when the edit profile button is pressed.
 * @param {function(): void} props.onLogoutPress - Callback fired when the logout button is pressed.
 * @param {Object} props.navigation - React Navigation object.
 * @returns {React.ReactElement} The rendered user profile view.
 */
const UserProfileView = ({
  user,
  events = [],
  communities = [],
  posts = [],
  likedPosts = [],
  isOwnProfile,
  onEditPress,
  onLogoutPress,
  navigation,
}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  /** @type {[string, React.Dispatch<React.SetStateAction<string>>]} The currently active tab. */
  const [tab, setTab] = useState("events");

  const { deleteAccount, userData } = useContext(AuthContext);
  const { t } = useTranslation();

  const [isFollowing, setIsFollowing] = useState(user?.isFollowing || false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState(
    user?.followersCount ?? user?.followers ?? 0,
  );

  /**
   * Handles the follow/unfollow toggle action for the displayed user.
   */
  const handleFollowToggle = async () => {
    if (!userData) {
      Alert.alert(
        t("common.login_required", { defaultValue: "Log In" }),
        t("follow.login_required_msg", {
          defaultValue: "You must log in to follow users.",
        }),
      );
      return;
    }
    if (followLoading) return;

    setFollowLoading(true);
    try {
      const response = await toggleFollow(user?.id);
      const nowFollowing = response.followed ?? !isFollowing;
      setIsFollowing(nowFollowing);
      setFollowerCount((prev) =>
        nowFollowing ? prev + 1 : Math.max(0, prev - 1),
      );
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setFollowLoading(false);
    }
  };

  /** Renders the list of events. */
  const renderEvents = () => (
    <View style={styles.listContainer}>
      {events.length > 0 ? (
        events.map((event) => (
          <TouchableOpacity
            key={event.id}
            onPress={() => navigation.navigate("Event", { event })}
          >
            <Surface
              style={[
                styles.cardItem,
                { backgroundColor: theme.colors.surface },
              ]}
              elevation={1}
            >
              <Image
                source={{
                  uri: event.image || "https://via.placeholder.com/150",
                }}
                style={styles.cardImage}
              />
              <View style={styles.cardContent}>
                <Text
                  variant="titleMedium"
                  style={{ fontWeight: "bold", color: theme.colors.onSurface }}
                >
                  {event.title}
                </Text>
                {event.formattedDate && (
                  <View style={styles.rowInfo}>
                    <MaterialCommunityIcons
                      name="calendar"
                      size={14}
                      color="gray"
                    />
                    <Text style={styles.infoText}>{event.formattedDate}</Text>
                  </View>
                )}

                {isOwnProfile && (
                  <View style={{ flexDirection: "row", marginTop: 6, gap: 6 }}>
                    {event.isOwner && (
                      <Chip
                        size="small"
                        style={{ backgroundColor: "#E3F2FD" }}
                        textStyle={{ fontSize: 10, color: "#1976D2" }}
                      >
                        Creador
                      </Chip>
                    )}
                    {event.isJoined && !event.isOwner && (
                      <Chip
                        size="small"
                        style={{ backgroundColor: "#F3E5F5" }}
                        textStyle={{ fontSize: 10, color: "#7B1FA2" }}
                      >
                        Unido
                      </Chip>
                    )}
                  </View>
                )}
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={theme.colors.onSurfaceVariant}
              />
            </Surface>
          </TouchableOpacity>
        ))
      ) : (
        <Text
          style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}
        >
          No hay eventos aún.
        </Text>
      )}
    </View>
  );

  /** Renders the list of communities. */
  const renderCommunities = () => (
    <View style={styles.listContainer}>
      {communities.length > 0 ? (
        communities.map((comm) => (
          <TouchableOpacity
            key={comm.id}
            onPress={() =>
              navigation.navigate("CommunityDetail", { event: comm })
            }
          >
            <Surface
              style={[
                styles.cardItem,
                { backgroundColor: theme.colors.surface },
              ]}
              elevation={1}
            >
              <Avatar.Image
                size={45}
                source={{
                  uri: comm.image || "https://via.placeholder.com/150",
                }}
              />
              <View style={styles.cardContent}>
                <Text
                  variant="titleMedium"
                  style={{ fontWeight: "bold", color: theme.colors.onSurface }}
                >
                  {comm.title || comm.name}
                </Text>
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant }}
                >
                  {comm.memberCount ||
                    (Array.isArray(comm.members)
                      ? comm.members.length
                      : comm.members) ||
                    0}{" "}
                  miembros
                </Text>

                {isOwnProfile && (
                  <View style={{ flexDirection: "row", marginTop: 6, gap: 6 }}>
                    {comm.isOwner && (
                      <Chip
                        size="small"
                        style={{ backgroundColor: "#E3F2FD" }}
                        textStyle={{ fontSize: 10, color: "#1976D2" }}
                      >
                        Creador
                      </Chip>
                    )}
                    {comm.isJoined && !comm.isOwner && (
                      <Chip
                        size="small"
                        style={{ backgroundColor: "#F3E5F5" }}
                        textStyle={{ fontSize: 10, color: "#7B1FA2" }}
                      >
                        Miembro
                      </Chip>
                    )}
                  </View>
                )}
              </View>
              <Button
                mode="outlined"
                compact
                style={{
                  borderColor: theme.colors.outline,
                  transform: [{ scale: 0.9 }],
                }}
              >
                Ver
              </Button>
            </Surface>
          </TouchableOpacity>
        ))
      ) : (
        <Text
          style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}
        >
          No pertenece a ninguna comunidad.
        </Text>
      )}
    </View>
  );

  /** Renders the list of posts. */
  const renderPosts = () => (
    <View style={styles.listContainer}>
      {posts.length > 0 ? (
        posts.map((post) => (
          <TouchableOpacity
            key={post.id}
            onPress={() =>
              navigation.navigate("PostDetail", {
                post: post,
                postId: post.id,
              })
            }
          >
            <Surface
              style={[
                styles.postCard,
                { backgroundColor: theme.colors.surface },
              ]}
              elevation={1}
            >
              {post.image &&
                post.image !== "https://via.placeholder.com/500x300" && (
                  <Image
                    source={{ uri: post.image }}
                    style={styles.postImage}
                  />
                )}

              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  marginTop: post.image ? 12 : 0,
                }}
              >
                <Avatar.Image
                  size={40}
                  source={{
                    uri:
                      post.avatar ||
                      post.author?.avatar ||
                      user?.profileImage ||
                      user?.avatar ||
                      "https://via.placeholder.com/150",
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    variant="titleSmall"
                    style={{
                      fontWeight: "bold",
                      color: theme.colors.onSurface,
                    }}
                    numberOfLines={2}
                  >
                    {post.title}
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{ color: "gray", marginTop: 4 }}
                  >
                    {post.timeAgo || "Hace un rato"}
                    {post.formattedDate ? ` • ${post.formattedDate}` : ""}
                    {post.communityName ? ` • ${post.communityName}` : ""}
                  </Text>
                  {post.description ? (
                    <Text
                      variant="bodySmall"
                      style={{
                        marginTop: 4,
                        color: theme.colors.onSurfaceVariant,
                      }}
                      numberOfLines={2}
                    >
                      {post.description}
                    </Text>
                  ) : null}

                  {isOwnProfile && post.isOwner && (
                    <View style={{ marginTop: 6 }}>
                      <Chip
                        size="small"
                        style={{ backgroundColor: "#E3F2FD" }}
                        textStyle={{ fontSize: 10, color: "#1976D2" }}
                      >
                        Tu post
                      </Chip>
                    </View>
                  )}
                </View>
              </View>
            </Surface>
          </TouchableOpacity>
        ))
      ) : (
        <Text
          style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}
        >
          {isOwnProfile
            ? "Aún no has publicado nada."
            : "Este usuario no ha publicado nada."}
        </Text>
      )}
    </View>
  );

  /** Renders the list of liked posts. */
  const renderLikedPosts = () => (
    <View style={styles.listContainer}>
      {likedPosts.length > 0 ? (
        likedPosts.map((post) => (
          <TouchableOpacity
            key={post.id}
            onPress={() =>
              navigation.navigate("PostDetail", {
                post: post,
                postId: post.id,
              })
            }
          >
            <Surface
              style={[
                styles.postCard,
                { backgroundColor: theme.colors.surface },
              ]}
              elevation={1}
            >
              {post.image &&
                post.image !== "https://via.placeholder.com/500x300" && (
                  <Image
                    source={{ uri: post.image }}
                    style={styles.postImage}
                  />
                )}

              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  marginTop: post.image ? 12 : 0,
                }}
              >
                <Avatar.Image
                  size={40}
                  source={{
                    uri:
                      post.avatar ||
                      post.author?.avatar ||
                      "https://via.placeholder.com/150",
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    variant="titleSmall"
                    style={{
                      fontWeight: "bold",
                      color: theme.colors.onSurface,
                    }}
                    numberOfLines={2}
                  >
                    {post.title}
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{ color: "gray", marginTop: 4 }}
                  >
                    {post.organizer || "Anonymous"}
                    {post.timeAgo ? ` • ${post.timeAgo}` : ""}
                    {post.communityName ? ` • ${post.communityName}` : ""}
                  </Text>
                  {post.description ? (
                    <Text
                      variant="bodySmall"
                      style={{
                        marginTop: 4,
                        color: theme.colors.onSurfaceVariant,
                      }}
                      numberOfLines={2}
                    >
                      {post.description}
                    </Text>
                  ) : null}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 6,
                    }}
                  >
                    <MaterialCommunityIcons
                      name="heart"
                      size={14}
                      color={theme.colors.error}
                    />
                    <Text
                      style={{ fontSize: 12, color: "gray", marginLeft: 4 }}
                    >
                      {post.likes || 0}
                    </Text>
                  </View>
                </View>
              </View>
            </Surface>
          </TouchableOpacity>
        ))
      ) : (
        <Text
          style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}
        >
          No hay posts con "me gusta" aún.
        </Text>
      )}
    </View>
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <ImageBackground
        source={{
          uri:
            user?.bannerUrl ||
            user?.banner ||
            "https://via.placeholder.com/500x150",
        }}
        style={styles.banner}
      >
        <View style={styles.bannerOverlay}>
          {!isOwnProfile ? (
            <TouchableOpacity
              style={[
                styles.topBackButton,
                { top: Math.max(insets.top, 20) + 10 },
              ]}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={26}
                color="white"
                style={{ opacity: 0.9 }}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.topSettingsButton,
                { top: Math.max(insets.top, 20) + 10 },
              ]}
              onPress={() => navigation.navigate("Settings")}
            >
              <MaterialCommunityIcons
                name="cog"
                size={26}
                color="white"
                style={{ opacity: 0.9 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </ImageBackground>

      <View style={styles.headerContent}>
        <View style={styles.avatarWrapper}>
          {user?.profileImage || user?.avatar ? (
            <Avatar.Image
              size={100}
              source={{ uri: user.profileImage || user.avatar }}
              style={[styles.avatar, { borderColor: theme.colors.background }]}
            />
          ) : (
            <Avatar.Text
              size={100}
              label={
                user?.username ? user.username.charAt(0).toUpperCase() : "U"
              }
              style={[
                styles.avatar,
                {
                  borderColor: theme.colors.background,
                  backgroundColor: theme.colors.primary,
                },
              ]}
            />
          )}
        </View>

        <View style={{ marginTop: 12 }}>
          <Text variant="headlineMedium" style={{ fontWeight: "bold" }}>
            {user?.username || "Usuario"}
          </Text>
          {user?.normalisedUsername ? (
            <Text style={{ color: "gray" }}>@{user.normalisedUsername}</Text>
          ) : user?.username ? (
            <Text style={{ color: "gray" }}>
              @{user.username.charAt(0).toUpperCase()}
            </Text>
          ) : null}
        </View>

        <Text style={styles.bio}>
          {user?.description || user?.bio || "Sin biografía."}
        </Text>

        {user?.tags && (
          <View style={styles.tagsRow}>
            {user.tags.map((tag, index) => (
              <Chip
                key={index}
                style={styles.tag}
                textStyle={{ fontSize: 11, height: 14 }}
                compact
              >
                {tag}
              </Chip>
            ))}
          </View>
        )}

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            onPress={() =>
              navigation.navigate("FollowListScreen", {
                userId: user?.id,
                initialTab: "following",
                isOwnProfile,
                username: user?.username,
              })
            }
          >
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              {user?.followingCount ?? user?.following ?? 0}{" "}
              <Text
                style={{ fontWeight: "normal", color: "gray", fontSize: 14 }}
              >
                {t("follow.following", { defaultValue: "Following" })}
              </Text>
            </Text>
          </TouchableOpacity>
          <View style={{ width: 20 }} />
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            onPress={() =>
              navigation.navigate("FollowListScreen", {
                userId: user?.id,
                initialTab: "followers",
                isOwnProfile,
                username: user?.username,
              })
            }
          >
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              {followerCount}{" "}
              <Text
                style={{ fontWeight: "normal", color: "gray", fontSize: 14 }}
              >
                {t("follow.followers", { defaultValue: "Followers" })}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        {isOwnProfile ? (
          <Button
            mode="contained"
            style={styles.actionButton}
            buttonColor={theme.colors.primary}
            onPress={onEditPress}
          >
            {t("profile.edit_title", { defaultValue: "Edit Profile" })}
          </Button>
        ) : (
          <Button
            mode={isFollowing ? "outlined" : "contained"}
            style={styles.actionButton}
            buttonColor={isFollowing ? undefined : theme.colors.primary}
            textColor={isFollowing ? theme.colors.primary : undefined}
            icon={isFollowing ? "account-check" : "account-plus"}
            loading={followLoading}
            disabled={followLoading}
            onPress={handleFollowToggle}
          >
            {isFollowing
              ? t("follow.unfollow", { defaultValue: "Unfollow" })
              : t("follow.follow", { defaultValue: "Follow" })}
          </Button>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabItem,
            tab === "events" ? { borderBottomColor: theme.colors.primary } : {},
          ]}
          onPress={() => setTab("events")}
        >
          <Text
            style={[
              styles.tabText,
              tab === "events"
                ? { color: theme.colors.primary, fontWeight: "bold" }
                : {},
            ]}
          >
            Eventos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabItem,
            tab === "communities"
              ? { borderBottomColor: theme.colors.primary }
              : {},
          ]}
          onPress={() => setTab("communities")}
        >
          <Text
            style={[
              styles.tabText,
              tab === "communities"
                ? { color: theme.colors.primary, fontWeight: "bold" }
                : {},
            ]}
          >
            Comunidades
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabItem,
            tab === "posts" ? { borderBottomColor: theme.colors.primary } : {},
          ]}
          onPress={() => setTab("posts")}
        >
          <Text
            style={[
              styles.tabText,
              tab === "posts"
                ? { color: theme.colors.primary, fontWeight: "bold" }
                : {},
            ]}
          >
            Posts
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          minHeight: 400,
          backgroundColor: theme.colors.background,
          paddingBottom: 40,
        }}
      >
        {tab === "events"
          ? renderEvents()
          : tab === "communities"
            ? renderCommunities()
            : renderPosts()}

        {isOwnProfile && (
          <>
            <Button
              onPress={onLogoutPress}
              mode="text"
              textColor={theme.colors.error}
              style={{ marginTop: 20 }}
            >
              {t("profile.logout_button", { defaultValue: "Cerrar Sesión" })}
            </Button>
            <Button
              onPress={() => {
                Alert.alert(
                  t("profile.delete_account_title", {
                    defaultValue: "Eliminar Cuenta",
                  }),
                  t("profile.delete_account_confirm", {
                    defaultValue:
                      "¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer. Tus datos serán anonimizados.",
                  }),
                  [
                    {
                      text: t("common.cancel", { defaultValue: "Cancelar" }),
                      style: "cancel",
                    },
                    {
                      text: t("common.delete", { defaultValue: "Eliminar" }),
                      style: "destructive",
                      onPress: async () => {
                        try {
                          await deleteAccount();
                          Alert.alert(
                            t("profile.delete_account_title", {
                              defaultValue: "Cuenta Eliminada",
                            }),
                            t("profile.delete_account_success", {
                              defaultValue:
                                "Tu cuenta ha sido eliminada exitosamente.",
                            }),
                          );
                        } catch (e) {
                          Alert.alert(
                            t("common.error", { defaultValue: "Error" }),
                            t("profile.delete_account_error", {
                              defaultValue:
                                "No se pudo eliminar la cuenta. Inténtalo de nuevo.",
                            }),
                          );
                        }
                      },
                    },
                  ],
                );
              }}
              mode="text"
              textColor="#888"
              style={{ marginTop: 5 }}
            >
              {t("profile.delete_account_button", {
                defaultValue: "Eliminar Cuenta",
              })}
            </Button>
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  banner: { width: "100%", height: 160 },
  bannerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingRight: 15,
  },
  topSettingsButton: { padding: 8 },
  topBackButton: {
    padding: 8,
    position: "absolute",
    left: 15,
  },
  headerContent: { paddingHorizontal: 20, marginTop: -50 },
  avatarWrapper: { alignItems: "flex-start" },
  avatar: { borderWidth: 4 },
  bio: { marginTop: 12, lineHeight: 20, color: "#333", fontSize: 14 },
  tagsRow: { flexDirection: "row", marginTop: 10, gap: 8, flexWrap: "wrap" },
  tag: { backgroundColor: "#F0F0F0", height: 26, alignItems: "center" },
  statsRow: { flexDirection: "row", marginTop: 15, alignItems: "center" },
  actionButton: {
    marginTop: 20,
    marginBottom: 10,
    borderRadius: 8,
    width: "100%",
  },
  tabContainer: {
    flexDirection: "row",
    marginTop: 10,
    borderBottomWidth: 1,
    borderTopWidth: 0.3,
    borderBottomColor: "#EEEEEE",
    borderTopColor: "#EEEEEE",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: { fontSize: 14, color: "gray" },
  listContainer: { padding: 16, gap: 10 },
  cardItem: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginBottom: 2,
  },
  cardImage: {
    width: 55,
    height: 55,
    borderRadius: 8,
  },
  cardContent: { flex: 1, marginLeft: 12 },
  rowInfo: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  infoText: { fontSize: 12, color: "gray", marginLeft: 4 },
  postCard: {
    flexDirection: "column",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: 20,
    fontStyle: "italic",
  },
});

export default UserProfileView;
