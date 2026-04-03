/**
 * @fileoverview Login form with email and password authentication.
 * @module LoginScreen
 */
import React, { useContext, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import {
  Text,
  TextInput,
  Button,
  useTheme,
  IconButton,
} from "react-native-paper";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../context/AuthContext";

/**
 * Renders the user login screen.
 * Handles credential input, authentication, and error display.
 * Navigates to the main profile tab on successful login.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The login screen.
 */
const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const { t } = useTranslation();

  /**
   * Attempts to authenticate the user using the provided email and password.
   * Prompts alerts for missing fields or authentication failures.
   */
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t("auth.alert_attention"), t("auth.alert_missing_fields"));
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      setLoading(false);

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate("MainTabs", { screen: "Profile" });
      }
    } catch (e) {
      console.error("Login Error:", e);
      setLoading(false);

      let msg = e.response?.data?.message || e.message || "Error";

      if (e.response?.status === 401) {
        msg = t("auth.alert_invalid_credentials");
      }

      Alert.alert(t("auth.alert_error_title"), msg);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.backButtonContainer}>
        <IconButton
          icon="arrow-left"
          size={28}
          iconColor={theme.colors.primary}
          onPress={() => navigation.goBack()}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text
            variant="displaySmall"
            style={[styles.title, { color: theme.colors.primary }]}
          >
            {t("auth.welcome")}
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            {t("auth.login_subtitle")}
          </Text>

          <TextInput
            label={t("auth.email_label")}
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            label={t("auth.password_label")}
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 5 }}
          >
            {t("auth.login_button")}
          </Button>

          <View style={styles.registerContainer}>
            <Text variant="bodyMedium">{t("auth.no_account")}</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={{ color: theme.colors.primary, fontWeight: "bold" }}>
                {t("auth.register_link")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButtonContainer: {
    position: "absolute",
    top: 50,
    left: 10,
    zIndex: 10,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  title: {
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 30,
    color: "gray",
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    borderRadius: 8,
  },
  registerContainer: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "center",
  },
});

export default LoginScreen;
