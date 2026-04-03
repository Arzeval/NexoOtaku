/**
 * @fileoverview Form screen for creating or editing a community.
 * @module CreateCommunityScreen
 */
import React, { useState } from "react";
import {
  createCommunity,
  updateCommunity,
} from "../../services/contentService";
import { uploadImageToCloudinary } from "../../services/cloudinaryService";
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
  Chip,
  Surface,
  HelperText,
  Divider,
} from "react-native-paper";
import * as ImagePicker from "expo-image-picker";

/**
 * Provides a form interface for creating new or editing existing communities.
 * Manages community metadata like name, description, categories, rules, and cover images.
 * @param {Object} props - Component properties.
 * @param {Object} props.navigation - React Navigation object.
 * @param {Object} props.route - Route containing optional community data for editing.
 * @returns {JSX.Element} The community creation or editing screen.
 */
export default function CreateCommunityScreen({ navigation, route }) {
  const theme = useTheme();
  const { community, isEditing } = route.params || {};

  const [name, setName] = useState(community?.name || community?.title || "");
  const [description, setDescription] = useState(community?.description || "");
  const [selectedCategory, setSelectedCategory] = useState(
    community?.theme || community?.categoryTheme || "General",
  );
  const [coverImage, setCoverImage] = useState(
    community?.image || community?.coverImageUrl || null,
  );
  const [loading, setLoading] = useState(false);

  const [currentRule, setCurrentRule] = useState("");

  const initialRules = community?.rules
    ? community.rules
      .split("\n")
      .map((r) => r.replace(/^\d+\.\s*/, "").trim())
      .filter((r) => r.length > 0)
    : [];
  const [rules, setRules] = useState(initialRules);

  const categories = [
    "Anime",
    "Manga",
    "Cosplay",
    "Videojuegos",
    "Arte",
    "J-Pop",
  ];

  /**
   * Prompts the user to select an image from their device gallery.
   */
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso necesario", "Necesitamos acceso a la galería.");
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
   * Adds the currently typed rule to the community's rule list.
   */
  const handleAddRule = () => {
    if (currentRule.trim().length === 0) return;

    setRules([...rules, currentRule.trim()]);
    setCurrentRule("");
  };

  /**
   * Removes a rule from the community's rule list.
   * @param {number} indexToRemove - The index of the rule to remove.
   */
  const handleDeleteRule = (indexToRemove) => {
    setRules(rules.filter((_, index) => index !== indexToRemove));
  };

  /**
   * Submits the form to either create a new community or update an existing one.
   * Uploads the cover image to Cloudinary if it's a new local image before creating.
   */
  const handleCreate = async () => {
    if (!name || !description) {
      Alert.alert(
        "Faltan datos",
        "Por favor, añade un nombre y una descripción.",
      );
      return;
    }

    setLoading(true);

    try {
      let imageUrl = coverImage;
      console.log(
        "Starting community save/update. Initial coverImage:",
        coverImage,
      );

      if (coverImage && !coverImage.startsWith("http")) {
        console.log("Uploading image to Cloudinary...");
        imageUrl = await uploadImageToCloudinary(coverImage);
        console.log("Cloudinary upload successful, new imageUrl:", imageUrl);
      } else {
        console.log("No upload needed. Using existing image URL or no image.");
      }

      const rulesString = rules
        .map((rule, index) => `${index + 1}. ${rule}`)
        .join("\n");

      const communityData = {
        name: name,
        description: description,
        category: selectedCategory,
        image: imageUrl,
        rules: rulesString,
      };

      if (isEditing) {
        const updatedEvent = {
          ...community,
          name: name,
          title: name,
          description: description,
          rules: rulesString,
          theme: selectedCategory,
          categoryTheme: selectedCategory,
          image: imageUrl,
          coverImageUrl: imageUrl,
        };
        await updateCommunity(community.id, communityData);
        Alert.alert("¡Actualizado!", "Tu comunidad ha sido modificada.", [
          {
            text: "Ver comunidad",
            onPress: () =>
              navigation.navigate({
                name: "CommunityDetail",
                params: { event: updatedEvent },
                merge: true,
              }),
          },
        ]);
      } else {
        await createCommunity(communityData);
        Alert.alert("¡Éxito!", "Comunidad creada correctamente.", [
          { text: "Volver", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error",
        "No se pudo guardar la comunidad. Inténtalo de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton icon="close" onPress={() => navigation.goBack()} />
        <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
          {isEditing ? "Editar Comunidad" : "Crear Comunidad"}
        </Text>
        <Button
          mode="text"
          onPress={handleCreate}
          disabled={!name || loading}
          loading={loading}
        >
          {isEditing ? "Actualizar" : "Crear"}
        </Button>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Portada de la comunidad (Opcional)</Text>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            {coverImage ? (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: coverImage }}
                  style={styles.imagePreview}
                />
                <View style={styles.editIconBadge}>
                  <IconButton icon="camera" size={20} iconColor="white" />
                </View>
              </View>
            ) : (
              <Surface style={styles.imagePlaceholder} elevation={1}>
                <IconButton
                  icon="camera-plus-outline"
                  size={40}
                  iconColor={theme.colors.primary}
                />
                <Text
                  style={{ color: theme.colors.primary, fontWeight: "500" }}
                >
                  Añadir foto de portada
                </Text>
              </Surface>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>
            Nombre <Text style={{ color: theme.colors.error }}>*</Text>
          </Text>
          <TextInput
            mode="outlined"
            placeholder="Ej: Fans de Studio Ghibli"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
          <HelperText type="info" visible={true}>
            Usa un nombre corto y descriptivo.
          </HelperText>

          <Text style={styles.label}>
            Temática principal <Text style={{ color: theme.colors.error }}>*</Text>
          </Text>
          <View style={styles.chipContainer}>
            {categories.map((cat) => (
              <Chip
                key={cat}
                selected={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.chip,
                  selectedCategory === cat && {
                    backgroundColor: theme.colors.primaryContainer,
                  },
                ]}
                textStyle={{
                  color:
                    selectedCategory === cat
                      ? theme.colors.onPrimaryContainer
                      : theme.colors.onSurfaceVariant,
                }}
                showSelectedOverlay
              >
                {cat}
              </Chip>
            ))}
          </View>

          <Text style={styles.label}>
            Descripción <Text style={{ color: theme.colors.error }}>*</Text>
          </Text>
          <TextInput
            mode="outlined"
            placeholder="¿De qué trata esta comunidad? Describe el objetivo y qué tipo de gente esperas encontrar..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <Text style={styles.label}>Reglas de la comunidad</Text>
          <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
            Establece normas para mantener el orden (Ej: "No spam").
          </Text>

          <View style={styles.addRuleRow}>
            <TextInput
              mode="outlined"
              placeholder="Escribe una regla..."
              value={currentRule}
              onChangeText={setCurrentRule}
              style={[styles.input, { flex: 1, height: 45 }]}
              onSubmitEditing={handleAddRule}
            />
            <IconButton
              icon="plus-circle"
              size={32}
              iconColor={theme.colors.primary}
              onPress={handleAddRule}
              disabled={!currentRule.trim()}
            />
          </View>

          <View style={styles.rulesList}>
            {rules.map((rule, index) => (
              <View key={index} style={styles.ruleItem}>
                <Text style={styles.ruleText}>
                  <Text style={{ fontWeight: "bold" }}>{index + 1}.</Text>{" "}
                  {rule}
                </Text>
                <IconButton
                  icon="delete-outline"
                  size={20}
                  iconColor="gray"
                  onPress={() => handleDeleteRule(index)}
                />
              </View>
            ))}
            {rules.length === 0 && (
              <Text
                style={{ color: theme.colors.onSurfaceVariant, fontStyle: "italic", marginTop: 5 }}
              >
                No hay reglas añadidas todavía.
              </Text>
            )}
          </View>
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
    height: 65,
    borderBottomWidth: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 16,
  },
  imagePlaceholder: {
    height: 180,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
  },
  imagePreviewContainer: {
    height: 180,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  editIconBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    fontSize: 16,
  },
  textArea: {
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: "top",
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
  },
  addRuleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  rulesList: {
    marginTop: 5,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 8,
    paddingLeft: 12,
    marginBottom: 6,
    borderWidth: 1,
  },
  ruleText: {
    flex: 1,
    fontSize: 14,
  },
});
