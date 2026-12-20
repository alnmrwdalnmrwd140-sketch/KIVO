import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/database";

type Task = Tables<"tasks">;

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
      setLoading(false);
      return;
    }
    const { data, error: queryError } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });
    if (queryError) setError("تعذر تحميل المهام. تحقق من اتصال الإنترنت ثم أعد المحاولة.");
    else setTasks(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void loadTasks(); }, [loadTasks]);

  const add = async () => {
    const title = value.trim();
    if (!title || saving) return;
    setSaving(true);
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("يجب تسجيل الدخول قبل إضافة مهمة.");
      setSaving(false);
      return;
    }
    const { data, error: insertError } = await supabase
      .from("tasks")
      .insert({ title, user_id: userData.user.id })
      .select("*")
      .single();
    if (insertError) setError("لم نتمكن من حفظ المهمة. حاول مجدداً.");
    else {
      setTasks(current => [data, ...current]);
      setValue("");
    }
    setSaving(false);
  };

  const toggle = async (task: Task) => {
    setError("");
    const { data, error: updateError } = await supabase
      .from("tasks")
      .update({ is_done: !task.is_done, updated_at: new Date().toISOString() })
      .eq("id", task.id)
      .select("*")
      .single();
    if (updateError) setError("تعذر تحديث المهمة. حاول مجدداً.");
    else setTasks(current => current.map(item => item.id === task.id ? data : item));
  };

  const remove = (task: Task) => {
    Alert.alert("حذف المهمة", "هل تريد حذف هذه المهمة نهائياً؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: async () => {
        const { error: deleteError } = await supabase.from("tasks").delete().eq("id", task.id);
        if (deleteError) setError("تعذر حذف المهمة.");
        else setTasks(current => current.filter(item => item.id !== task.id));
      } },
    ]);
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>إدارة يومك</Text>
      <Text style={s.title}>المهام</Text>
      <Text style={s.sub}>مهامك محفوظة في حسابك ويمكن الوصول إليها من أجهزتك بعد تسجيل الدخول.</Text>
      <View style={s.row}>
        <TextInput value={value} onChangeText={setValue} onSubmitEditing={add} placeholder="اكتب مهمة جديدة..." placeholderTextColor="#9AA2B2" style={s.input} textAlign="right" returnKeyType="done" editable={!saving} />
        <Pressable onPress={add} disabled={saving || !value.trim()} style={[s.add, (saving || !value.trim()) && s.disabled]}><Ionicons name="add" size={23} color="#FFF" /></Pressable>
      </View>
      <Text style={s.count}>قائمة المهام · {tasks.length}</Text>
      {!!error && <Pressable onPress={() => void loadTasks()} style={s.error}><Text style={s.errorText}>{error}  ·  اضغط لإعادة التحميل</Text></Pressable>}
      {loading ? <ActivityIndicator color="#5B5CE2" style={{ marginTop: 24 }} /> : tasks.length === 0 ? (
        <View style={s.empty}><Ionicons name="checkbox-outline" size={30} color="#5B5CE2" /><Text style={s.emptyTitle}>لا توجد مهام بعد</Text><Text style={s.sub}>أضف أول مهمة من الحقل أعلاه.</Text></View>
      ) : tasks.map(task => (
        <View key={task.id} style={s.task}>
          <Pressable onPress={() => void toggle(task)} style={s.taskMain}>
            <Ionicons name={task.is_done ? "checkmark-circle" : "ellipse-outline"} size={23} color={task.is_done ? "#159A83" : "#8B93A7"} />
            <Text style={[s.taskText, task.is_done && s.done]}>{task.title}</Text>
          </Pressable>
          <Pressable onPress={() => remove(task)} hitSlop={8} style={s.delete}><Ionicons name="trash-outline" size={18} color="#B45C65" /></Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F5F7FB"},content:{padding:20,paddingTop:28,paddingBottom:40},summary:{backgroundColor:"#191D38",borderRadius:20,padding:18,marginTop:20,marginBottom:3},summaryTop:{flexDirection:"row",justifyContent:"flex-end",alignItems:"center",gap:7},summaryLabel:{color:"#C9C9F5",fontSize:11,fontWeight:"700"},summaryValue:{color:"#FFF",fontSize:31,fontWeight:"900",textAlign:"right",marginTop:9},summaryTotal:{color:"#A5A9C2",fontSize:17,fontWeight:"700"},summaryHint:{color:"#C3C7D8",fontSize:11,textAlign:"right",marginTop:2},progressTrack:{height:6,backgroundColor:"#FFFFFF20",borderRadius:5,marginTop:14,overflow:"hidden"},progressFill:{height:6,backgroundColor:"#8C87FF",borderRadius:5},kicker:{color:"#5B5CE2",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5},sub:{fontSize:13,color:"#778198",textAlign:"right",lineHeight:21,marginTop:7},row:{flexDirection:"row",gap:9,marginTop:25},input:{flex:1,backgroundColor:"#FFF",borderRadius:14,paddingHorizontal:14,height:50,borderWidth:1,borderColor:"#E8EBF2",color:"#172033"},add:{width:50,height:50,borderRadius:14,backgroundColor:"#5B5CE2",alignItems:"center",justifyContent:"center"},disabled:{opacity:0.5},count:{fontSize:14,fontWeight:"800",color:"#172033",textAlign:"right",marginTop:27,marginBottom:12},empty:{backgroundColor:"#FFF",borderRadius:18,padding:25,alignItems:"center",gap:9},emptyTitle:{fontSize:16,fontWeight:"800",color:"#172033"},task:{backgroundColor:"#FFF",borderRadius:14,padding:14,marginBottom:9,flexDirection:"row",alignItems:"center",gap:10},taskMain:{flex:1,flexDirection:"row",alignItems:"center",gap:12},taskText:{flex:1,textAlign:"right",fontSize:14,color:"#172033"},done:{textDecorationLine:"line-through",color:"#9AA2B2"},delete:{padding:5},error:{backgroundColor:"#FCEDEE",padding:12,borderRadius:12,marginBottom:12},errorText:{color:"#9C3F49",textAlign:"right",fontSize:12}
});
