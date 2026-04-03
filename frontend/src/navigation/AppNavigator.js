/**
 * @fileoverview Main navigation configuration defining the app's routing hierarchy,
 * including a bottom tab navigator and a native stack navigator for nested screens.
 * @module AppNavigator
 */
import React from "react";
import { View } from "react-native";
import { useContext } from "react";

import { NavigationContainer, CommonActions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";
import {
  BottomNavigation,
  Icon,
  useTheme,
  ActivityIndicator,
} from "react-native-paper";

import { AuthContext } from "../context/AuthContext";

import HomeScreen from "../screens/dashboard/HomeScreen";
import CalendarScreen from "../screens/calendar/CalendarScreen";
import AnimeMainScreen from "../screens/anime/AnimeMainScreen";
import CommunityMainScreen from "../screens/community/CommunityMainScreen";
import ProfileScreen from "../screens/auth/ProfileScreen";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import EditProfileScreen from "../screens/auth/EditProfileScreen";
import VerifyEmailScreen from "../screens/auth/VerifyEmailScreen";

import EventDetailScreen from "../components/events/EventDetailScreen";
import CommunityDetailScreen from "../components/events/CommunityDetailScreen";
import AnimeDetailScreen from "../screens/anime/AnimeDetailScreen";
import PostDetailScreen from "../components/profile/posts/PostDetailScreen";
import CreatePostScreen from "../components/profile/posts/CreatePostScreen";

import CreateEventScreen from "../components/events/CreateEventScreen";
import CreateCommunityScreen from "../screens/community/CreateCommunityScreen";
import UserProfileDetailScreen from "../screens/profile/UserProfileDetailScreen";
import FollowListScreen from "../screens/profile/FollowListScreen";

import SettingsMenu from "../components/settings/SettingsMenu";
import Header from "../components/header/Header";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Custom bottom tab bar integrating React Native Paper's BottomNavigation
 * with React Navigation's state and routing.
 *
 * @param {Object} props - React Navigation tab bar props.
 * @param {Object} props.navigation - The navigation object.
 * @param {Object} props.state - The current navigation state.
 * @param {Object} props.descriptors - Descriptors for the tab screens.
 * @param {Object} props.insets - Safe area insets.
 * @returns {React.ReactElement} The rendered Material Design bottom navigation bar.
 */
function PaperTabBar({ navigation, state, descriptors, insets }) {
  const theme = useTheme();
  return (
    <BottomNavigation.Bar
      navigationState={state}
      safeAreaInsets={insets}
      style={{ backgroundColor: theme.colors.surface }}
      onTabPress={({ route, preventDefault }) => {
        const event = navigation.emit({
          type: "tabPress",
          target: route.key,
          canPreventDefault: true,
        });

        if (event.defaultPrevented) {
          preventDefault();
        } else {
          navigation.dispatch({
            ...CommonActions.navigate(route.name, route.params),
            target: state.key,
          });
        }
      }}
      renderIcon={({ route, focused, color }) => {
        const { options } = descriptors[route.key];
        if (options.tabBarIcon) {
          return options.tabBarIcon({ focused, color, size: 24 });
        }
        return null;
      }}
      getLabelText={({ route }) => {
        const { options } = descriptors[route.key];
        return options.tabBarLabel;
      }}
    />
  );
}

/**
 * Bottom tab navigator serving as the root interface for the application.
 * Contains the primary navigation destinations.
 *
 * @returns {React.ReactElement} The configured Tab Navigator.
 */
function MainTabs() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <PaperTabBar {...props} />}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: t("navigation.home"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              source={focused ? "home" : "home-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarLabel: t("navigation.calendar"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              source={focused ? "calendar-month" : "calendar-blank"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Anime"
        component={AnimeMainScreen}
        options={{
          tabBarLabel: t("navigation.anime"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              source={focused ? "movie-open-star" : "movie-open-star-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityMainScreen}
        options={{
          tabBarLabel: t("navigation.community"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              source={focused ? "map-marker" : "map-marker-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t("navigation.profile"),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              source={focused ? "account" : "account-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * The main application navigator.
 * Wraps the tab navigator within a stack navigator to support pushing
 * full-screen overlays (like detail views and authentication flows) on top of the tabs.
 *
 * @returns {React.ReactElement} The root navigation container.
 */
export default function AppNavigator() {
  const { isLoading } = useContext(AuthContext);
  const theme = useTheme();


  if (isLoading) {
    return (
      <NavigationContainer>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: theme.colors.background,
          }}
        >
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ animationEnabled: false }}
        />


        <Stack.Group>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
        </Stack.Group>


        <Stack.Group>
          <Stack.Screen name="Event" component={EventDetailScreen} />
          <Stack.Screen
            name="CommunityDetail"
            component={CommunityDetailScreen}
          />
          <Stack.Screen name="AnimeDetail" component={AnimeDetailScreen} />
          <Stack.Screen name="PostDetail" component={PostDetailScreen} />
          <Stack.Screen
            name="UserProfileDetail"
            component={UserProfileDetailScreen}
          />
          <Stack.Screen name="FollowListScreen" component={FollowListScreen} />
        </Stack.Group>


        <Stack.Group>
          <Stack.Screen
            name="CreateEventScreen"
            component={CreateEventScreen}
          />
          <Stack.Screen
            name="CreateCommunityScreen"
            component={CreateCommunityScreen}
          />
          <Stack.Screen name="CreatePostScreen" component={CreatePostScreen} />
        </Stack.Group>


        <Stack.Group>
          <Stack.Screen
            name="EditProfileScreen"
            component={EditProfileScreen}
          />
          <Stack.Screen name="Settings" component={SettingsMenu} />
          <Stack.Screen name="Header" component={Header} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}