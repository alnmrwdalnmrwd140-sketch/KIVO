import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export default function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert("الإعداد غير مكتمل", "يلزم ربط مشروع Supabase النشط وإضافة عنوانه ومفتاحه العام قبل تفعيل الحسابات.");
      return;
    }
    if (!email.trim() || password.length < 8) {
      Alert.alert("تحقق من البيانات", "أدخل بريدك الإلكتروني وكلمة مرور من 8 أحرف على الأقل.");
      return;
    }
    setBusy(true);
    try {
      const result = mode === "signup"
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        Alert.alert("تحقق من بريدك", "أرسلنا رسالة تأكيد إذا كان تأكيد البريد مفعّلاً في إعدادات المشروع.");
      } else {
        router.replace("/(tabs)");
      }
    } catch (error) {
      Alert.alert("تعذر إكمال العملية", error instanceof Error ? error.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={s.content}>
        <View style={s.logo}><Text style={s.logoText}>KIVO<Text style={{color:"#A6A7FF"}}>.</Text></Text></View>
        <Text style={s.kicker}>مساحتك الشخصية الآمنة</Text>
        <Text style={s.title}>{mode === "signup" ? "أنشئ حسابك" : "مرحباً بعودتك"}</Text>
        <Text style={s.subtitle}>حساب واحد لتنظيم مهامك ومشاريعك ومساحتك الرقمية.</Text>
        <View style={s.form}>
          <Text style={s.label}>البريد الإلكتروني</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="name@example.com" placeholderTextColor="#9AA2B2" style={s.input}/>
          <Text style={s.label}>كلمة المرور</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="8 أحرف على الأقل" placeholderTextColor="#9AA2B2" style={s.input}/>
          <Pressable disabled={busy} onPress={submit} style={[s.primary,busy&&{opacity:0.6}]}>
            {busy ? <ActivityIndicator color="#FFF"/> : <Text style={s.primaryText}>{mode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول"}</Text>}
          </Pressable>
          <Pressable onPress={()=>setMode(mode === "signup" ? "signin" : "signup")} style={s.switch}>
            <Text style={s.switchText}>{mode === "signup" ? "لديك حساب بالفعل؟ تسجيل الدخول" : "ليس لديك حساب؟ أنشئ حساباً"}</Text>
          </Pressable>
        </View>
        <View style={s.privacy}><Ionicons name="shield-checkmark-outline" size={17} color="#159A83"/><Text style={s.privacyText}>لا نطلب بيانات مصرفية لإنشاء الحساب.</Text></View>
      </View>
    </KeyboardAvoidingView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F5F7FB",justifyContent:"center"},content:{padding:24},logo:{alignItems:"center",marginBottom:28},logoText:{fontSize:39,fontWeight:"900",color:"#172033",letterSpacing:1},kicker:{fontSize:12,color:"#5B5CE2",textAlign:"center"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"center",marginTop:9},subtitle:{fontSize:13,color:"#778198",textAlign:"center",lineHeight:22,marginTop:9},form:{backgroundColor:"#FFF",borderRadius:22,padding:19,marginTop:27,borderWidth:1,borderColor:"#E9ECF3"},label:{fontSize:12,fontWeight:"700",color:"#344054",textAlign:"right",marginBottom:8,marginTop:8},input:{height:49,borderWidth:1,borderColor:"#E8EBF2",borderRadius:12,paddingHorizontal:13,color:"#172033",textAlign:"right",marginBottom:10},primary:{height:50,backgroundColor:"#5B5CE2",borderRadius:13,alignItems:"center",justifyContent:"center",marginTop:12},primaryText:{color:"#FFF",fontSize:14,fontWeight:"800"},switch:{padding:14,alignItems:"center"},switchText:{fontSize:12,color:"#5B5CE2",fontWeight:"700"},privacy:{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:7,marginTop:18},privacyText:{fontSize:11,color:"#778198"}
});
