import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/database";

type Project = Tables<"projects">;

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
      setLoading(false);
      return;
    }
    const { data, error: queryError } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });
    if (queryError) setError("تعذر تحميل المشاريع. تحقق من اتصال الإنترنت ثم أعد المحاولة.");
    else setProjects(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void loadProjects(); }, [loadProjects]);

  const add = async () => {
    const name = value.trim();
    if (!name || saving) return;
    setSaving(true);
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("يجب تسجيل الدخول قبل إضافة مشروع.");
      setSaving(false);
      return;
    }
    const { data, error: insertError } = await supabase
      .from("projects")
      .insert({ name, description: description.trim() || null, user_id: userData.user.id })
      .select("*")
      .single();
    if (insertError) setError("لم نتمكن من حفظ المشروع. حاول مجدداً.");
    else {
      setProjects(current => [data, ...current]);
      setValue("");
      setDescription("");
    }
    setSaving(false);
  };

  const remove = (project: Project) => {
    Alert.alert("حذف المشروع", "هل تريد حذف هذا المشروع نهائياً؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: async () => {
        const { error: deleteError } = await supabase.from("projects").delete().eq("id", project.id);
        if (deleteError) setError("تعذر حذف المشروع.");
        else setProjects(current => current.filter(item => item.id !== project.id));
      } },
    ]);
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>من الفكرة إلى الإنجاز</Text>
      <Text style={s.title}>المشاريع</Text>
      <Text style={s.sub}>اجمع أهدافك وخططك في مساحة واحدة. مشاريعك مرتبطة بحسابك.</Text>
      <View style={s.form}>
        <TextInput value={value} onChangeText={setValue} onSubmitEditing={add} placeholder="اسم المشروع الجديد" placeholderTextColor="#9AA2B2" style={s.input} textAlign="right" returnKeyType="done" editable={!saving} />
        <TextInput value={description} onChangeText={setDescription} placeholder="وصف مختصر (اختياري)" placeholderTextColor="#9AA2B2" style={[s.input,s.description]} textAlign="right" multiline />
        <Pressable onPress={add} disabled={saving || !value.trim()} style={[s.add,(saving || !value.trim()) && s.disabled]}><Ionicons name="add" size={20} color="#FFF" /><Text style={s.addText}>إضافة مشروع</Text></Pressable>
      </View>
      <Text style={s.label}>مشاريعي · {projects.length}</Text>
      {!!error && <Pressable onPress={() => void loadProjects()} style={s.error}><Text style={s.errorText}>{error}  ·  اضغط لإعادة التحميل</Text></Pressable>}
      {loading ? <ActivityIndicator color="#159A83" style={{ marginTop: 24 }} /> : projects.length === 0 ? (
        <View style={s.empty}><Ionicons name="layers-outline" size={30} color="#159A83" /><Text style={s.emptyTitle}>مساحة أفكارك تنتظرك</Text><Text style={s.sub}>أنشئ مشروعك الأول وابدأ بتنظيمه.</Text></View>
      ) : projects.map(project => (
        <View key={project.id} style={s.card}>
          <View style={s.dot} />
          <View style={s.projectBody}><Text style={s.project}>{project.name}</Text>{!!project.description && <Text style={s.projectDescription}>{project.description}</Text>}</View>
          <Pressable onPress={() => remove(project)} hitSlop={8} style={s.delete}><Ionicons name="trash-outline" size={18} color="#B45C65" /></Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F5F7FB"},content:{padding:20,paddingTop:28,paddingBottom:40},summary:{backgroundColor:"#153A36",borderRadius:20,padding:18,marginTop:20,marginBottom:2,alignItems:"flex-end"},summaryIcon:{width:38,height:38,borderRadius:12,backgroundColor:"#FFFFFF18",alignItems:"center",justifyContent:"center"},summaryValue:{fontSize:30,fontWeight:"900",color:"#FFF",marginTop:9},summaryTitle:{fontSize:12,fontWeight:"800",color:"#D8F7ED",marginTop:1},summaryHint:{fontSize:10,color:"#A8D5C9",marginTop:5},kicker:{color:"#159A83",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5},sub:{fontSize:13,color:"#778198",textAlign:"right",lineHeight:21,marginTop:7},form:{marginTop:24,gap:9},input:{backgroundColor:"#FFF",borderRadius:14,paddingHorizontal:14,height:50,borderWidth:1,borderColor:"#E8EBF2",color:"#172033"},description:{height:76,paddingTop:13,textAlignVertical:"top"},add:{height:48,borderRadius:14,backgroundColor:"#159A83",alignItems:"center",justifyContent:"center",flexDirection:"row",gap:7},disabled:{opacity:0.5},addText:{color:"#FFF",fontSize:14,fontWeight:"800"},label:{fontSize:14,fontWeight:"800",color:"#172033",textAlign:"right",marginTop:27,marginBottom:12},empty:{backgroundColor:"#FFF",borderRadius:18,padding:25,alignItems:"center",gap:9},emptyTitle:{fontSize:16,fontWeight:"800",color:"#172033"},card:{backgroundColor:"#FFF",borderRadius:14,padding:16,marginBottom:9,flexDirection:"row",alignItems:"center",gap:12},dot:{width:10,height:10,borderRadius:5,backgroundColor:"#159A83"},projectBody:{flex:1},project:{textAlign:"right",fontSize:14,fontWeight:"700",color:"#172033"},projectDescription:{textAlign:"right",fontSize:12,color:"#778198",marginTop:5},delete:{padding:5},error:{backgroundColor:"#FCEDEE",padding:12,borderRadius:12,marginBottom:12},errorText:{color:"#9C3F49",textAlign:"right",fontSize:12}
});
