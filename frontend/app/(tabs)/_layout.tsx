import { Redirect, Tabs } from "expo-router";
import { Gamepad2, MessageSquare, Users, CircleUser } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../theme/tokens";

export default function TabsLayout() {
  const { user, isBooting } = useAuth();

  if (isBooting) {
    return null;
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!user.onboardingCompleted) {
    return <Redirect href="/(onboarding)/setup" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.lime,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: {
          backgroundColor: "#0D1110",
          borderTopColor: "#28332E",
          borderTopWidth: 1,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontFamily: "SpaceGrotesk_600SemiBold",
          fontSize: 10,
          letterSpacing: 0.8,
          textTransform: "uppercase",
        },
        sceneStyle: { backgroundColor: "#0D1110" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Lobbies",
          tabBarIcon: ({ color, size }) => <Gamepad2 size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="my-squads"
        options={{
          title: "My Squads",
          tabBarIcon: ({ color, size }) => <Users size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ color, size }) => <MessageSquare size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <CircleUser size={size - 2} color={color} />,
        }}
      />
    </Tabs>
  );
}
