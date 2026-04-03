/**
 * @fileoverview Post detail view displaying full post content, community links,
 * like functionality, and a paginated comments section.
 * @module PostDetailScreen
 */
import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from "react-native";
import { useTheme, IconButton, Divider, Avatar } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AuthContext } from "../../../context/AuthContext";
import { getPostDetail } from "../../../services/userService";
import {
  mapPostToFrontend,
  togglePostLike,
  getPostComments,
  createComment,
  deletePost,
} from "../../../services/contentService";

/**
 * Screen component that displays the details of a specific post, including its author,
 * content, associated community, and a thread of user comments.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route object containing params.
 * @param {Object} [props.route.params.post] - Optional pre-loaded post data.
 * @param {string} [props.route.params.postId] - The ID of the post to fetch if full data is not provided.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {React.ReactElement} The rendered post detail screen.
 */
export default function PostDetailScreen({ route, navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { post, postId } = route.params;
  const { userData } = useContext(AuthContext);
  const { t } = useTranslation();

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} */
  const [loading, setLoading] = useState(!post);

  /** @type {[Object|null, React.Dispatch<React.SetStateAction<Object|null>>]} */
  const [postData, setPostData] = useState(post || null);

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} */
  const [isLiked, setIsLiked] = useState(post?.isLiked || false);

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} */
  const [liking, setLiking] = useState(false);

  /** @type {[Array, React.Dispatch<React.SetStateAction<Array>>]} */
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [loadingMoreComments, setLoadingMoreComments] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreComments, setHasMoreComments] = useState(false);
  const [totalComments, setTotalComments] = useState(0);

  /** @type {[string, React.Dispatch<React.SetStateAction<string>>]} */
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const isOwner =
    postData?.isOwner ||
    (userData?.id &&
      postData &&
      (postData.userId === userData.id ||
        postData.organizerId === userData.id));

  const resolvedPostId = postData?.id || postId;

  /**
   * Toggles the current user's 'like' status for the displayed post.
   */
  const handleLikeToggle = async () => {
    if (!postData?.id || liking) return;

    try {
      setLiking(true);
      const response = await togglePostLike(postData.id);
      setIsLiked(response.liked);
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setLiking(false);
    }
  };

  /**
   * Fetches comments for the current post with pagination support.
   *
   * @param {number} [page=0] - The page number to fetch.
   * @param {boolean} [append=false] - Whether to append the fetched comments to the existing list.
   */
  const fetchComments = useCallback(
    async (page = 0, append = false) => {
      if (!resolvedPostId) return;

      if (!append) setLoadingComments(true);
      else setLoadingMoreComments(true);

      try {
        const data = await getPostComments(resolvedPostId, page);
        const newComments = data?.content || (Array.isArray(data) ? data : []);

        if (append) {
          setComments((prev) => [...prev, ...newComments]);
        } else {
          setComments(newComments);
        }

        if (data?.hasNext !== undefined) {
          setHasMoreComments(data.hasNext);
          setCurrentPage(data.currentPage);
          setTotalComments(data.totalElements || 0);
        } else {
          setHasMoreComments(false);
          setTotalComments(newComments.length);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
      } finally {
        if (!append) setLoadingComments(false);
        else setLoadingMoreComments(false);
      }
    },
    [resolvedPostId],
  );

  /**
   * Triggers the fetch of the next page of comments if available.
   */
  const loadMoreComments = () => {
    if (hasMoreComments && !loadingMoreComments && !loadingComments) {
      fetchComments(currentPage + 1, true);
    }
  };

  /**
   * Submits a new comment authored by the current user and prepends it to the list.
   */
  const handleSubmitComment = async () => {
    if (!commentText.trim() || submittingComment || !resolvedPostId) return;
    if (!userData) return;

    setSubmittingComment(true);
    try {
      const newComment = await createComment(
        resolvedPostId,
        commentText.trim(),
      );
      setComments((prev) => [newComment, ...prev]);
      setCommentText("");
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  /**
   * Formats a date string into a readable 'time ago' format.
   *
   * @param {string} dateString - The ISO date string of the comment.
   * @returns {string} Formatted relative time (e.g., 'Just now', '5m', '2h', '1d', or a localized date).
   */
  const commentTimeAgo = (dateString) => {
    if (!dateString) return "";
    try {
      const now = new Date();
      const past = new Date(dateString);
      const diffMs = now - past;
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffMins < 1)
        return t("comments.just_now", { defaultValue: "Just now" });
      if (diffMins < 60) return `${diffMins}m`;
      if (diffHours < 24) return `${diffHours}h`;

      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 7) return `${diffDays}d`;

      return past.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "short",
      });
    } catch (e) {
      return "";
    }
  };

  useEffect(() => {
    if (!post && postId) {
      setLoading(true);

      getPostDetail(postId)
        .then((rawPostData) => {
          const mappedPost = mapPostToFrontend(rawPostData);
          setPostData(mappedPost);
          setIsLiked(mappedPost.isLiked || false);
        })
        .catch((error) => {
          console.error(`Error fetching details for post ${postId}:`, error);
          setPostData({
            id: postId,
            title: t("posts.error_loading"),
            description: t("posts.error_loading_msg"),
            image: null,
          });
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
      setIsLiked(post?.isLiked || false);
    }
  }, [post, postId, t]);

  useEffect(() => {
    if (resolvedPostId) {
      fetchComments(0, false);
    }
  }, [resolvedPostId, fetchComments]);

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 10, color: theme.colors.onSurfaceVariant }}>
          {t("posts.loading_post")}
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: Math.max(insets.top, 20) + 10,
      }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <View style={styles.header}>
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />

        {postData.community && (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("CommunityDetail", {
                event: {
                  id: postData.communityId || postData.community?.id,
                  title: postData.community?.name || postData.communityName,
                  image:
                    postData.community?.coverImageUrl ||
                    "https://picsum.photos/500/300",
                  theme: "General",
                  organizer: "Admin",
                  description:
                    "Comunidad de " +
                    (postData.community?.name || postData.communityName),
                  members: 100,
                  creationDate: "01 Ene 2024",
                },
              })
            }
          >
            <Text
              style={{
                color: theme.colors.primary,
                fontWeight: "bold",
                marginBottom: 4,
              }}
            >
              {postData.community?.name || postData.communityName}
            </Text>
          </TouchableOpacity>
        )}

        {isOwner ? (
          <View style={{ flexDirection: "row" }}>
            <IconButton
              icon="pencil"
              onPress={() =>
                navigation.navigate("CreatePostScreen", {
                  post: postData,
                  isEditing: true,
                })
              }
            />
            <IconButton
              icon="trash-can-outline"
              iconColor={theme.colors.error}
              onPress={() => {
                Alert.alert(
                  t("posts.delete_confirm_title", { defaultValue: "Eliminar" }),
                  t("posts.delete_confirm_msg", {
                    defaultValue:
                      "¿Seguro que quieres eliminar este post permanentemente?",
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
                          await deletePost(postData.id);
                          Alert.alert("Éxito", "Post eliminado correctamente");
                          navigation.goBack();
                        } catch (error) {
                          Alert.alert("Error", "No se pudo eliminar el post");
                        }
                      },
                    },
                  ],
                );
              }}
            />
          </View>
        ) : (
          <View style={{ width: 48 }} />
        )}
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.postTitle, { color: theme.colors.onBackground }]}>
          {postData.title}
        </Text>

        <View style={styles.authorRow}>
          <TouchableOpacity
            style={{ flexDirection: "row", flex: 1, alignItems: "center" }}
            onPress={() => {
              if (
                postData.organizerId &&
                userData?.id !== postData.organizerId
              ) {
                navigation.navigate("UserProfileDetail", {
                  userId: postData.organizerId,
                });
              }
            }}
          >
            <Avatar.Image size={40} source={{ uri: postData.avatar }} />
            <View style={{ marginLeft: 12 }}>
              <Text
                style={[
                  styles.authorName,
                  { color: theme.colors.onBackground },
                ]}
              >
                {postData.organizer}
              </Text>
              <Text style={{ fontSize: 12, color: "#888" }}>
                {postData.timeAgo}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <Divider style={{ marginVertical: 16 }} />

        <Text style={[styles.bodyText, { color: theme.colors.onBackground }]}>
          {postData.description}
        </Text>

        {postData.image && postData.image.trim() && (
          <View
            style={[
              styles.imageContainer,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <Image
              source={{ uri: postData.image }}
              style={styles.postImage}
              resizeMode="cover"
            />
          </View>
        )}

        <Divider style={{ marginVertical: 16 }} />
        <Text
          style={[styles.sectionTitle, { color: theme.colors.onBackground }]}
        >
          {t("comments.title", { defaultValue: "Comments" })}
          {totalComments > 0
            ? ` (${totalComments})`
            : comments.length > 0
              ? ` (${comments.length})`
              : ""}
        </Text>

        {loadingComments ? (
          <View style={{ alignItems: "center", padding: 20 }}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        ) : comments.length > 0 ? (
          comments.map((comment, index) => (
            <View
              key={comment.id || index}
              style={[
                styles.commentItem,
                { borderBottomColor: theme.colors.outlineVariant },
              ]}
            >
              <TouchableOpacity
                onPress={() =>
                  comment.authorId &&
                  navigation.push("UserProfileDetail", {
                    userId: comment.authorId,
                  })
                }
              >
                <Avatar.Image
                  size={32}
                  source={{
                    uri:
                      comment.authorAvatar ||
                      comment.author?.avatar ||
                      "https://via.placeholder.com/150",
                  }}
                />
              </TouchableOpacity>
              <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                  <TouchableOpacity
                    onPress={() =>
                      comment.authorId &&
                      navigation.push("UserProfileDetail", {
                        userId: comment.authorId,
                      })
                    }
                  >
                    <Text
                      style={[
                        styles.commentAuthor,
                        { color: theme.colors.onBackground },
                      ]}
                    >
                      {comment.authorName ||
                        comment.author?.username ||
                        "Anonymous"}
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.commentTime}>
                    {commentTimeAgo(comment.createdAt)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.commentText,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  {comment.content}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text
            style={{
              color: theme.colors.onSurfaceVariant,
              fontStyle: "italic",
              textAlign: "center",
              marginVertical: 16,
            }}
          >
            {t("comments.no_comments", {
              defaultValue: "No comments yet. Be the first!",
            })}
          </Text>
        )}

        {hasMoreComments && (
          <TouchableOpacity
            style={{ padding: 16, alignItems: "center" }}
            onPress={loadMoreComments}
            disabled={loadingMoreComments}
          >
            {loadingMoreComments ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <Text style={{ color: theme.colors.primary, fontWeight: "bold" }}>
                Cargar más comentarios
              </Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { borderTopColor: theme.colors.outlineVariant },
        ]}
      >
        {userData ? (
          <TextInput
            style={[
              styles.commentInput,
              {
                borderColor: theme.colors.outlineVariant,
                color: theme.colors.onBackground,
              },
            ]}
            placeholder={t("posts.comment_placeholder")}
            placeholderTextColor="#888"
            value={commentText}
            onChangeText={setCommentText}
            editable={!submittingComment}
            returnKeyType="send"
            onSubmitEditing={handleSubmitComment}
          />
        ) : (
          <TouchableOpacity
            style={[
              styles.commentInput,
              { borderColor: theme.colors.outlineVariant },
            ]}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={{ color: "#888" }}>
              {t("comments.login_to_comment", {
                defaultValue: "Log in to comment...",
              })}
            </Text>
          </TouchableOpacity>
        )}
        {userData && commentText.trim().length > 0 && (
          <IconButton
            icon="send"
            iconColor={theme.colors.primary}
            onPress={handleSubmitComment}
            disabled={submittingComment}
          />
        )}
        <IconButton
          icon={isLiked ? "heart" : "heart-outline"}
          iconColor={isLiked ? theme.colors.error : undefined}
          onPress={handleLikeToggle}
          disabled={liking}
        />
        <IconButton icon="share-variant-outline" />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingHorizontal: 4,
    height: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Montserrat_700Bold",
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  postTitle: {
    fontSize: 26,
    fontWeight: "bold",
    fontFamily: "Montserrat_700Bold",
    marginTop: 10,
    marginBottom: 16,
    lineHeight: 32,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  authorName: {
    fontSize: 16,
    fontFamily: "Montserrat_700Bold",
    fontWeight: "600",
  },
  bodyText: {
    fontSize: 16,
    fontFamily: "Montserrat_400Regular",
    lineHeight: 26,
    marginBottom: 20,
  },
  imageContainer: {
    width: "100%",
    height: 250,
    borderRadius: 16,
    marginBottom: 24,
    overflow: "hidden",
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "Montserrat_700Bold",
    marginBottom: 12,
  },
  commentItem: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    gap: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: "bold",
    fontFamily: "Montserrat_700Bold",
  },
  commentTime: {
    fontSize: 11,
    color: "#888",
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Montserrat_400Regular",
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 14,
  },
});
