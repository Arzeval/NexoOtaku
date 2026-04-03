/**
 * @fileoverview Reusable card components for events, communities, and anime.
 * @module Cards
 */
import React from "react";
import { View, StyleSheet, Image, TouchableOpacity } from "react-native";
import {
  Text,
  Surface,
  Icon,
  Avatar,
  useTheme,
} from "react-native-paper";
import { useTranslation } from "react-i18next";

/**
 * A helper component to display a small icon alongside some text.
 *
 * @param {Object} props - Component props.
 * @param {string} props.icon - The name of the MaterialCommunityIcon to display.
 * @param {string} props.text - The text to display next to the icon.
 * @param {string} [props.color] - Optional color for the icon and text. Defaults to a gray hex.
 * @returns {React.ReactElement} The rendered meta info row.
 */
const MetaInfo = ({ icon, text, color }) => (
  <View style={styles.metaContainer}>
    <Icon source={icon} size={14} color={color || "#757575"} />
    <Text
      style={[styles.metaText, { color: color || "#757575" }]}
      numberOfLines={1}
    >
      {text}
    </Text>
  </View>
);

/**
 * Card component displaying event details, including date, location, and organizer.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.event - The event data object.
 * @param {function(): void} props.onPress - Callback fired when the card is pressed.
 * @returns {React.ReactElement} The rendered event card.
 */
export const EventCard = ({ event, onPress }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const dateParts = event.formattedDate
    ? event.formattedDate.split(" ")
    : ["??", "???"];
  const day = dateParts[0];
  const month = dateParts[1];

  const eventDateStr = event.date || event.eventDate;
  let isPast = false;
  if (eventDateStr) {
    const eventDate = new Date(eventDateStr);
    const today = new Date();
    isPast = eventDate < today;
  }

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <Surface
        style={[
          styles.cardContainer,
          { backgroundColor: theme.colors.surface },
        ]}
        elevation={2}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: event.image }} style={styles.cardImage} />
          <View
            style={[
              styles.dateBadge,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Text style={[styles.dateDay, { color: theme.colors.primary }]}>
              {day}
            </Text>
            <Text style={[styles.dateMonth, { color: theme.colors.primary }]}>
              {month}
            </Text>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <View style={{ flexDirection: "row", gap: 6, alignItems: "center", flexShrink: 1 }}>
              <View
                style={[
                  styles.miniChip,
                  { backgroundColor: theme.colors.secondaryContainer },
                ]}
              >
                <Text
                  style={[
                    styles.miniChipText,
                    { color: theme.colors.onSecondaryContainer },
                  ]}
                >
                  {event.theme}
                </Text>
              </View>
              {isPast && (
                <View
                  style={[
                    styles.miniChip,
                    { backgroundColor: theme.colors.errorContainer },
                  ]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      { color: theme.colors.onErrorContainer },
                    ]}
                  >
                    {t("events.badge_past")}
                  </Text>
                </View>
              )}
            </View>
            {event.distance && (
              <Text style={styles.distanceText}>{event.distance}</Text>
            )}
          </View>

          <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>

          <View style={styles.infoRow}>
            <MetaInfo
              icon="map-marker-outline"
              text={event.location}
              color={theme.colors.primary}
            />
            <View style={styles.dotSeparator} />
            <MetaInfo
              icon="clock-time-four-outline"
              text={event.hora || "TBA"}
            />
          </View>

          <View style={styles.organizerRow}>
            <Avatar.Text
              size={18}
              label={
                (typeof event.organizer === "string"
                  ? event.organizer
                  : typeof event.organizer === "object" &&
                    event.organizer?.username
                    ? `@${event.organizer.username}`
                    : "A"
                ).charAt(1) || "A"
              }
              style={{ backgroundColor: theme.colors.primary, marginRight: 6 }}
              color="white"
            />
            <Text style={styles.organizerText}>
              Organizado por{" "}
              <Text
                style={{ fontWeight: "700", color: theme.colors.onSurface }}
              >
                {typeof event.organizer === "string"
                  ? event.organizer
                  : typeof event.organizer === "object" &&
                    event.organizer?.username
                    ? `@${event.organizer.username}`
                    : "Anónimo"}
              </Text>
            </Text>
          </View>
        </View>
      </Surface>
    </TouchableOpacity>
  );
};

/**
 * Card component displaying anime series details, including air dates and broadcast status.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.anime - The anime data object.
 * @param {function(): void} props.onPress - Callback fired when the card is pressed.
 * @returns {React.ReactElement} The rendered anime card.
 */
