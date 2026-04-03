/**
 * @fileoverview Event detail screen with attendance toggle and map integration.
 * @module EventDetailScreen
 */
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  Linking,
  Alert,
} from "react-native";
import {
  useTheme,
  IconButton,
  Divider,
  Avatar,
  Button,
  Snackbar,
  ActivityIndicator,
  Chip,
} from "react-native-paper";
import ExpoLeafletMap from "../common/ExpoLeafletMap";
import { AuthContext } from "../../context/AuthContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getEventDetail,
  toggleEventAttendance,
} from "../../services/contentService";

/**
 * Screen displaying the full details of a specific event.
 * Allows users to view information, see attendees, open the location in maps,
 * and toggle their attendance status.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route object containing params.
 * @param {Object} [props.route.params.event] - Initial event data passed from the previous screen.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {React.ReactElement|null} The rendered event detail screen.
 */
export default function EventDetailScreen({ route, navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { event: initialEvent } = route.params || {};
  const { userData } = useContext(AuthContext);

  const [event, setEvent] = useState(initialEvent);

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} Indicates if initial details are loading. */
  const [loading, setLoading] = useState(true);

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} Indicates if the current user is attending. */
  const [isJoined, setIsJoined] = useState(false);

  /** @type {[Array, React.Dispatch<React.SetStateAction<Array>>]} List of attending users. */
  const [participants, setParticipants] = useState([]);

  /** @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]} Indicates if the join/leave action is processing. */
  const [actionLoading, setActionLoading] = useState(false);

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  const isOrganizer =
    userData?.id && event?.author?.id && userData.id === event.author.id;

  /**
   * Fetches complete event data on component mount to ensure
   * attendance status and participant lists are up-to-date.
   */
  useEffect(() => {
    let isActive = true;
    const fetchFullData = async () => {
      if (initialEvent?.id) {
        try {
          const fullData = await getEventDetail(initialEvent.id);
          if (isActive) {
            setEvent(fullData);
            setIsJoined(fullData.isJoined || false);
            setParticipants(fullData.participants || []);
          }
        } catch (error) {
          console.error("Error loading event details:", error);
          if (
            error.response?.status === 403 ||
            error.response?.status === 401
          ) {
            Alert.alert("Session Expired", "Please log out and log in again.");
          } else {
            Alert.alert("Error", "Could not load event details.");
          }
        } finally {
          if (isActive) setLoading(false);
        }
      }
    };
    fetchFullData();
    return () => {
      isActive = false;
    };
  }, [initialEvent]);

  /**
   * Toggles the user's attendance status for the event.
   * Optimistically updates the local state and participant list.
   */
  const handleJoinPress = async () => {
    if (!userData) {
      Alert.alert(
        "Login Required",
        "You must be logged in to join this event.",
      );
      return;
    }

    setActionLoading(true);
    try {
      const response = await toggleEventAttendance(event.id, isJoined);

      const newState = !isJoined;
      setIsJoined(newState);

      if (newState) {
        const me = {
          id: userData?.id,
          username: userData?.username || "Me",
          avatar: userData?.profileImage || userData?.avatar,
        };
        setParticipants([...participants, me]);
      } else {
        setParticipants(participants.filter((p) => p.id !== userData?.id));
      }

      setSnackbarMsg(
        response.message ||
          (newState ? "You have joined the event!" : "You have left the event"),
      );
      setSnackbarVisible(true);
    } catch (error) {
      Alert.alert("Error", "Could not connect to the server.");
    } finally {
      setActionLoading(false);
    }
  };

  /**
   * Opens the device's native map application (Apple Maps or Google Maps)
   * centered on the event's coordinates.
   */
  const openExternalMap = () => {
    if (event.lat && event.lng) {
      const latLng = `${event.lat},${event.lng}`;
      const label = event.title;
      const url = Platform.select({
        ios: `maps:0,0?q=${label}@${latLng}`,
        android: `geo:0,0?q=${latLng}(${label})`,
      });
      Linking.openURL(url);
    }
  };

  if (!event) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle={theme.dark ? "light-content" : "dark-content"} />

      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.surface,
            paddingTop: Math.max(insets.top, 20) + 10,
          },
        ]}
      >
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Detalle del Evento</Text>
        <View style={{ flexDirection: "row" }}>
          {isOrganizer && (
            <IconButton
              icon="pencil"
              onPress={() =>
                navigation.navigate("CreateEventScreen", {
                  event,
                  isEditing: true,
                })
              }
            />
          )}
          <IconButton icon="share-variant" onPress={() => {}} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: event.image }}
            style={styles.postImage}
            resizeMode="cover"
          />
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{event.theme}</Text>
          </View>
        </View>

        <Text style={[styles.postTitle, { color: theme.colors.onBackground }]}>
          {event.title}
        </Text>
        {isJoined && (
          <Chip
            icon="check"
            mode="outlined"
            style={{ alignSelf: "flex-start", marginBottom: 12 }}
            textStyle={{ fontWeight: "bold" }}
          >
            Te has apuntado
          </Chip>
        )}

        <TouchableOpacity
          style={styles.organizerRow}
          onPress={() => {
            if (event.organizerId || event.author?.id) {
              const userId = event.organizerId || event.author?.id;
              if (userData?.id !== userId) {
                navigation.navigate("UserProfileDetail", { userId });
              }
            }
          }}
        >
          {event.avatar ? (
            <Avatar.Image size={36} source={{ uri: event.avatar }} />
          ) : (
            <Avatar.Text
              size={36}
              label={
                (typeof event.organizer === "string"
                  ? event.organizer
                  : typeof event.organizer === "object" &&
                      event.organizer?.username
                    ? `@${event.organizer.username}`
                    : "OT"
                )
                  .substring(1, 3)
                  .toUpperCase() || "OT"
              }
              style={{ backgroundColor: theme.colors.primaryContainer }}
              color={theme.colors.primary}
            />
          )}
          <View style={{ marginLeft: 12 }}>
            <Text style={{ fontWeight: "bold", color: theme.colors.onSurface }}>
              {typeof event.organizer === "string"
                ? event.organizer
                : typeof event.organizer === "object" &&
                    event.organizer?.username
                  ? `@${event.organizer.username}`
                  : "Anónimo"}
            </Text>
            <Text style={{ fontSize: 12, color: "gray" }}>Organizador</Text>
          </View>
        </TouchableOpacity>

        <Divider style={styles.divider} />

        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <IconButton
              icon="calendar-month"
              size={24}
              iconColor={theme.colors.primary}
              style={{ margin: 0 }}
            />
            <View>
              <Text style={styles.infoLabel}>Fecha</Text>
              <Text style={styles.infoValue}>{event.formattedDate}</Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <IconButton
              icon="clock-outline"
              size={24}
              iconColor={theme.colors.primary}
              style={{ margin: 0 }}
            />
            <View>
              <Text style={styles.infoLabel}>Hora</Text>
              <Text style={styles.infoValue}>{event.hora}</Text>
            </View>
          </View>
          <View style={[styles.infoItem, { width: "100%", marginTop: 15 }]}>
            <IconButton
              icon="map-marker-radius"
              size={24}
              iconColor={theme.colors.primary}
              style={{ margin: 0 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Ubicación</Text>
              <Text style={styles.infoValue}>{event.location}</Text>
            </View>
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.sectionContainer}>
          <Text
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            Asistentes ({event.participantsCount || participants?.length || 0})
          </Text>
          {loading ? (
            <ActivityIndicator size="small" />
          ) : participants.length === 0 ? (
            <Text style={styles.emptyText}>Sé el primero en apuntarte</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.participantsList}
            >
              {participants.map((user, index) => (
                <View key={user.id || index} style={styles.participantItem}>
                  <TouchableOpacity
                    onPress={() => {
                      if (userData?.id !== user.id) {
                        navigation.navigate("UserProfileDetail", {
                          userId: user.id,
                        });
                      }
                    }}
                  >
                    {user.profileImage || user.avatar ? (
                      <Avatar.Image
                        size={44}
                        source={{ uri: user.profileImage || user.avatar }}
                      />
                    ) : (
                      <Avatar.Text
                        size={44}
                        label={user.username?.substring(0, 2).toUpperCase()}
                      />
                    )}
                    <Text style={styles.participantName} numberOfLines={1}>
                      {user.username}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <Divider style={styles.divider} />

        {event.lat && event.lng ? (
          <View style={styles.mapSection}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.colors.onSurface, marginBottom: 10 },
              ]}
            >
              Mapa
            </Text>
            <View style={styles.mapContainer}>
              <ExpoLeafletMap
                location={{ lat: event.lat, lng: event.lng }}
                zoom={15}
                markers={[
                  {
                    id: "event-marker",
                    lat: event.lat,
                    lng: event.lng,
                  },
                ]}
                onMarkerPress={openExternalMap}
                onMapPress={openExternalMap}
              />
              <TouchableOpacity
                style={[
                  styles.mapOverlayButton,
                  { backgroundColor: theme.colors.primary },
                ]}
                onPress={openExternalMap}
              >
                <Text style={styles.mapOverlayText}>Abrir GPS</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors.onSurface, marginTop: 20 },
          ]}
        >
          Sobre este evento
        </Text>
        <Text
          style={[styles.bodyText, { color: theme.colors.onSurfaceVariant }]}
        >
          {loading ? "Cargando descripción..." : event.description}
        </Text>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            borderTopColor: theme.colors.outlineVariant,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, color: "gray" }}>Estado</Text>
          <Text
            style={{
              fontWeight: "bold",
              fontSize: 18,
              color: isJoined ? theme.colors.primary : theme.colors.onSurface,
            }}
          >
            {isJoined ? "¡Apuntado!" : "Disponible"}
          </Text>
        </View>
        <Button
          mode={isJoined ? "outlined" : "contained"}
          onPress={handleJoinPress}
          loading={actionLoading}
          disabled={actionLoading}
          style={{ borderRadius: 8, paddingHorizontal: 10 }}
          icon={isJoined ? "ticket-outline" : "ticket-confirmation"}
        >
          {isJoined ? "Desapuntarse" : "Asistiré"}
        </Button>
      </View>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMsg}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    elevation: 2,
  },
  headerTitle: { fontWeight: "bold", fontSize: 16 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  imageContainer: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    marginTop: 10,
    marginBottom: 20,
    overflow: "hidden",
    position: "relative",
  },
  postImage: { width: "100%", height: "100%" },
  categoryBadge: {
    position: "absolute",
    top: 15,
    right: 15,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryBadgeText: { color: "white", fontWeight: "bold", fontSize: 12 },
  postTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    lineHeight: 30,
  },
  organizerRow: { flexDirection: "row", alignItems: "center" },
  divider: { marginVertical: 20 },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "48%",
    marginBottom: 10,
  },
  infoLabel: { fontSize: 12, color: "gray" },
  infoValue: { fontWeight: "600", fontSize: 15 },
  sectionContainer: { marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  participantsList: { gap: 12, paddingLeft: 4 },
  participantItem: { alignItems: "center", width: 60 },
  participantName: { fontSize: 10, marginTop: 4, textAlign: "center" },
  emptyText: { color: "gray", fontStyle: "italic", marginLeft: 4 },
  bodyText: { fontSize: 16, lineHeight: 24, marginBottom: 10 },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    elevation: 8,
  },
  mapSection: { marginTop: 10 },
  mapContainer: {
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  map: { width: "100%", height: "100%" },
  mapOverlayButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 3,
  },
  mapOverlayText: { color: "white", fontWeight: "bold", fontSize: 12 },
});
