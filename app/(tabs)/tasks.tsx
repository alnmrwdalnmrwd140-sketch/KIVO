import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Task = { id: number; title: string; done: boolean };
const STORAGE_KEY = "@kivo/tasks/v1";

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [value, setValue] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!mounted || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setTasks(parsed as Task[]);
      })
      .catch(() => {})
      .finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {});
  }, [tasks, ready]);

  const add = () => {
    const title = value.trim();
    if (!title) return;
    setTasks(current => [{ id: Date.now(), title, done: false }, ...current]);
    setValue("");
  };
  const toggle = (id: number) => setTasks(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task));

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>إدارة يومك</Text>
      <Text style={s.title}>المهام</Text>
      <Text style={s.sub}>حوّل ما يدور في ذهنك إلى خطوات واضحة.</Text>
      <View style={s.row}>
        <TextInput value={value} onChangeText={setValue} onSubmitEditing={add} placeholder="اكتب مهمة جديدة..." placeholderTextColor="#9AA2B2" style={s.input} textAlign="right" returnKeyType="done" />
        <Pressable onPress={add} style={s.add}><Ionicons name="add" size={23} color="#FFF" /></Pressable>
      </View>
      <Text style={s.count}>قائمة المهام · {tasks.length}</Text>
      {!ready ? <ActivityIndicator color="#5B5CE2" /> : tasks.length === 0 ? (
        <View style={s.empty}><Ionicons name="checkbox-outline" size={30} color="#5B5CE2" /><Text style={s.emptyTitle}>لا توجد مهام بعد</Text><Text style={s.sub}>أضف أول مهمة من الحقل أعلاه.</Text></View>
      ) : tasks.map(task => (
        <Pressable key={task.id} onPress={() => toggle(task.id)} style={s.task}>
          <Ionicons name={task.done ? "checkmark-circle" : "ellipse-outline"} size={23} color={task.done ? "#159A83" : "#8B93A7"} />
          <Text style={[s.taskText, task.done && s.done]}>{task.title}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F5F7FB"},content:{padding:20,paddingTop:28},kicker:{color:"#5B5CE2",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5},sub:{fontSize:13,color:"#778198",textAlign:"right",lineHeight:21,marginTop:7},row:{flexDirection:"row",gap:9,marginTop:25},input:{flex:1,backgroundColor:"#FFF",borderRadius:14,paddingHorizontal:14,height:50,borderWidth:1,borderColor:"#E8EBF2",color:"#172033"},add:{width:50,height:50,borderRadius:14,backgroundColor:"#5B5CE2",alignItems:"center",justifyContent:"center"},count:{fontSize:14,fontWeight:"800",color:"#172033",textAlign:"right",marginTop:27,marginBottom:12},empty:{backgroundColor:"#FFF",borderRadius:18,padding:25,alignItems:"center",gap:9},emptyTitle:{fontSize:16,fontWeight:"800",color:"#172033"},task:{backgroundColor:"#FFF",borderRadius:14,padding:16,marginBottom:9,flexDirection:"row",alignItems:"center",gap:12},taskText:{flex:1,textAlign:"right",fontSize:14,color:"#172033"},done:{textDecorationLine:"line-through",color:"#9AA2B2"}
});