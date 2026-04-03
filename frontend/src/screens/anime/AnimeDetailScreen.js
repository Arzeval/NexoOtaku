/**
 * @fileoverview Anime detail screen with synopsis, stats, and tracking controls.
 * @module AnimeDetailScreen
 */
import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  Platform,
} from "react-native";
import {
  useTheme,
  IconButton,
  Divider,
  Button,
  Text,
  ActivityIndicator,
  Surface,
  Chip,
  Dialog,
  RadioButton,
  Portal,
} from "react-native-paper";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { trackAnime, getAnimeDetails } from "../../services/animeService";
import ScreenBackground from "../../components/common/ScreenBackground";

/**
 * View showing details of a specific anime including next episode data,
 * synopsis, and allowing the user to track their watch status.
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route containing anime details to display.
 * @param {Object} props.navigation - Navigation object.
 * @returns {JSX.Element} Anime details screen.
 */
export default function AnimeDetailScreen({ route, navigation }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { anime: initialAnime } = route.params || {};

  const [anime, setAnime] = useState(initialAnime);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusDialogVisible, setStatusDialogVisible] = useState(false);
  const [status, setStatus] = useState("WATCHING");
  const [statusLabel, setStatusLabel] = useState(t("anime.watching"));

  const statusOptions = [
    { value: "WATCHING", label: t("anime.watching") },
    { value: "COMPLETED", label: t("anime.completed") },
    { value: "ON_HOLD", label: t("anime.on_hold") },
    { value: "PLAN_TO_WATCH", label: t("anime.plan_to_watch") },
    { value: "DROPPED", label: t("anime.dropped") },
  ];

  useEffect(() => {
    const fetchFullDetails = async () => {
      const malId = initialAnime?.malId || initialAnime?.id;
      if (!malId) {
        setLoadingDetails(false);
        return;
      }

      try {
        const fullData = await getAnimeDetails(malId);

        setAnime(fullData);

        if (fullData.userStatus) {
          const currentOpt = statusOptions.find(
            (o) => o.value === fullData.userStatus,
          );
          if (currentOpt) {
            setStatus(currentOpt.value);
            setStatusLabel(currentOpt.label);
          }
        }
      } catch (error) {
        console.error("Error obteniendo detalles:", error);
      } finally {
        setLoadingDetails(false);
      }
    };

    fetchFullDetails();
  }, [initialAnime]);

  if (!anime) return null;

  const imageUrl = anime.imageUrl || anime.image;
  const title = anime.title;
  const originalTitle = anime.title_japanese || anime.original_title || "";
  const synopsis =
    anime.synopsis || anime.synopsisEs || "Sin descripción disponible.";
  const episodes = anime.episodes || "?";
  const startDate = anime.startDate || "N/A";
  const statusText = anime.status || anime.statusEs || "Desconocido";
  const rating = anime.score || "N/A";

  const nextEpDate = anime.nextEpisodeDate || anime.nextEpisodeAt;

  /**
   * Formats an ISO date string for the upcoming episode date display.
   * @param {string} dateString - ISO date string to format.
   * @returns {string|null} Formatted date string, or the original if it fails.
   */
  const formatNextEpisode = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      return date.toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateString;
    }
  };

  const openMenu = () => setStatusDialogVisible(true);
  const closeMenu = () => setStatusDialogVisible(false);

  /**
   * Handles user selection from the status update menu.
   * @param {string} value - The selected tracking status value.
   */
  const handleStatusSelect = (value) => {
    setStatus(value);
    const selected = statusOptions.find((opt) => opt.value === value);
    if (selected) {
      setStatusLabel(selected.label);
    }
    closeMenu();
  };

  /**
   * Submits the anime tracking status to the backend.
   */
  const handleTrackAnime = async () => {
    setSaving(true);
    try {
      const idToTrack = anime.malId || anime.id;
      await trackAnime(idToTrack, status);
      Alert.alert(t("common.success"), t("anime.success_msg", { title }));
    } catch (error) {
      Alert.alert(t("common.error"), t("anime.error_msg"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenBackground style={{ paddingTop: Math.max(insets.top, 20) + 10 }}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
        <Text
          variant="titleMedium"
          style={{ fontWeight: "bold", flex: 1 }}
          numberOfLines={1}
        >
          {t("anime.detail_title")}
        </Text>
        <IconButton icon="share-variant" onPress={() => {}} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.statusBadge}>
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 12 }}>
              {statusText}
            </Text>
          </View>
          {loadingDetails && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator color="white" />
            </View>
          )}
        </View>

        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {title}
        </Text>
        {originalTitle ? (
          <Text style={styles.subTitle}>{originalTitle}</Text>
        ) : null}

        <View style={{ marginVertical: 12 }}>
          <Chip
            icon="eye-outline"
            style={{
              alignSelf: "flex-start",
              backgroundColor: theme.colors.primaryContainer,
            }}
            textStyle={{
              color: theme.colors.onPrimaryContainer,
              fontWeight: "bold",
            }}
          >
            {t("anime.status_viewing", { status: statusLabel })}
          </Chip>
        </View>

        <Divider style={{ marginBottom: 20 }} />

        {nextEpDate ? (
          <Surface
            style={[
              styles.nextEpisodeCard,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outline,
              },
            ]}
            elevation={1}
          >
            <IconButton
              icon="clock-alert-outline"
              iconColor={theme.colors.primary}
              size={24}
            />
            <View style={{ flex: 1 }}>
              <Text
                variant="labelMedium"
                style={{ color: theme.colors.primary, fontWeight: "bold" }}
              >
                {t("anime.next_episode")}
              </Text>
              <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
                {formatNextEpisode(nextEpDate)}
              </Text>
            </View>
          </Surface>
        ) : null}

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{startDate}</Text>
            <Text style={styles.statLabel}>{t("anime.emission")}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{episodes}</Text>
            <Text style={styles.statLabel}>{t("anime.episodes")}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.statValue}>{rating}</Text>
              <IconButton
                icon="star"
                size={20}
                iconColor="#FFC107"
                style={{ margin: 0, marginLeft: -4 }}
              />
            </View>
            <Text style={styles.statLabel}>{t("anime.score")}</Text>
          </View>
        </View>

        <Divider style={{ marginVertical: 20 }} />

        <Text
          variant="titleMedium"
          style={{ fontWeight: "bold", marginBottom: 8 }}
        >
          {t("anime.synopsis")}
        </Text>
        {loadingDetails ? (
          <ActivityIndicator style={{ alignSelf: "flex-start" }} size="small" />
        ) : (
          <Text
            style={[styles.bodyText, { color: theme.colors.onSurfaceVariant }]}
          >
            {synopsis}
          </Text>
        )}

        <Divider style={{ marginVertical: 20 }} />

        <Text
          variant="titleMedium"
          style={{ fontWeight: "bold", marginBottom: 15 }}
        >
          {t("anime.manage_list")}
        </Text>

        <Surface
          style={[
            styles.statusCard,
            {
              backgroundColor: theme.colors.surfaceVariant,
              borderColor: theme.colors.outline,
            },
          ]}
          elevation={2}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}
            >
              {t("anime.current_status")}
            </Text>
            <Text
              variant="headlineMedium"
              style={{ fontWeight: "bold", color: theme.colors.primary }}
            >
              {statusLabel}
            </Text>
          </View>
          <IconButton
            icon="pencil"
            onPress={openMenu}
            size={28}
            iconColor={theme.colors.primary}
          />
        </Surface>

        <Button
          mode="contained"
          icon="bookmark-check"
          onPress={handleTrackAnime}
          loading={saving}
          disabled={saving || loadingDetails}
          style={{ marginTop: 16, borderRadius: 8 }}
          contentStyle={{ height: 48 }}
        >
          {t("anime.save_status")}
        </Button>
      </ScrollView>

      <Portal>
        <Dialog
          style={{ borderRadius: 12 }}
          visible={statusDialogVisible}
          onDismiss={closeMenu}
        >
          <Dialog.Title>{t("anime.change_status")}</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={handleStatusSelect}
              value={status}
            >
              {statusOptions.map((opt) => (
                <RadioButton.Item
                  key={opt.value}
                  label={opt.label}
                  value={opt.value}
                  color={theme.colors.primary}
                />
              ))}
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={closeMenu}>{t("common.close")}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    height: 56,
  },
  scrollContent: { padding: 20, paddingBottom: 40 },
  imageContainer: {
    width: "100%",
    height: 300,
    borderRadius: 16,
    marginBottom: 20,
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
    position: "relative",
  },
  heroImage: { width: "100%", height: "100%" },
  statusBadge: {
    position: "absolute",
    top: 15,
    right: 15,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  subTitle: { color: "gray", marginBottom: 15, fontStyle: "italic" },
  nextEpisodeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,

    marginBottom: 20,
    borderWidth: 1,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: { alignItems: "center" },
  statValue: { fontWeight: "bold", fontSize: 16 },
  statLabel: { color: "gray", fontSize: 12 },
  statDivider: { width: 1, height: 30, backgroundColor: "#E0E0E0" },
  bodyText: { fontSize: 15, lineHeight: 24, textAlign: "justify" },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 5,
    borderWidth: 1,
    marginBottom: 16,
  },
});
