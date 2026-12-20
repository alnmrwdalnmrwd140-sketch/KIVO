import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: "#5B5CE2",
      tabBarInactiveTintColor: "#8B93A7",
      tabBarStyle: { height: 68, paddingTop: 8, paddingBottom: 9, borderTopColor: "#E9ECF3", backgroundColor: "#FFFFFF" },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "600" }
    }}>
      <Tabs.Screen name="index" options={{ title: "الرئيسية", tabBarIcon: ({color,size}) => <Ionicons name="grid-outline" color={color} size={size}/> }}/>
      <Tabs.Screen name="tasks" options={{ title: "المهام", tabBarIcon: ({color,size}) => <Ionicons name="checkbox-outline" color={color} size={size}/> }}/>
      <Tabs.Screen name="projects" options={{ title: "المشاريع", tabBarIcon: ({color,size}) => <Ionicons name="layers-outline" color={color} size={size}/> }}/>
      <Tabs.Screen name="finance" options={{ title: "المال", tabBarIcon: ({color,size}) => <Ionicons name="wallet-outline" color={color} size={size}/> }}/>
      <Tabs.Screen name="settings" options={{ title: "المزيد", tabBarIcon: ({color,size}) => <Ionicons name="menu-outline" color={color} size={size}/> }}/>
    </Tabs>
  );
}