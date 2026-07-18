import React from "react";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { SessionProvider, useSession } from "./src/state/session";
import { LanguageProvider } from "./src/i18n/LanguageContext";
import { LoginScreen } from "./src/screens/LoginScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ensurePrintStylesInjected } from "./src/utils/print";

ensurePrintStylesInjected();

function RootContent() {
  const { isReady, token } = useSession();

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#1B3A76" />
      </View>
    );
  }

  return token ? <HomeScreen /> : <LoginScreen />;
}

export default function App() {
  return (
    <LanguageProvider>
      <SessionProvider>
        <RootContent />
        <StatusBar style="auto" />
      </SessionProvider>
    </LanguageProvider>
  );
}
