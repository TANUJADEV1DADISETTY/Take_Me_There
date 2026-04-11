// components/SearchBar.js
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  FlatList, Animated, Keyboard,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { filterCities } from '../utils/helpers';
import { CITIES } from '../constants/mockData';

const SearchBar = ({ placeholder, value, onChangeText, onSelect, icon = '📍' }) => {
  const { theme } = useTheme();
  const [suggestions, setSuggestions] = useState([]);
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setTimeout(() => {
      setFocused(false);
      setSuggestions([]);
    }, 150);
    Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const handleChange = (text) => {
    onChangeText(text);
    setSuggestions(filterCities(CITIES, text));
  };

  const handleSelect = (city) => {
    onSelect(city);
    setSuggestions([]);
    Keyboard.dismiss();
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.border2, theme.B],
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.inputWrap, { backgroundColor: theme.panel2, borderColor }]}>
        <Text style={styles.inputIcon}>{icon}</Text>
        <TextInput
          style={[styles.input, { color: theme.txt }]}
          placeholder={placeholder}
          placeholderTextColor={theme.txt3}
          value={value}
          onChangeText={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="done"
          autoCorrect={false}
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={() => { onChangeText(''); setSuggestions([]); }}>
            <Text style={{ color: theme.txt3, fontSize: 16, paddingRight: 4 }}>✕</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {suggestions.length > 0 && focused && (
        <View style={[styles.dropdown, { backgroundColor: theme.panel, borderColor: theme.border2 }]}>
          {suggestions.map((city) => (
            <TouchableOpacity
              key={city}
              style={[styles.suggItem, { borderBottomColor: theme.border }]}
              onPress={() => handleSelect(city)}
            >
              <Text style={styles.suggIcon}>📍</Text>
              <Text style={[styles.suggText, { color: theme.txt }]}>{city}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative', zIndex: 10 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 8,
  },
  inputIcon: { fontSize: 18 },
  input: { flex: 1, fontSize: 15, fontWeight: '500', paddingVertical: 12 },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
    overflow: 'hidden',
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  suggItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  suggIcon: { fontSize: 14 },
  suggText: { fontSize: 15, fontWeight: '500' },
});

export default SearchBar;
