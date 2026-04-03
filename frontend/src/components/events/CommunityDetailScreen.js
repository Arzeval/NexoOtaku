/**
 * @fileoverview Community detail screen with posts feed and membership controls.
 * @module CommunityDetailScreen
 */
import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
  FlatList,
  RefreshControl,
} from "react-native";
import {
  useTheme,
  IconButton,
  Divider,
  Avatar,
  Button,
  Chip,
  Text,
  ActivityIndicator,
} from "react-native-paper";
import {
  joinCommunity,
  leaveCommunity,
  getCommunityPosts,
  deleteCommunity,
} from "../../services/contentService";
import { AuthContext } from "../../context/AuthContext";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Renders the detail screen for a specific community, showing its rules, posts, and action buttons.
 * @param {Object} props - Component properties.
 * @param {Object} props.route - Navigation route prop containing params.
 * @param {Object} props.route.params.event - The selected community object passed via navigation.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {JSX.Element|null} The community detail view or null if no community was provided.
 */
export default function CommunityDetailScreen({ route, navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { event } = route.params || {};
  const { userData } = useContext(AuthContext);

  const communityId = event?.id;
  const userId = userData?.id ? String(userData.id) : null;

  const isOwner =
    userId &&
    (String(event?.creatorId) === userId ||
      String(event?.created_by) === userId ||
      String(event?.author?.id) === userId ||
      (event?.creator?.id && String(event.creator.id) === userId));

  const isMember =
    isOwner ||
    event?.isJoined ||
    event?.isMember ||
    (userId &&
      Array.isArray(event?.members) &&
      event.members.some?.((m) => String(m.id) === userId)) ||
    false;

  const [communityPosts, setCommunityPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);

  const [joining, setJoining] = useState(false);
  const [memberStatus, setMemberStatus] = useState(isMember);

  const [refreshing, setRefreshing] = useState(false);

  /**
   * Fetches posts for the current community.
   * @param {number} [page=0] - The page number to fetch.
   * @param {boolean} [append=false] - Whether to append to existing posts or replace them.
   */
  const loadPosts = async (page = 0, append = false) => {
    if (!communityId) return;

    if (!append) setLoadingPosts(true);
    else setLoadingMorePosts(true);

    try {
      const result = await getCommunityPosts(communityId, page);

      if (append) {
        setCommunityPosts((prev) => [...prev, ...result.posts]);
      } else {
        setCommunityPosts(result.posts);
      }

      setHasMorePosts(result.pagination.hasNext);
      setCurrentPage(result.pagination.currentPage);
    } catch (error) {
      console.error("Error loading posts de comunidad:", error);
    } finally {
      setLoadingPosts(false);
      setLoadingMorePosts(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      if (!communityId) return;
      loadPosts(0, false);
      const retryTimer = setTimeout(() => {
        loadPosts(0, false);
      }, 1000);
      return () => clearTimeout(retryTimer);
    }, [communityId]),
  );

  /**
   * Loads the next page of posts if available.
   */
  const loadMorePosts = () => {
    if (hasMorePosts && !loadingMorePosts) {
      loadPosts(currentPage + 1, true);
    }
  };

  /**
   * Action to refresh the posts list via swipe down.
   */
  const onRefresh = async () => {
    setRefreshing(true);
    await loadPosts(0, false);
    setRefreshing(false);
  };

  /**
   * Handles user intent to join the community.
   */
  const handleJoin = async () => {
    if (!userData) {
      Alert.alert(
        "Inicio de sesión requerido",
        "Debes iniciar sesión para unirte a esta comunidad.",
      );
      return;
    }

    setJoining(true);
    try {
      await joinCommunity(communityId);
      setMemberStatus(true);
      Alert.alert(
        "¡Bienvenido!",
        `Te has unido a ${event.name || event.title}`,
      );
    } catch (error) {
      if (error.response?.status === 400) {
        setMemberStatus(true);
      } else {
        const msg =
          error.response?.data?.error || "Error al unirse a la comunidad";
        Alert.alert("Aviso", msg);
      }
    } finally {
      setJoining(false);
    }
  };

  /**
   * Handles user intent to leave the community.
   */
  const handleLeave = async () => {
    Alert.alert(
      "Dejar comunidad",
      `¿Estás seguro de que quieres dejar ${event.name || event.title}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Exit",
          style: "destructive",
          onPress: async () => {
            setJoining(true);
            try {
              await leaveCommunity(communityId);
              setMemberStatus(false);
              Alert.alert(
                "Has salido",
                `Ya no eres miembro de ${event.name || event.title}`,
              );
            } catch (error) {
              const msg =
                error.response?.data?.error || "Error al salir de la comunidad";
              Alert.alert("Error", msg);
            } finally {
              setJoining(false);
            }
          },
        },
      ],
    );
  };

  /**
   * Navigates to the CreatePostScreen for this community.
   */
  const handleCreatePost = () => {
    navigation.navigate("CreatePostScreen", {
      communityId: communityId,
      communityName: event.name || event.title,
    });
  };

  /**
   * Handles user intent to permanently delete the community (owner only).
   */
  const handleDeleteCommunity = () => {
    Alert.alert(
      "Delete Community",
      `Are you sure you want to permanently delete "${event.name || event.title}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCommunity(communityId);
              Alert.alert(
                "Deleted",
                "The community has been deleted successfully.",
                [
                  {
                    text: "OK",
                    onPress: () => navigation.goBack(),
                  },
                ],
              );
            } catch (error) {
              const msg =
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Could not delete the community. Please try again.";
              Alert.alert("Error", msg);
            }
          },
        },
      ],
    );
  };

  if (!event) return null;

  /**
   * Renders the header section of the community details including the cover, info, and rulebook.
   * @returns {JSX.Element} The community header.
   */
  const renderHeader = () => (
    <>
      <View style={styles.headerImageContainer}>
        <Image
          source={{ uri: event.coverImageUrl || event.image }}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <IconButton
          icon="arrow-left"
          iconColor="white"
          containerColor="rgba(0,0,0,0.3)"
          style={[styles.backButton, { top: Math.max(insets.top, 20) + 10 }]}
          onPress={() => navigation.goBack()}
        />
        {isOwner && (
          <IconButton
            icon="pencil"
            iconColor="white"
            containerColor="rgba(0,0,0,0.3)"
            style={[styles.editButton, { top: Math.max(insets.top, 20) + 10 }]}
            onPress={() =>
              navigation.navigate("CreateCommunityScreen", {
                community: event,
                isEditing: true,
              })
            }
          />
        )}
      </View>

      <View
        style={[
          styles.contentContainer,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>
          {event.name || event.title}
        </Text>

        <Chip
          icon="tag-outline"
          style={{ alignSelf: "flex-start", marginBottom: 16 }}
        >
          {event.categoryTheme || event.theme || "General"}
        </Chip>

        {memberStatus && (
          <Chip
            icon="check-circle"
            style={{
              alignSelf: "flex-start",
              marginBottom: 16,
              backgroundColor: theme.colors.primaryContainer,
            }}
            textStyle={{ color: theme.colors.onPrimaryContainer }}
          >
            Eres miembro
          </Chip>
        )}

        <Text style={{ color: theme.colors.onSurfaceVariant, lineHeight: 22 }}>
          {event.description}
        </Text>

        {event.rules ? (
          <View style={{ marginTop: 16 }}>
            <Text
              variant="titleMedium"
              style={{
                fontWeight: "bold",
                marginBottom: 8,
                color: theme.colors.onSurface,
              }}
            >
              Reglas de la comunidad
            </Text>
            <View
              style={{
                backgroundColor: theme.colors.surfaceVariant,
                padding: 12,
                borderRadius: 8,
              }}
            >
              {event.rules.split("\n").map((rule, idx) => (
                <Text
                  key={idx}
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginBottom: 4,
                  }}
                >
                  {rule}
                </Text>
              ))}
            </View>
          </View>
        ) : null}

        {!memberStatus ? (
          <Button
            mode="contained"
            icon="account-plus"
            loading={joining}
            disabled={joining}
            style={{ marginTop: 24 }}
            onPress={handleJoin}
          >
            Unirse a la Comunidad
          </Button>
        ) : (
          <View style={{ gap: 12, marginTop: 24 }}>
            <Button
              mode="contained"
              icon="pencil-plus"
              style={{ marginBottom: 8 }}
              onPress={handleCreatePost}
            >
              Crear Publicación
            </Button>
            <Button
              mode="outlined"
              icon="exit-to-app"
              loading={joining}
              disabled={joining}
              onPress={handleLeave}
              textColor={theme.colors.error}
              style={{ borderColor: theme.colors.error }}
            >
              Dejar Comunidad
            </Button>
            {isOwner && (
              <>
                <Button
                  mode="outlined"
                  icon="pencil"
                  onPress={() =>
                    navigation.navigate("CreateCommunityScreen", {
                      community: event,
                      isEditing: true,
                    })
                  }
                >
                  Editar Comunidad
                </Button>
                <Button
                  mode="outlined"
                  icon="delete-outline"
                  textColor={theme.colors.error}
                  style={{ borderColor: theme.colors.error }}
                  onPress={handleDeleteCommunity}
                >
                  Eliminar Comunidad
                </Button>
              </>
            )}
          </View>
        )}

        <Divider style={{ marginVertical: 24 }} />

        <Text
          variant="titleMedium"
          style={{ fontWeight: "bold", marginBottom: 16 }}
        >
          Publicaciones recientes
        </Text>
      </View>
    </>
  );

  /**
   * Renders a single post inside the community feed.
   * @param {Object} props
   * @param {Object} props.item - The post object instance.
   * @returns {JSX.Element} The rendered post list item.
   */
  const renderPostItem = ({ item }) => (
    <View
      style={{ paddingHorizontal: 20, backgroundColor: theme.colors.surface }}
    >
      <TouchableOpacity
        style={[styles.postCard, { backgroundColor: theme.colors.surface }]}
        onPress={() =>
          navigation.navigate("PostDetail", {
            post: item,
            postId: item.id,
          })
        }
      >
        {item.image && item.image !== "https://via.placeholder.com/500x300" && (
          <Image source={{ uri: item.image }} style={styles.postImage} />
        )}

        <View
          style={{
            flexDirection: "row",
            gap: 12,
            marginTop: item.image ? 12 : 0,
          }}
        >
          <Avatar.Image
            size={40}
            source={{
              uri:
                item.avatar ||
                item.author?.avatar ||
                item.user?.profileImage ||
                "https://via.placeholder.com/150",
            }}
          />
          <View style={{ flex: 1 }}>
            <Text
              variant="titleSmall"
              style={{ fontWeight: "bold", color: theme.colors.onSurface }}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            <Text variant="bodySmall" style={{ color: "gray", marginTop: 4 }}>
              {item.author?.username
                ? `@${item.author.username}`
                : item.organizer || "Anónimo"}{" "}
              • {item.timeAgo || "Hace un rato"}
            </Text>
            {item.description ? (
              <Text
                variant="bodySmall"
                style={{ marginTop: 4, color: theme.colors.onSurfaceVariant }}
                numberOfLines={2}
              >
                {item.description}
              </Text>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  /**
   * Renders an empty state view dynamically based on loading state.
   * @returns {JSX.Element} Empty container.
   */
  const renderEmptyComponent = () => {
    if (loadingPosts && !refreshing) {
      return (
        <View
          style={{
            alignItems: "center",
            padding: 20,
            backgroundColor: theme.colors.surface,
          }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ color: "gray", marginTop: 10 }}>
            Cargando publicaciones...
          </Text>
        </View>
      );
    }
    return (
      <View
        style={{
          alignItems: "center",
          padding: 20,
          paddingBottom: 60,
          backgroundColor: theme.colors.surface,
        }}
      >
        <Text style={{ color: "gray", fontStyle: "italic", marginBottom: 12 }}>
          No hay publicaciones en esta comunidad aún.
        </Text>
        {memberStatus && (
          <Text style={{ color: "gray", fontSize: 12, marginBottom: 12 }}>
            Sé el primero en publicar algo 🎉
          </Text>
        )}
      </View>
    );
  };

  /**
   * Renders a bottom spinner padding for pagination loading.
   * @returns {JSX.Element} The footer block.
   */
  const renderFooter = () => {
    if (!loadingMorePosts)
      return (
        <View style={{ height: 60, backgroundColor: theme.colors.surface }} />
      );
    return (
      <View
        style={{
          paddingVertical: 20,
          alignItems: "center",
          backgroundColor: theme.colors.surface,
        }}
      >
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={communityPosts}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : index.toString()
        }
        renderItem={renderPostItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={renderFooter}
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerImageContainer: {
    height: 200,
    width: "100%",
    position: "relative",
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },
  backButton: {
    position: "absolute",
    left: 10,
  },
  contentContainer: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  organizerContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  metricsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  metricItem: {
    alignItems: "center",
  },
  postCard: {
    flexDirection: "column",
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  editButton: {
    position: "absolute",
    right: 10,
  },
});
