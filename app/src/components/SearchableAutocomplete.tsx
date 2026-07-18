import React, { useState } from "react";
import { View, FlatList, Pressable, Text, StyleSheet, Platform } from "react-native";
import { GujaratiTextInput } from "./GujaratiTextInput";

// On web, clicking a suggestion row fires the TextInput's onBlur (mousedown moves focus) before the
// Pressable's onPress/click completes, so preventing default on mousedown keeps focus on the input
// and lets the click land -- without this, the dropdown flickers away and the tap does nothing.
const preventBlurOnPress = Platform.OS === "web" ? { onMouseDown: (e: any) => e.preventDefault() } : {};

// Replaces the WinForms pattern used on every screen: type-ahead textbox + popup DataGridView of matches.
type Props<T> = {
  value: string;
  onChangeText: (text: string) => void;
  suggestions: T[];
  getLabel: (item: T) => string;
  onSelect: (item: T) => void;
  placeholder?: string;
  footer?: React.ReactNode;
  isSelected?: boolean;
};

export function SearchableAutocomplete<T>({
  value,
  onChangeText,
  suggestions,
  getLabel,
  onSelect,
  placeholder,
  footer,
  isSelected,
}: Props<T>) {
  const [focused, setFocused] = useState(false);
  // Show the full list on focus even before typing anything (not just once there's text to filter on) --
  // matches picking from a dropdown, not just narrowing an already-known value.
  const showDropdown = focused && !isSelected;

  return (
    <View style={styles.wrap}>
      <GujaratiTextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoCapitalize="characters"
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
      />
      {showDropdown && (suggestions.length > 0 || footer) ? (
        <View style={styles.dropdown} {...preventBlurOnPress}>
          <FlatList
            data={suggestions}
            keyExtractor={(_, i) => String(i)}
            style={styles.dropdownList}
            renderItem={({ item }) => (
              <Pressable
                style={styles.dropdownRow}
                {...preventBlurOnPress}
                onPress={() => {
                  onSelect(item);
                  setFocused(false);
                }}
              >
                <Text style={styles.dropdownText}>{getLabel(item)}</Text>
              </Pressable>
            )}
          />
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative", zIndex: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    marginTop: 2,
    maxHeight: 220,
    zIndex: 20,
    elevation: 6,
  },
  dropdownList: { maxHeight: 180 },
  dropdownRow: { paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  dropdownText: { fontSize: 14, color: "#222" },
});
