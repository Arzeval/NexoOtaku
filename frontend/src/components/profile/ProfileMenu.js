/**
 * @fileoverview Profile settings menu providing account management options and logout functionality.
 * @module ProfileMenu
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { List, Surface, useTheme } from 'react-native-paper';

/**
 * Renders a list of account settings and a logout button within an elevated, rounded card.
 *
 * @param {Object} props - React component props.
 * @param {function(): void} props.onLogout - Callback fired when the "Logout" item is pressed.
 * @returns {React.ReactElement} The rendered profile menu component.
 */
export default function ProfileMenu({ onLogout }) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      <Surface style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]} elevation={1}>

        <List.Item
          title="Cambiar Contraseña"
          left={props => <List.Icon {...props} icon="lock-reset" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => { }}
        />

        <List.Item
          title="Cambiar Correo"
          left={props => <List.Icon {...props} icon="email-edit-outline" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => { }}
        />

        <List.Item
          title="Notificaciones"
          left={props => <List.Icon {...props} icon="bell-outline" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => { }}
        />

        <List.Item
          title="Cerrar Sesión"
          titleStyle={{ fontWeight: 'bold' }}
          left={props => <List.Icon {...props} icon="logout-variant" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={onLogout}
        />

      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    opacity: 0.9,
  }
});