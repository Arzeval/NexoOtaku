/**
 * @fileoverview Form screen for creating or editing a post within a community.
 * @module CreatePostScreen
 */
import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from "react-native";
import {
  Text,
  TextInput,
  Button,
  useTheme,
  IconButton,
  Surface,
  HelperText,
} from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { createPost, updatePost } from "../../../services/contentService";
import { uploadImageToCloudinary } from "../../../services/cloudinaryService";

/**
 * Screen component for creating a new forum post or editing an existing one.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @param {Object} props.route - Route object containing params.
 * @param {Object} [props.route.params.post] - The existing post data to pre-fill if editing.
 * @param {boolean} [props.route.params.isEditing] - Flag indicating if the screen is in edit mode.
 * @param {string} [props.route.params.communityId] - The ID of the community the post belongs to.
 * @param {string} [props.route.params.communityName] - The name of the community (for display purposes).
 * @returns {React.ReactElement} The rendered create/edit post screen.
 */
export default function CreatePostScreen({ navigation, route }) {
  const theme = useTheme();

  const { post, isEditing, communityId, communityName } = route.params || {};
  const comunityId = communityId ?? post?.comunityId ?? post?.community?.id;

  const [title, setTitle] = useState(post?.title || "");
  const [content, setContent] = useState(
    post?.description || post?.content || "",
  );
  const [category, setCategory] = useState(post?.category || "Anime");
  const [coverImage, setCoverImage] = useState(post?.image || null);
  const [loading, setLoading] = useState(false);

  /** @type {string[]} List of available categories for the post. */
  const categories = [
    "Anime",
    "Manga",
    "Videojuegos",
    "Cosplay",
    "Eventos",
    "Otros",
  ];

  /**
   * Requests media library permissions and opens the device's image picker.
   * Updates the `coverImage` state if an image is selected.
   */
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "We need access to your gallery.");
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.5,
    });
    if (!result.canceled) {
      setCoverImage(result.assets[0].uri);
    }
  };

  /**
   * Validates form data, handles optional image uploading to Cloudinary,
   * and submits the post data to the backend (either creating or updating).
   */
  const handleSave = async () => {
    if (!title || !content) {
      Alert.alert(
        "Missing Data",
        "Please complete both the title and content fields.",
      );
      return;
    }

    if (!isEditing && !comunityId) {
      Alert.alert(
        "Missing Community",
        "Could not determine the community for this post.",
      );
      return;
    }

    setLoading(true);

    try {
      let imageUrl = coverImage;

      if (coverImage && !coverImage.startsWith("http")) {
        imageUrl = await uploadImageToCloudinary(coverImage);
      }

      const postData = {
        title: title,
        content: content,
        type: "FORUM",
        category: category,
        image: imageUrl,
        communityId: comunityId,
      };

      if (isEditing) {
        await updatePost(post.id, postData);
        Alert.alert("Updated!", "Your post has been modified.", [
          {
            text: "View Post",
            onPress: () => {
              navigation.navigate("PostDetail", {
                post: { ...post, ...postData, image: imageUrl },
                postId: post.id,
              });
            },
          },
        ]);
      } else {
        await createPost(postData);
        Alert.alert("Success!", "Post created successfully.", [
          { text: "Awesome", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save the post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton
          icon="close"
          onPress={() =>
            isEditing ? navigation.goBack() : navigation.goBack()
          }
        />
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
            {isEditing ? "Editar Publicación" : "Crear Publicación"}
          </Text>
          {!isEditing && communityName && (
            <Text variant="bodySmall" style={{ color: "gray" }}>
              en {communityName}
            </Text>
          )}
        </View>
        <Button
          mode="text"
          onPress={handleSave}
          disabled={loading}
          loading={loading}
        >
          {isEditing ? "Guardar" : "Publicar"}
        </Button>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Imagen (Opcional)</Text>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            {coverImage ? (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: coverImage }}
                  style={styles.imagePreview}
                />
                <View style={styles.editIconBadge}>
                  <IconButton icon="pencil" size={20} iconColor="white" />
                </View>
              </View>
            ) : (
              <Surface style={styles.imagePlaceholder} elevation={0}>
                <IconButton
                  icon="image-plus"
                  size={40}
                  iconColor={theme.colors.primary}
                />
                <Text
                  style={{ color: theme.colors.primary, fontWeight: "500" }}
                >
                  Añadir imagen
                </Text>
              </Surface>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Categoría</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 10 }}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.categoryChip,
                  category === cat && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === cat && { color: "white", fontWeight: "bold" },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Título</Text>
          <TextInput
            mode="outlined"
            placeholder="Escribe un título interesante..."
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />

          <Text style={styles.label}>Contenido</Text>
          <TextInput
            mode="outlined"
            placeholder="¿Qué quieres compartir con la comunidad?"
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={6}
            style={styles.textArea}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
    justifyContent: "space-between",
    paddingHorizontal: 8,
    height: 70,
    borderBottomWidth: 1,
  },
  content: { padding: 20, paddingBottom: 40 },
  label: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 16,
  },
  imagePlaceholder: {
    height: 160,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
  },
  imagePreviewContainer: { height: 160, borderRadius: 12, overflow: "hidden" },
  imagePreview: { width: "100%", height: "100%", resizeMode: "cover" },
  editIconBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
  },
  input: { fontSize: 16, height: 50 },
  textArea: {
    fontSize: 16,
    textAlignVertical: "top",
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
  },
});