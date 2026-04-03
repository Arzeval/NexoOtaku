/**
 * @fileoverview Custom calendar grid component with day selection.
 * @module CustomCalendar
 */
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Text, IconButton, useTheme } from "react-native-paper";

/**
 * A customizable calendar component that allows users to view months and select a specific date.
 * * @param {Object} props - The component props.
 * @param {function(string): void} props.onDateSelect - Callback fired when a date is selected. Passes the date as a string in 'YYYY-MM-DD' format.
 * @param {string} [props.selectedDate] - The currently selected date in 'YYYY-MM-DD' format to highlight the corresponding day cell.
 * @returns {React.ReactElement} The rendered calendar component.
 */
export default function CustomCalendar({ onDateSelect, selectedDate }) {
  const theme = useTheme();

  /** @type {[Date, React.Dispatch<React.SetStateAction<Date>>]} */
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  /** @type {string[]} Array of localized month names. */
  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  /**
   * Calculates the total number of days in a given month.
   * * @param {number} month - The 0-indexed month (0 = January, 11 = December).
   * @param {number} year - The full year.
   * @returns {number} The number of days in the specified month.
   */
  const getDaysInMonth = (month, year) =>
    new Date(year, month + 1, 0).getDate();

  /**
   * Determines the day of the week the first day of the month falls on.
   * * @param {number} month - The 0-indexed month.
   * @param {number} year - The full year.
   * @returns {number} The day of the week (0 = Sunday, 1 = Monday, etc.).
   */
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  /**
   * Generates an array representing the days of the current month.
   * Prepends `null` values to align the first day with the correct weekday column.
   * * @returns {(number|null)[]} Array of day numbers and nulls for empty grid cells.
   */
  const generateDays = () => {
    const daysInMonth = getDaysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  /**
   * Navigates to the previous or next month.
   * * @param {number} increment - Number of months to move forward (positive) or backward (negative).
   */
  const changeMonth = (increment) => {
    setCurrentDate(new Date(year, month + increment, 1));
  };

  /**
   * Handles a day cell press, formatting the date and triggering the selection callback.
   * * @param {number|null} day - The day number pressed, or null if an empty cell was pressed.
   */
  const handleDayPress = (day) => {
    if (!day) return;

    const formattedMonth = (month + 1).toString().padStart(2, "0");
    const formattedDay = day.toString().padStart(2, "0");
    const dateString = `${year}-${formattedMonth}-${formattedDay}`;

    onDateSelect(dateString);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surfaceVariant }]}>

      <View style={styles.header}>
        <IconButton icon="chevron-left" onPress={() => changeMonth(-1)} />
        <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
          {monthNames[month]} {year}
        </Text>
        <IconButton icon="chevron-right" onPress={() => changeMonth(1)} />
      </View>

      <View style={styles.grid}>
        {["D", "L", "M", "X", "J", "V", "S"].map((d, i) => (
          <Text key={i} style={[styles.dayLabel, { color: theme.colors.onSurfaceVariant }]}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {generateDays().map((day, index) => {

          const formattedMonth = (month + 1).toString().padStart(2, "0");
          const formattedDay = day ? day.toString().padStart(2, "0") : "";
          const fullDate = `${year}-${formattedMonth}-${formattedDay}`;
          const isSelected = selectedDate === fullDate;

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                isSelected && { backgroundColor: theme.colors.primary },
                !day && styles.emptyCell,
              ]}
              onPress={() => handleDayPress(day)}
              disabled={!day}
            >
              {day && (
                <Text
                  style={{
                    color: isSelected ? "#FFF" : theme.colors.onSurface,
                    fontWeight: isSelected ? "bold" : "normal",
                  }}
                >
                  {day}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 10, borderRadius: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  dayLabel: {
    width: "14.2%",
    textAlign: "center",
    marginBottom: 8,
    color: "gray",
    fontSize: 12,
  },
  dayCell: {
    width: "14.2%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  emptyCell: { backgroundColor: "transparent" },
});