export const AnimeCard = ({ anime, onPress }) => {
  const theme = useTheme();

  const year = anime.startDate ? anime.startDate.substring(0, 4) : "???";

  const isAiring =
    anime.status === "Currently Airing" ||
    anime.statusEs === "En emisión" ||
    anime.status === "En emisión";

  const statusColorBg = isAiring
    ? theme.colors.primaryContainer
    : theme.colors.surfaceVariant;
  const statusColorText = isAiring
    ? theme.colors.onPrimaryContainer
    : theme.colors.onSurfaceVariant;

  const nextEpDate = anime.nextEpisodeDate || anime.nextEpisodeAt;

  /**
   * Formats an ISO date string into a localized broadcast string.
   *
   * @param {string} dateString - The ISO date string to format.
   * @returns {string|null} The formatted date string, or null if invalid.
   */
  const formatBroadcast = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return null;
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <Surface
        style={[
          styles.cardContainer,
          { backgroundColor: theme.colors.surface },
        ]}
        elevation={2}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: anime.imageUrl }} style={styles.cardImage} />
          <View
            style={[styles.dateBadge, { backgroundColor: "rgba(0,0,0,0.7)" }]}
          >
            <Text style={[styles.dateDay, { color: "white", fontSize: 12 }]}>
              {year}
            </Text>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <View style={[styles.miniChip, { backgroundColor: statusColorBg }]}>
              <Text style={[styles.miniChipText, { color: statusColorText }]}>
                {anime.statusEs || anime.status || "Anime"}
              </Text>
            </View>

            <MetaInfo
              icon="television-classic"
              text={anime.episodes ? `${anime.episodes} eps` : "? eps"}
              color="gray"
            />
          </View>

          <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
            {anime.title}
          </Text>

          {isAiring && nextEpDate ? (
            <View style={styles.broadcastRow}>
              <Icon
                source="clock-outline"
                size={14}
                color={theme.colors.primary}
              />
              <Text
                style={[styles.broadcastText, { color: theme.colors.primary }]}
              >
                Próximo: {formatBroadcast(nextEpDate)}
              </Text>
            </View>
          ) : (
            <View style={{ height: 20 }} />
          )}
        </View>
      </Surface>
    </TouchableOpacity>
  );
};

/**
 * Card component displaying community details and member statistics.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.community - The community data object.
 * @param {function(): void} props.onPress - Callback fired when the card is pressed.
 * @returns {React.ReactElement} The rendered community card.
 */
export const CommunityCard = ({ community, onPress }) => {
  const theme = useTheme();

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <Surface
        style={[
          styles.cardContainer,
          { backgroundColor: theme.colors.surface },
        ]}
        elevation={1}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                community.coverImageUrl ||
                community.image ||
                "https://via.placeholder.com/150",
            }}
            style={styles.cardImage}
          />
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.communityHeader}>
            <Text variant="titleMedium" style={styles.title} numberOfLines={1}>
              {community.name || community.title}
            </Text>
          </View>

          <Text
            style={[
              styles.description,
              { color: theme.colors.onSurfaceVariant },
            ]}
            numberOfLines={2}
          >
            {community.description}
          </Text>

          <View style={styles.statsContainer}>
            <View
              style={[
                styles.statBadge,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
            >
              <Icon
                source="account-group"
                size={14}
                color={theme.colors.onSurfaceVariant}
              />
              <Text
                style={[
                  styles.statText,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                {community?.memberCount ||
                  (Array.isArray(community?.members)
                    ? community.members.length
                    : community?.members) ||
                  0}{" "}
                miembros
              </Text>
            </View>
            <View
              style={[
                styles.statBadge,
                { marginLeft: 8, backgroundColor: theme.colors.surfaceVariant },
              ]}
            >
              <Text
                style={[
                  styles.statText,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                #{community?.categoryTheme || community?.theme || "General"}
              </Text>
            </View>
          </View>
        </View>
      </Surface>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    height: 130,
  },
  imageContainer: {
    width: 110,
    height: "100%",
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  dateBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  dateDay: {
    fontSize: 14,
    fontWeight: "bold",
    lineHeight: 16,
  },
  dateMonth: {
    fontSize: 10,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  contentContainer: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  miniChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  miniChipText: {
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  title: {
    fontWeight: "800",
    fontSize: 16,
    lineHeight: 20,
    marginBottom: 4,
  },
  broadcastRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  broadcastText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: "bold",
  },
  organizerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
  },
  organizerText: {
    fontSize: 11,
    color: "#666",
  },
  metaContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: "row",
    marginTop: 8,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontWeight: "600",
  },
});