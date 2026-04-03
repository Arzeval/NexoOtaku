/**
 * @fileoverview Form screen for creating or editing an event.
 * @module CreateEventScreen
 */
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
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
  Portal,
  Modal,
} from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import DateTimePicker from "@react-native-community/datetimepicker";
import ExpoLeafletMap from "../common/ExpoLeafletMap";

import {
  createGlobalEvent,
  updateGlobalEvent,
} from "../../services/contentService";
import { uploadImageToCloudinary } from "../../services/cloudinaryService";

/**
 * Screen component for creating a new event or editing an existing one.
 * * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @param {Object} props.route - Route object containing params.
 * @param {Object} [props.route.params.event] - The event data to pre-fill if editing.
 * @param {boolean} [props.route.params.isEditing] - Flag indicating if the screen is in edit mode.
 * @returns {React.ReactElement} The rendered event form screen.
 */
export default function CreateEventScreen({ navigation, route }) {
  const theme = useTheme();
  const { event, isEditing } = route.params || {};

  const [title, setTitle] = useState(event?.title || "");
  const [description, setDescription] = useState(event?.description || "");
  const [location, setLocation] = useState(event?.location || "");
  const [errors, setErrors] = useState({});

  const [coordinates, setCoordinates] = useState({
    latitude: event?.lat || 40.4167,
    longitude: event?.lng || -3.7032,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [hasSelectedLocation, setHasSelectedLocation] = useState(!!event?.lat);

  const [detectedAddress, setDetectedAddress] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);

  /**
   * Parses the initial event date from params or defaults to the current date/time.
   * @returns {Date} The initial date object.
   */
  const getInitialDate = () => {
    if (event?.date && event?.hora) {
      try {
        return new Date(`${event.date}T${event.hora}:00`);
      } catch (e) {
        return new Date();
      }
    }
    return new Date();
  };

  const [eventDate, setEventDate] = useState(getInitialDate());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [selectedTheme, setSelectedTheme] = useState(event?.theme || "Anime");
  const [coverImage, setCoverImage] = useState(event?.image || null);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const themes = [
    "Anime",
    "Videojuegos",
    "Karaoke",
    "Cosplay",
    "Taller",
    "Proyección",
  ];

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        return;
      }

      if (!isEditing && !hasSelectedLocation) {
        let location = await Location.getCurrentPositionAsync({});
        setCoordinates({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    })();
  }, []);

  /**
   * Renders a styled input label with an optional required indicator.
   * @param {Object} props
   * @param {string} props.text - The label text.
   * @param {boolean} [props.required] - Whether to display a red asterisk.
   * @returns {React.ReactElement}
   */
  const InputLabel = ({ text, required }) => (
    <Text style={styles.label}>
      {text}
      {required && <Text style={{ color: theme.colors.error }}> *</Text>}
    </Text>
  );

  /**
   * Handles the date picker selection.
   * @param {Object} event - The picker event.
   * @param {Date} [selectedDate] - The newly selected date.
   */
  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const newDate = new Date(eventDate);
      newDate.setFullYear(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
      );
      setEventDate(newDate);
    }
  };

  /**
   * Handles the time picker selection.
   * @param {Object} event - The picker event.
   * @param {Date} [selectedTime] - The newly selected time.
   */
  const onChangeTime = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newDate = new Date(eventDate);
      newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes());
      setEventDate(newDate);
    }
  };

  const getFormattedDate = () => eventDate.toISOString().split("T")[0];
  const getFormattedTime = () => {
    const hours = eventDate.getHours().toString().padStart(2, "0");
    const minutes = eventDate.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  /**
   * Requests media library permissions and launches the image picker.
   * Sets the `coverImage` state if an image is selected.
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
   * Handles map press events to update the pin location and trigger reverse geocoding.
   * @param {Object} e - The map press event object containing nativeEvent coordinates.
   */
  const handleMapPress = async (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;

    setCoordinates({ ...coordinates, latitude, longitude });
    setHasSelectedLocation(true);
    setIsGeocoding(true);

    try {
      const geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (geocode.length > 0) {
        const address = geocode[0];
        const street = address.street || address.name || "";
        const number = address.streetNumber || "";
        const city = address.city || address.region || "";

        const fullAddress = `${street} ${number}, ${city}`
          .trim()
          .replace(/^,/, "");
        setDetectedAddress(fullAddress);
      }
    } catch (error) {
      setDetectedAddress("Selected coordinates");
    } finally {
      setIsGeocoding(false);
    }
  };

  /**
   * Confirms the selected map location, populates the text input, and dismisses the map modal.
   */
  const confirmLocation = () => {
    setShowMap(false);
    if (detectedAddress) {
      setLocation(detectedAddress);
    }
    if (errors.location) setErrors({ ...errors, location: null });
  };

  /**
   * Validates form inputs, handles image uploads, and submits the event data to the backend.
   */
  const handleCreate = async () => {
    let currentErrors = {};
    if (!title.trim()) currentErrors.title = "Title is required.";
    if (!description.trim())
      currentErrors.description = "Description is required.";
    if (!location.trim()) currentErrors.location = "Location is required.";

    setErrors(currentErrors);

    if (Object.keys(currentErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      let imageUrl = coverImage;
      if (coverImage && !coverImage.startsWith("http")) {
        imageUrl = await uploadImageToCloudinary(coverImage);
      }

      const dateStr = getFormattedDate();
      const timeStr = getFormattedTime();
      const finalIsoString = `${dateStr}T${timeStr}:00`;

      const eventData = {
        title: title,
        content: description,
        category: selectedTheme,
        location: location,
        locationLat: hasSelectedLocation ? coordinates.latitude : null,
        locationLng: hasSelectedLocation ? coordinates.longitude : null,
        eventDate: finalIsoString,
        imageUrl: imageUrl,
        type: "EVENT",
      };

      if (isEditing) {
        await updateGlobalEvent(event.id, eventData);
        Alert.alert("Updated!", "Your event has been modified.");
        navigation.goBack();
      } else {
        await createGlobalEvent(eventData);
        Alert.alert("Success!", "Event created successfully.", [
          { text: "Awesome", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save the event.");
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
          {isEditing ? "Edit Event" : "Create Meetup"}
        </Text>
        <Button
          mode="text"
          onPress={handleCreate}
          disabled={loading}
          loading={loading}
        >
          {isEditing ? "Save" : "Publish"}
        </Button>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <InputLabel text="Event Image" />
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
                  Upload Image
                </Text>
              </Surface>
            )}
          </TouchableOpacity>

          <InputLabel text="Title" required />
          <TextInput
            mode="outlined"
            placeholder="e.g. Anime Opening Karaoke"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) setErrors({ ...errors, title: null });
            }}
            style={styles.input}
            error={!!errors.title}
          />
          {errors.title && (
            <HelperText type="error" visible={!!errors.title}>
              {errors.title}
            </HelperText>
          )}

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <InputLabel text="Date" required />
              <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                <TextInput
                  mode="outlined"
                  value={getFormattedDate()}
                  style={styles.input}
                  editable={false}
                  right={
                    <TextInput.Icon
                      icon="calendar"
                      onPress={() => setShowDatePicker(true)}
                    />
                  }
                  pointerEvents="none"
                />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <InputLabel text="Time" required />
              <TouchableOpacity onPress={() => setShowTimePicker(true)}>
                <TextInput
                  mode="outlined"
                  value={getFormattedTime()}
                  style={styles.input}
                  editable={false}
                  right={
                    <TextInput.Icon
                      icon="clock-outline"
                      onPress={() => setShowTimePicker(true)}
                    />
                  }
                  pointerEvents="none"
                />
              </TouchableOpacity>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={eventDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onChangeDate}
              minimumDate={new Date()}
            />
          )}
          {showTimePicker && (
            <DateTimePicker
              value={eventDate}
              mode="time"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onChangeTime}
              is24Hour={true}
            />
          )}

          <InputLabel text="Location" required />
          <TextInput
            mode="outlined"
            placeholder="e.g. Central Park"
            value={location}
            onChangeText={(text) => {
              setLocation(text);
              if (errors.location) setErrors({ ...errors, location: null });
            }}
            style={styles.input}
            error={!!errors.location}
            right={
              <TextInput.Icon
                icon="map-marker-radius"
                onPress={() => setShowMap(true)}
                forceTextInputFocus={false}
                color={theme.colors.primary}
              />
            }
          />
          {errors.location && (
            <HelperText type="error" visible={!!errors.location}>
              {errors.location}
            </HelperText>
          )}

          {hasSelectedLocation ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 4,
              }}
            >
              <IconButton
                icon="check-circle"
                size={16}
                iconColor="green"
                style={{ margin: 0 }}
              />
              <Text style={{ fontSize: 12, color: "green" }}>
                Coordinates saved
              </Text>
            </View>
          ) : (
            !errors.location && (
              <HelperText type="info" style={{ color: "gray" }}>
                Tap the map icon to auto-fill the address.
              </HelperText>
            )
          )}

          <InputLabel text="Theme" required />
          <View style={styles.chipContainer}>
            {themes.map((item) => (
              <Chip
                key={item}
                selected={selectedTheme === item}
                onPress={() => setSelectedTheme(item)}
                style={[
                  styles.chip,
                  selectedTheme === item && {
                    backgroundColor: theme.colors.primaryContainer,
                  },
                ]}
                showSelectedOverlay
              >
                {item}
              </Chip>
            ))}
          </View>

          <InputLabel text="Details" required />
          <TextInput
            mode="outlined"
            placeholder="Describe your plan..."
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              if (errors.description)
                setErrors({ ...errors, description: null });
            }}
            multiline
            numberOfLines={4}
            style={styles.textArea}
            error={!!errors.description}
          />
          {errors.description && (
            <HelperText type="error" visible={!!errors.description}>
              {errors.description}
            </HelperText>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Portal>
        <Modal
          visible={showMap}
          onDismiss={() => setShowMap(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <View style={styles.mapHeader}>
            <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
              Tap to select
            </Text>
            <IconButton
              icon="close"
              size={20}
              onPress={() => setShowMap(false)}
            />
          </View>

          <View style={styles.mapWrapper}>
            <ExpoLeafletMap
              location={{
                lat: coordinates.latitude,
                lng: coordinates.longitude,
              }}
              zoom={14}
              onMapPress={(e) => handleMapPress(e)}
              markers={
                hasSelectedLocation
                  ? [
                    {
                      id: "selected-point",
                      lat: coordinates.latitude,
                      lng: coordinates.longitude,
                    },
                  ]
                  : []
              }
            />

            {hasSelectedLocation && (
              <Surface style={styles.addressFloatingCard} elevation={3}>
                {isGeocoding ? (
                  <ActivityIndicator
                    color={theme.colors.primary}
                    size="small"
                  />
                ) : (
                  <View>
                    <Text style={styles.addressLabel}>Detected Address:</Text>
                    <Text style={styles.addressText} numberOfLines={2}>
                      {detectedAddress || "Marked coordinates"}
                    </Text>
                  </View>
                )}
              </Surface>
            )}
          </View>

          <Button
            mode="contained"
            onPress={confirmLocation}
            style={styles.confirmButton}
            disabled={!hasSelectedLocation || isGeocoding}
          >
            Confirm this location
          </Button>
        </Modal>
      </Portal>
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
  row: { flexDirection: "row", justifyContent: "space-between" },
  label: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 6,
    marginTop: 16,
    flexDirection: "row",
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
  input: { fontSize: 15, height: 50 },
  textArea: {
    fontSize: 15,
    textAlignVertical: "top",
  },
  chipContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    height: 32,
  },
  modalContainer: {
    margin: 20,
    borderRadius: 16,
    padding: 0,
    overflow: "hidden",
    height: "80%",
  },
  mapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
  },
  mapWrapper: { flex: 1, position: "relative" },
  map: { width: "100%", height: "100%" },
  confirmButton: { margin: 16 },
  addressFloatingCard: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  addressLabel: {
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  addressText: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 2,
  },
});
