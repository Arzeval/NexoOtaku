/**
 * @fileoverview Anime search screen with search bar and results grid.
 * @module AnimeMainScreen
 */
import React, { useState, useEffect } from "react";
import { View, FlatList, Text } from "react-native";
import {
  Searchbar,
  FAB,
  useTheme,
  ActivityIndicator,
} from "react-native-paper";
import Header from "../../components/header/Header";
import ScreenBackground from "../../components/common/ScreenBackground";
import { AnimeCard } from "../../components/Cards";
import { searchAnime } from "../../services/animeService";
import { useTranslation } from "react-i18next";

/**
 * Main screen for browsing and searching anime titles.
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object.
 * @returns {JSX.Element} Anime search and listing screen.
 */
export default function AnimeMainScreen({ navigation }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [animes, setAnimes] = useState([]);
  const [loading, setLoading] = useState(false);

  /**
   * Searches for animes using the animeService and updates the list.
   * @param {string} [query=""] - The search string.
   */
  const fetchAnimes = async (query = "") => {
    setLoading(true);
    try {
      const data = await searchAnime(query);
      setAnimes(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimes("");
  }, []);

  const onChangeSearch = (query) => setSearchQuery(query);

  /**
   * Triggers the anime search when the user submits their query.
   */
  const onSearchSubmit = () => {
    fetchAnimes(searchQuery);
  };

  return (
    <ScreenBackground>
      <Header navigation={navigation} />

      <View style={{ padding: 10, elevation: 2 }}>
        <Searchbar
          placeholder={t("common.search") + " anime..."}
          onChangeText={onChangeSearch}
          onSubmitEditing={onSearchSubmit}
          onIconPress={onSearchSubmit}
          value={searchQuery}
          loading={loading}
          style={{ backgroundColor: theme.colors.surfaceVariant }}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} size="large" />
      ) : (
        <FlatList
          data={animes}
          keyExtractor={(item) => item.malId.toString()}
          renderItem={({ item }) => (
            <AnimeCard
              anime={item}
              onPress={() =>
                navigation.navigate("AnimeDetail", { anime: item })
              }
            />
          )}
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </ScreenBackground>
  );
}
