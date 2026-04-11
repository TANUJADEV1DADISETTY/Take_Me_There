// App.js
import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { ThemeProvider } from './context/ThemeContext';
import { AppProvider }   from './context/AppContext';
import AppNavigator      from './navigation/AppNavigator';
import { ToastContainer } from './components/Toast';

// Prevent auto-hide until we're ready
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Any async init (fonts, assets) goes here
        await new Promise((r) => setTimeout(r, 500));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppReady(true);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) {
      await SplashScreen.hideAsync();
    }
  }, [appReady]);

  if (!appReady) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProvider>
          <View style={styles.root} onLayout={onLayoutRootView}>
            <StatusBar style="light" />
            <AppNavigator />
            {/* Global toast overlay */}
            <ToastContainer />
          </View>
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
