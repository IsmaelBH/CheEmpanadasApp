import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Provider } from "react-redux";

import { observeAdminAuth } from "../services/adminService";
import { store } from "../store";

function NavigationGuard() {
  const router = useRouter();
  const segments = useSegments();

  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = observeAdminAuth((user) => {
      setIsAdmin(user !== null);
      setAuthChecked(true);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authChecked) return;

    const inAdminSection = segments[0] === "admin";
    const currentScreen = segments[1];

    if (inAdminSection && !isAdmin && currentScreen !== "login") {
      router.replace("/admin/login");
    }

    if (inAdminSection && isAdmin && currentScreen === "login") {
      router.replace("/admin/dashboard");
    }
  }, [authChecked, isAdmin, segments, router]);

  if (!authChecked) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#171717",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#F36B21" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <NavigationGuard />
    </Provider>
  );
}
