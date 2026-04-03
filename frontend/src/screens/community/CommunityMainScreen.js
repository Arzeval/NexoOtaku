/**
 * @fileoverview Community and events browser with search, filtering, and tabs.
 * @module CommunityMainScreen
 */
import React, { useState, useCallback } from "react";
import Header from "../../components/header/Header";
import { View, StyleSheet, FlatList, ScrollView } from "react-native";
import {
  Text,
  Searchbar,
  Chip,
  Portal,
  Modal,
  Button,
  SegmentedButtons,
  FAB,
  useTheme,
  ActivityIndicator,
} from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";

import CustomCalendar from "../../components/calendar/CustomCalendar";
import { EventCard, CommunityCard } from "../../components/Cards";
import { getEvents, getCommunities } from "../../services/contentService";

/**
 * Main screen for exploring communities and events.
 * Displays a searchable, filterable list of upcoming events and active communities.
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object for routing.
 * @returns {JSX.Element} The community browser screen.
 */
export default function CommunityMainScreen({ navigation }) {
  const theme = useTheme();
  const { userToken } = React.useContext(AuthContext);
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("events");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [dataList, setDataList] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showPastEvents, setShowPastEvents] = useState(false);

  const [calendarVisible, setCalendarVisible] = useState(false);
  const [categoryVisible, setCategoryVisible] = useState(false);

  /**
   * Formats an ISO date string for display in a card badge.
   * @param {string} isoDateString - The ISO date string.
   * @returns {string} Formatted date (e.g., "04 Feb").
   */
  const formatForCard = (isoDateString) => {
    if (!isoDateString) return "?? ???";
    try {
      const date = new Date(isoDateString);
      const month = date.toLocaleString("es-ES", { month: "short" });
      const day = date.getDate();
      const monthCap = month.charAt(0).toUpperCase() + month.slice(1);
      return `${day} ${monthCap}`;
    } catch (e) {
      return isoDateString;
    }
  };

  /**
   * Fetches data based on the currently selected tab and active filters.
   */
  const fetchData = async (pageNumber = 0, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      if (selectedTab === "events") {
        const filters = {};
        if (selectedCategory) filters.category = selectedCategory;
        if (selectedDate) filters.eventDate = selectedDate;

        const result = await getEvents(pageNumber, filters);

        const formattedEvents = result.content.map((ev) => ({
          ...ev,
          formattedDate: formatForCard(ev.date || ev.eventDate),
        }));

        setDataList((prev) =>
          isLoadMore ? [...prev, ...formattedEvents] : formattedEvents,
        );
        setHasMore(result.hasNext);
        setPage(pageNumber);
      } else {
        const result = await getCommunities(pageNumber, {});
        setDataList((prev) =>
          isLoadMore ? [...prev, ...result.content] : result.content,
        );
        setHasMore(result.hasNext);
        setPage(pageNumber);
      }
    } catch (error) {
      console.error("Error loading datos:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      fetchData(0, false);
    }, [selectedTab, selectedCategory, selectedDate]),
  );

  const handleLoadMore = () => {
    if (!loading && !loadingMore && hasMore) {
      fetchData(page + 1, true);
    }
  };

  /**
   * Clears all active filters including date, category, and past events toggle.
   */
  const clearFilters = () => {
    setSelectedDate(null);
    setSelectedCategory(null);
    setShowPastEvents(false);
  };

  const filteredData = dataList.filter((item) => {
    if (selectedTab === "events") {
      const eventDateStr = item.date || item.eventDate;
      if (eventDateStr) {
        const eventDate = new Date(eventDateStr);
        const today = new Date();
        const isPast = eventDate < today;
        if (showPastEvents && !isPast) return false;
        if (!showPastEvents && isPast) return false;
      }
    }

    if (!searchQuery) return true;
    const title = item.title || item.name || "";
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surfaceVariant },
      ]}
    >
      <Header navigation={navigation} />

      <View
        style={[
          styles.headerContainer,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <Searchbar
          placeholder={
            selectedTab === "events"
              ? t("community.search_events")
              : t("community.search_communities")
          }
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[
            styles.searchbar,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
          inputStyle={{ minHeight: 0 }}
        />

        <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
          <SegmentedButtons
            value={selectedTab}
            onValueChange={setSelectedTab}
            buttons={[
              {
                value: "events",
                label: t("community.events_tab"),
                icon: "clock-outline",
              },
              {
                value: "communities",
                label: t("community.communities_tab"),
                icon: "account-group",
              },
            ]}
          />
        </View>

        {selectedTab === "events" && (
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <Chip
              mode="outlined"
              icon="history"
              selected={showPastEvents}
              onPress={() => setShowPastEvents(!showPastEvents)}
              style={styles.chip}
            >
              {t("community.past_events")}
            </Chip>

            <Chip
              mode="outlined"
              icon="calendar"
              selected={selectedDate !== null}
              onPress={() => setCalendarVisible(true)}
              style={styles.chip}
            >
              {selectedDate ? selectedDate : t("community.date_filter")}
            </Chip>

            <Chip
              mode="outlined"
              icon="tag-outline"
              selected={selectedCategory !== null}
              onPress={() => setCategoryVisible(true)}
              style={styles.chip}
            >
              {selectedCategory
                ? selectedCategory
                : t("community.category_filter")}
            </Chip>

            {(selectedDate || selectedCategory || showPastEvents) && (
              <Chip
                icon="close"
                onPress={clearFilters}
                style={{ backgroundColor: "#FFDAD6" }}
              >
                {t("common.clear")}
              </Chip>
            )}
          </ScrollView>
        )}
      </View>

      {loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 10, color: "gray" }}>
            {t("common.loading")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: 40 }}>
              <Text style={{ color: "gray" }}>{t("common.no_results")}</Text>
            </View>
          }
          renderItem={({ item }) =>
            selectedTab === "events" ? (
              <EventCard
                event={item}
                onPress={() => navigation.navigate("Event", { event: item })}
              />
            ) : (
              <CommunityCard
                community={item}
                onPress={() =>
                  navigation.navigate("CommunityDetail", { event: item })
                }
              />
            )
          }
        />
      )}

      {userToken && (
        <FAB
          icon="plus"
          label={
            selectedTab === "events"
              ? t("community.create_event_fab")
              : t("community.new_community_fab")
          }
          style={[
            styles.fab,
            { backgroundColor: theme.colors.primaryContainer },
          ]}
          color={theme.colors.onPrimaryContainer}
          onPress={() =>
            selectedTab === "events"
              ? navigation.navigate("CreateEventScreen")
              : navigation.navigate("CreateCommunityScreen")
          }
        />
      )}

      <Portal>
        <Modal
          visible={calendarVisible}
          onDismiss={() => setCalendarVisible(false)}
          contentContainerStyle={[
            styles.modalContent,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text
            variant="titleLarge"
            style={{ textAlign: "center", marginBottom: 10 }}
          >
            {t("community.choose_date")}
          </Text>
          <CustomCalendar
            selectedDate={selectedDate}
            onDateSelect={(date) => {
              setSelectedDate(date);
              setCalendarVisible(false);
            }}
          />
          <Button onPress={() => setCalendarVisible(false)}>
            {t("common.cancel")}
          </Button>
        </Modal>

        <Modal
          visible={categoryVisible}
          onDismiss={() => setCategoryVisible(false)}
          contentContainerStyle={[
            styles.modalContent,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text variant="titleLarge" style={{ marginBottom: 10 }}>
            {t("community.categories")}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {["Anime", "Rol", "Videojuegos", "Cosplay", "Karaoke"].map(
              (cat) => (
                <Chip
                  key={cat}
                  selected={selectedCategory === cat}
                  onPress={() => {
                    setSelectedCategory(cat);
                    setCategoryVisible(false);
                  }}
                >
                  {cat}
                </Chip>
              ),
            )}
          </View>
          <Button
            onPress={() => setCategoryVisible(false)}
            style={{ marginTop: 10 }}
          >
            {t("common.close")}
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: {
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 4,
    overflow: "hidden",
  },
  searchbar: {
    marginHorizontal: 16,
    marginBottom: 12,
    height: 46,
    borderRadius: 23,
    elevation: 0,
  },
  filterScroll: { paddingLeft: 16, paddingRight: 32, gap: 8 },
  chip: { borderColor: "#E5E5E5" },
  modalContent: {
    padding: 20,
    margin: 20,
    borderRadius: 24,
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
