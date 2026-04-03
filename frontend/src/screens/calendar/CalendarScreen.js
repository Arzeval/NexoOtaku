/**
 * @fileoverview Calendar screen displaying a custom monthly view and a daily agenda.
 * Handles authenticated user data fetching and guest state rendering.
 * @module CalendarScreen
 */
import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native";
import {
  Text,
  useTheme,
  Surface,
  Button,
  IconButton,
  Avatar,
  FAB,
  Card,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

import Header from "../../components/header/Header";
import ScreenBackground from "../../components/common/ScreenBackground";
import { getMyAgenda } from "../../services/contentService";
import { AuthContext } from "../../context/AuthContext";

/** @type {string[]} Array of abbreviated days of the week. */
const daysOfWeek = ["D", "L", "M", "X", "J", "V", "S"];

/**
 * Screen component that renders an interactive monthly calendar and a list of
 * events scheduled for the selected date. Prompts unauthenticated users to log in.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {React.ReactElement} The rendered calendar screen.
 */
export default function CalendarScreen({ navigation }) {
  const theme = useTheme();
  const { userToken } = React.useContext(AuthContext);
  const { t } = useTranslation();

  /** @type {string[]} Localized array of month names. */
  const monthNames = t("calendar.months", { returnObjects: true });

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  /**
   * Fetches the user's personal agenda when the screen comes into focus.
   * Only executes the API call if the user is authenticated.
   */
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchData = async () => {
        if (!userToken) {
          if (isActive) {
            setEvents([]);
            setLoading(false);
          }
          return;
        }

        try {
          setLoading(true);
          const data = await getMyAgenda();

          if (isActive) {
            setEvents(data);
          }
        } catch (error) {
          console.error("Error loading agenda:", error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [userToken]),
  );


  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = [];
  for (let i = 0; i < firstDayOfMonth; i++) daysArray.push(null);
  for (let i = 1; i <= daysInMonth; i++) daysArray.push(new Date(year, month, i));

  /**
   * Navigates the calendar grid to the previous or next month.
   *
   * @param {number} increment - Number of months to move (e.g., -1 or 1).
   */
  const changeMonth = (increment) =>
    setCurrentDate(new Date(year, month + increment, 1));

  /**
   * Updates the selected date state when a day cell is pressed.
   *
   * @param {Date|null} date - The date object of the pressed cell.
   */
  const handleDayPress = (date) => {
    if (date) setSelectedDate(date);
  };

  /**
   * Formats a Date object into a 'YYYY-MM-DD' string for comparison.
   *
   * @param {Date|null} date - The date to format.
   * @returns {string|null} The formatted date string, or null if input is invalid.
   */
  const formatDateKey = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  };

  const selectedDateKey = formatDateKey(selectedDate);

  // Filter events to only show those matching the currently selected date
  const filteredEvents = events.filter((e) => {
    if (!e.date) return false;
    return e.date.startsWith(selectedDateKey);
  });

  /**
   * Checks if a specific date has any scheduled events.
   *
   * @param {Date|null} date - The date to check.
   * @returns {boolean} True if events exist on the given date.
   */
  const hasEvent = (date) => {
    if (!date) return false;
    const key = formatDateKey(date);
    return events.some((e) => e.date && e.date.startsWith(key));
  };

  /**
   * Renders an individual day cell in the calendar grid.
   *
   * @param {Date|null} date - The date for the cell (null for padding cells).
   * @param {number} index - The map iteration index used for keys.
   * @returns {React.ReactElement} The rendered day cell component.
   */
  const renderCalendarDay = (date, index) => {
    if (!date) return <View key={`empty-${index}`} style={styles.dayCell} />;

    const isSelected = selectedDateKey === formatDateKey(date);
    const isToday = formatDateKey(date) === formatDateKey(new Date());
    const eventExists = hasEvent(date);

    return (
      <TouchableOpacity
        key={index}
        style={styles.dayCell}
        onPress={() => handleDayPress(date)}
      >
        <View
          style={[
            styles.dayCircle,
            isSelected ? { backgroundColor: theme.colors.primary } : {},
            !isSelected && isToday
              ? { borderWidth: 1, borderColor: theme.colors.primary }
              : {},
          ]}
        >
          <Text
            style={{
              color: isSelected
                ? theme.colors.onPrimary
                : theme.colors.onSurface,
              fontWeight: isSelected || isToday ? "bold" : "normal",
            }}
          >
            {date.getDate()}
          </Text>
        </View>
        {eventExists && !isSelected && (
          <View
            style={[styles.eventDot, { backgroundColor: theme.colors.primary }]}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenBackground>
      <Header navigation={navigation} />

      {!userToken ? (
        <View style={styles.guestContainer}>
          <Avatar.Icon
            size={80}
            icon="calendar-lock"
            style={{
              backgroundColor: theme.colors.surfaceVariant,
              marginBottom: 20,
            }}
          />
          <Text variant="titleLarge" style={styles.guestTitle}>
            {t("calendar.personalized_calendar")}
          </Text>
          <Text variant="bodyMedium" style={styles.guestSubtitle}>
            {t("calendar.login_message")}
          </Text>
          <Button mode="contained" onPress={() => navigation.navigate("Login")}>
            {t("common.login_required")}
          </Button>
        </View>
      ) : (
        <>
          <Surface
            style={[
              styles.calendarCard,
              { backgroundColor: theme.colors.surface },
            ]}
            elevation={4}
          >
            <View style={styles.monthHeader}>
              <IconButton
                icon="chevron-left"
                onPress={() => changeMonth(-1)}
                size={20}
              />
              <Text variant="titleLarge" style={styles.monthTitle}>
                {monthNames[month]} {year}
              </Text>
              <IconButton
                icon="chevron-right"
                onPress={() => changeMonth(1)}
                size={20}
              />
            </View>

            <View style={styles.daysGrid}>
              {daysOfWeek.map((d, i) => (
                <View key={i} style={styles.dayCell}>
                  <Text style={styles.dayOfWeekText}>{d}</Text>
                </View>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {daysArray.map((date, index) => renderCalendarDay(date, index))}
            </View>
            <View style={{ height: 10 }} />
          </Surface>

          <View style={styles.eventsContainer}>
            <Text variant="titleMedium" style={styles.agendaTitle}>
              {t("calendar.agenda", { day: selectedDate.getDate(), month: monthNames[selectedDate.getMonth()] })}
            </Text>

            {loading ? (
              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
                style={{ marginTop: 20 }}
              />
            ) : (
              <FlatList
                data={filteredEvents}
                keyExtractor={(item, index) =>
                  item.id?.toString() || index.toString()
                }
                contentContainerStyle={{ paddingBottom: 80 }}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <Avatar.Icon
                      size={50}
                      icon="calendar-blank"
                      style={{ backgroundColor: theme.colors.surfaceVariant }}
                    />
                    <Text style={{ marginTop: 10, color: "gray" }}>
                      {t("calendar.nothing_planned")}
                    </Text>
                  </View>
                }
                renderItem={({ item }) => (
                  <Card style={styles.eventCard} mode="elevated">
                    <TouchableOpacity
                      onPress={() => {
                        if (item.type === "ANIME") {
                          navigation.navigate("AnimeDetail", { anime: item });
                        } else {
                          navigation.navigate("Event", { event: item });
                        }
                      }}
                    >
                      <View style={styles.cardContent}>
                        <Image
                          style={styles.eventImage}
                          source={{
                            uri:
                              item.image ||
                              item.imageUrl ||
                              "https://via.placeholder.com/150",
                          }}
                        />
                        <View style={{ flex: 1, paddingHorizontal: 12 }}>
                          <Text
                            variant="titleSmall"
                            style={{ fontWeight: "bold" }}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                            }}
                          >
                            <View
                              style={[
                                styles.typeBadge,
                                {
                                  backgroundColor:
                                    item.type === "ANIME"
                                      ? theme.colors.tertiaryContainer
                                      : theme.colors.primaryContainer,
                                },
                              ]}
                            >
                              <Text style={styles.typeBadgeText}>
                                {item.type}
                              </Text>
                            </View>
                            <Text
                              variant="bodySmall"
                              style={{ color: "gray", marginLeft: 8 }}
                            >
                              {item.hora ||
                                item.date?.split("T")[1]?.substring(0, 5) ||
                                "--:--"}
                            </Text>
                          </View>
                          {item.location && (
                            <Text
                              variant="labelSmall"
                              style={{
                                color: theme.colors.primary,
                                marginTop: 2,
                              }}
                            >
                              📍 {item.location}
                            </Text>
                          )}
                        </View>
                        <IconButton
                          icon="chevron-right"
                          size={20}
                          style={{ opacity: 0.3 }}
                        />
                      </View>
                    </TouchableOpacity>
                  </Card>
                )}
              />
            )}
          </View>

          <FAB
            icon="plus"
            style={[styles.fab, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate("CreateEventScreen")}
            label={t("calendar.new_event")}
            color="white"
          />
        </>
      )}
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  calendarCard: {
    margin: 20,
    marginTop: 10,
    borderRadius: 24,
    paddingTop: 10,
    elevation: 3,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    marginBottom: 5,
  },
  monthTitle: { fontWeight: "bold", textTransform: "capitalize" },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  dayCell: {
    width: "14.28%",
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  eventDot: { width: 4, height: 4, borderRadius: 2, marginTop: 4 },
  dayOfWeekText: { color: "gray", fontWeight: "600", fontSize: 12 },
  eventsContainer: { flex: 1, paddingHorizontal: 20 },
  agendaTitle: { fontWeight: "bold", color: "#444", marginBottom: 10 },
  eventCard: { marginBottom: 12, borderRadius: 16 },
  cardContent: { flexDirection: "row", alignItems: "center", padding: 10 },
  eventImage: { width: 50, height: 50, borderRadius: 10 },
  typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  typeBadgeText: { fontSize: 9, fontWeight: "bold" },
  emptyState: { alignItems: "center", marginTop: 30, opacity: 0.5 },
  fab: { position: "absolute", margin: 20, right: 0, bottom: 0 },
  guestContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  guestTitle: { textAlign: "center", fontWeight: "bold", marginBottom: 10 },
  guestSubtitle: { textAlign: "center", color: "gray", marginBottom: 20 },
});