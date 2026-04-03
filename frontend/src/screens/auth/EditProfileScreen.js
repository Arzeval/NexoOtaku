import React, { useState, useEffect, useContext } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { TextInput, Button, useTheme, Avatar, Text } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getMyProfile, updateMyProfile } from "../../services/userService";
import { uploadImageToCloudinary } from "../../services/cloudinaryService";
import { AuthContext } from "../../context/AuthContext";

/**
 * EditProfileScreen component.
 *
 * Allows the authenticated user to:
 * - View and edit profile information (username, bio).
 * - Select and upload profile and banner images.
 * - Persist changes to backend and refresh user context.
 *
 * @component
 * @param {Object} props
 * @param {Object} props.navigation - React Navigation object for screen navigation.
 * @returns {JSX.Element}
 */
export default function EditProfileScreen({ navigation }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { refreshUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: "",
    description: "",
    profileImage: "",
    banner: "",
  });

  useEffect(() => {
    loadUserData();
  }, []);

  /**
   * Fetches the current user's profile data
   * and populates the form state.
   *
   * @async
   * @returns {Promise<void>}
   */
  const loadUserData = async () => {
    try {
      const data = await getMyProfile();
      setFormData({
        username: data.username || "",
        description: data.description || "",
        profileImage: data.profileImage || "",
        banner: data.banner || "",
      });
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  /**
   * Updates a specific field in the form state.
   *
   * @param {string} name - Field name to update.
   * @param {string} value - New value.
   */
  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  /**
   * Opens the image picker and updates the selected image
   * for either profile or banner.
   *
   * @async
   * @param {"profileImage"|"banner"} field - Target field to update.
   * @returns {Promise<void>}
   */
  const pickImage = async (field) => {
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        t("profile.permission_denied_title", {
          defaultValue: "Permission denied",
        }),
        t("profile.gallery_permission_msg", {
          defaultValue: "We need access to the gallery to change the photo.",
        })
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: field === "banner" ? [16, 9] : [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      handleChange(field, result.assets[0].uri);
    }
  };

  /**
   * Handles profile save operation:
   * - Uploads new images to Cloudinary if needed.
   * - Sends updated data to backend.
   * - Refreshes authenticated user context.
   *
   * @async
   * @returns {Promise<void>}
   */
  const handleSave = async () => {
    setUploading(true);

    try {
      let finalProfileImage = formData.profileImage;
      let finalBanner = formData.banner;

      if (
        formData.profileImage &&
        formData.profileImage.startsWith("file://")
      ) {
        finalProfileImage = await uploadImageToCloudinary(
          formData.profileImage
        );
      }

      if (formData.banner && formData.banner.startsWith("file://")) {
        finalBanner = await uploadImageToCloudinary(formData.banner);
      }

      const dataToSend = {
        username: formData.username,
        description: formData.description,
        profileImage: finalProfileImage,
        bannerImage: finalBanner,
      };

      await updateMyProfile(dataToSend);
      await refreshUser();

      Alert.alert(
        t("common.success", { defaultValue: "Success!" }),
        t("profile.success_msg", {
          defaultValue: "Profile updated successfully.",
        })
      );

      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert(
        t("common.error", { defaultValue: "Error" }),
        t("profile.error_msg", {
          defaultValue:
            "Could not update profile. Check your connection.",
        })
      );
    } finally {
      setUploading(false);
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, paddingTop: Math.max(insets.top, 20) + 10 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <Text
              variant="headlineMedium"
              style={{ fontWeight: "bold", marginBottom: 20 }}
            >
              {t("profile.edit_title", { defaultValue: "Edit Profile" })}
            </Text>

            <TouchableOpacity onPress={() => pickImage("profileImage")}>
              <View
                style={{
                  alignSelf: "center",
                  marginBottom: 10,
                  position: "relative",
                }}
              >
                {formData.profileImage ? (
                  <Avatar.Image
                    size={100}
                    source={{ uri: formData.profileImage }}
                  />
                ) : (
                  <Avatar.Icon size={100} icon="account" />
                )}

                <View style={styles.cameraIconBadge}>
                  <Avatar.Icon
                    size={24}
                    icon="camera"
                    style={{ backgroundColor: theme.colors.primary }}
                  />
                </View>
              </View>
              <Text
                style={{
                  textAlign: "center",
                  color: theme.colors.primary,
                  marginBottom: 20,
                }}
              >
                {t("profile.tap_change_photo", {
                  defaultValue: "Tap to change photo",
                })}
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            label={t("profile.username_label", { defaultValue: "Username" })}
            value={formData.username}
            onChangeText={(text) => handleChange("username", text)}
            mode="outlined"
            style={styles.input}
            disabled
          />

          <TextInput
            label={t("profile.bio_label", { defaultValue: "Bio" })}
            value={formData.description}
            onChangeText={(text) => handleChange("description", text)}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={styles.input}
          />

          <TouchableOpacity onPress={() => pickImage("banner")}>
            <TextInput
              label={t("profile.banner_label", { defaultValue: "Banner" })}
              value={
                formData.banner
                  ? t("profile.image_selected", {
                    defaultValue: "Image selected",
                  })
                  : ""
              }
              mode="outlined"
              editable={false}
              style={styles.input}
              right={
                <TextInput.Icon
                  icon="camera"
                  onPress={() => pickImage("banner")}
                />
              }
            />
          </TouchableOpacity>

          {formData.banner ? (
            <Avatar.Image
              size={60}
              source={{ uri: formData.banner }}
              style={{
                alignSelf: "center",
                marginBottom: 15,
                borderRadius: 10,
                width: "100%",
                height: 100,
              }}
            />
          ) : null}

          <Button
            mode="contained"
            onPress={handleSave}
            loading={uploading || loading}
            disabled={uploading || loading}
            style={styles.saveButton}
            contentStyle={{ paddingVertical: 5 }}
          >
            {uploading
              ? t("profile.uploading", {
                defaultValue: "Uploading images...",
              })
              : t("profile.save_changes", {
                defaultValue: "Save Changes",
              })}
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            style={{ marginTop: 10 }}
            textColor={theme.colors.error}
            disabled={uploading}
          >
            {t("common.cancel", { defaultValue: "Cancel" })}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  header: { alignItems: "center" },
  input: { marginBottom: 15, backgroundColor: "white" },
  saveButton: { marginTop: 10, borderRadius: 8 },
  cameraIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});