/**
 * @fileoverview Registration form for new user accounts.
 * @module RegisterScreen
 */
import React, { useContext, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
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
import { api } from "../../services/api";

/**
 * Renders the user registration form.
 * Captures username, email, and password to create a new account,
 * then navigates the user to the email verification screen on success.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The registration screen.
 */
const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const { t } = useTranslation();

  /**
   * Submits the registration form to the backend API.
   * Prompts the user to verify their email if registration succeeds.
   */
  const handleRegister = async () => {
    if (!username || !email || !password) {
      alert(t("auth.register_missing_fields"));
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/users/register", {
        username,
        email,
        password,
      });

      alert(
        response.data?.message || t("auth.verify_subtitle", { email }),
      );
      navigation.navigate("VerifyEmail", { email });
      setLoading(false);
    } catch (e) {
      console.error(e);
      const message =
        e.response?.data?.message || t("auth.register_error");
      alert(message);
      setLoading(false);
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
          style={{ backgroundColor: theme.colors.background }}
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
            {t("auth.register_title")}
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            {t("auth.register_subtitle")}
          </Text>

          <TextInput
            label={t("auth.username_label")}
            value={username}
            onChangeText={setUsername}
            mode="outlined"
            style={styles.input}
            autoCapitalize="none"
            left={<TextInput.Icon icon="account" />}
          />

          <TextInput
            label={t("auth.email_label")}
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            left={<TextInput.Icon icon="email" />}
          />

          <TextInput
            label={t("auth.password_label")}
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            style={styles.input}
            left={<TextInput.Icon icon="lock" />}
          />

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 5 }}
          >
            {t("auth.register_button")}
          </Button>

          <View style={styles.loginContainer}>
            <Text variant="bodyMedium">{t("auth.has_account")}</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={{ color: theme.colors.primary, fontWeight: "bold" }}>
                {t("auth.login_link")}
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
    paddingTop: 100,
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
  loginContainer: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "center",
    marginBottom: 20,
  },
});

export default RegisterScreen;
