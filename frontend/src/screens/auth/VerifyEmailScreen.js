/**
 * @fileoverview Email verification screen with code input.
 * @module VerifyEmailScreen
 */
import React, { useContext, useState } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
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
 * Renders the email verification screen shown after registration.
 * Allows the user to input the verification code sent to their email.
 *
 * @param {Object} props - React Navigation props.
 * @param {Object} props.route - Route containing the user's email.
 * @param {Object} props.navigation - Navigation object.
 * @returns {React.ReactElement} The email verification screen.
 */
const VerifyEmailScreen = ({ route, navigation }) => {
  const { email } = route.params || {};
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { verifyAccount } = useContext(AuthContext);
  const theme = useTheme();
  const { t } = useTranslation();

  /**
   * Submits the entered verification code to activate the user's account.
   * Navigates the user directly to the app's main tabs on success.
   */
  const handleVerify = async () => {
    if (!code) {
      alert(t("auth.verify_missing_code"));
      return;
    }

    setLoading(true);
    try {
      await verifyAccount(email, code);
      setLoading(false);
      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }],
      });
    } catch (e) {
      console.error(e);
      const message =
        e.response?.data?.message || e.message || t("auth.verify_error");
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
          style={{ backgroundColor: "#f0f0f0" }}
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
            {t("auth.verify_title")}
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            {t("auth.verify_subtitle", { email })}
          </Text>

          <TextInput
            label={t("auth.verify_code_label")}
            value={code}
            onChangeText={setCode}
            mode="outlined"
            style={styles.input}
            keyboardType="numeric"
            autoCapitalize="none"
            left={<TextInput.Icon icon="shield-check" />}
          />

          <Button
            mode="contained"
            onPress={handleVerify}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 5 }}
          >
            {t("auth.verify_button")}
          </Button>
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
});

export default VerifyEmailScreen;
