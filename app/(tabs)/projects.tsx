import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const STORAGE_KEY = "@kivo/projects/v1";

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!mounted || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every(item => typeof item === "string")) setProjects(parsed);
      })
      .catch(() => {})
      .finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(projects)).catch(() => {});
  }, [projects, ready]);

  const add = () => {
    const title = value.trim();
    if (title) { setProjects(current => [title, ...current]); setValue(""); }
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>من الفكرة إلى الإنجاز</Text>
      <Text style={s.title}>المشاريع</Text>
      <Text style={s.sub}>اجمع أهدافك وخططك في مساحة واحدة.</Text>
      <View style={s.row}>
        <TextInput value={value} onChangeText={setValue} onSubmitEditing={add} placeholder="اسم المشروع الجديد" placeholderTextColor="#9AA2B2" style={s.input} textAlign="right" />
        <Pressable onPress={add} style={s.add}><Ionicons name="add" size={22} color="#FFF" /></Pressable>
      </View>
      <Text style={s.label}>مشاريعي · {projects.length}</Text>
      {!ready ? <ActivityIndicator color="#5B5CE2" /> : projects.length === 0 ? (
        <View style={s.empty}><Ionicons name="layers-outline" size={30} color="#159A83" /><Text style={s.emptyTitle}>مساحة أفكارك تنتظرك</Text><Text style={s.sub}>أنشئ مشروعك الأول وابدأ بتنظيمه.</Text></View>
      ) : projects.map((project, index) => (
        <View key={index} style={s.card}><View style={s.dot} /><Text style={s.project}>{project}</Text></View>
      ))}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F5F7FB"},content:{padding:20,paddingTop:28},kicker:{color:"#159A83",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5},sub:{fontSize:13,color:"#778198",textAlign:"right",lineHeight:21,marginTop:7},row:{flexDirection:"row",gap:9,marginTop:25},input:{flex:1,backgroundColor:"#FFF",borderRadius:14,paddingHorizontal:14,height:50,borderWidth:1,borderColor:"#E8EBF2",color:"#172033"},add:{width:50,height:50,borderRadius:14,backgroundColor:"#5B5CE2",alignItems:"center",justifyContent:"center"},label:{fontSize:14,fontWeight:"800",color:"#172033",textAlign:"right",marginTop:27,marginBottom:12},empty:{backgroundColor:"#FFF",borderRadius:18,padding:25,alignItems:"center",gap:9},emptyTitle:{fontSize:16,fontWeight:"800",color:"#172033"},card:{backgroundColor:"#FFF",borderRadius:14,padding:17,marginBottom:9,flexDirection:"row",alignItems:"center",gap:12},dot:{width:10,height:10,borderRadius:5,backgroundColor:"#159A83"},project:{flex:1,textAlign:"right",fontSize:14,fontWeight:"700",color:"#172033"}
});