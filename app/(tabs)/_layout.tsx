import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: "#625CF6",
      tabBarInactiveTintColor: "#929AAF",
      tabBarStyle: {
        height: Platform.OS === "ios" ? 84 : 70,
        paddingTop: 9,
        paddingBottom: Platform.OS === "ios" ? 23 : 10,
        borderTopWidth: 1,
        borderTopColor: "#ECEEF4",
        backgroundColor: "#FFFFFF",
        elevation: 12,
      },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 2 },
      tabBarItemStyle: { paddingVertical: 1 },
    }}>
      <Tabs.Screen name="index" options={{ title: "الرئيسية", tabBarIcon: ({color,size,focused}) => <Ionicons name={focused?"grid":"grid-outline"} color={color} size={size}/> }}/>
      <Tabs.Screen name="tasks" options={{ title: "المهام", tabBarIcon: ({color,size,focused}) => <Ionicons name={focused?"checkbox":"checkbox-outline"} color={color} size={size}/> }}/>
      <Tabs.Screen name="projects" options={{ title: "المشاريع", tabBarIcon: ({color,size,focused}) => <Ionicons name={focused?"layers":"layers-outline"} color={color} size={size}/> }}/>
      <Tabs.Screen name="finance" options={{ title: "المال", tabBarIcon: ({color,size,focused}) => <Ionicons name={focused?"wallet":"wallet-outline"} color={color} size={size}/> }}/>
      <Tabs.Screen name="settings" options={{ title: "المزيد", tabBarIcon: ({color,size,focused}) => <Ionicons name={focused?"menu":"menu-outline"} color={color} size={size}/> }}/>
    </Tabs>
  );
}
