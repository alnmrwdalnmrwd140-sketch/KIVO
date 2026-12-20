import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

function readOAuthTokens(url: string) {
  const parsed = new URL(url);
  const query = new URLSearchParams(parsed.search);
  const hash = new URLSearchParams(parsed.hash.startsWith("#") ? parsed.hash.slice(1) : parsed.hash);
  const get = (key: string) => query.get(key) ?? hash.get(key);
  return {
    accessToken: get("access_token"),
    refreshToken: get("refresh_token"),
    error: get("error_description") ?? get("error"),
  };
}

export default function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert("الإعداد غير مكتمل", "تعذر الاتصال بخدمة الحسابات. تحقق من إعدادات التطبيق.");
      return;
    }
    setGoogleBusy(true);
    try {
      const redirectTo = "kivo://google-auth";
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
      if (!data.url) throw new Error("لم يتم إنشاء رابط تسجيل الدخول من Google.");

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo, {
        showInRecents: true,
      });
      if (result.type === "cancel" || result.type === "dismiss") return;
      if (result.type !== "success" || !result.url) {
        throw new Error("لم تكتمل العودة من صفحة Google. حاول مرة أخرى.");
      }

      const tokens = readOAuthTokens(result.url);
      if (tokens.error) throw new Error(tokens.error);
      if (!tokens.accessToken || !tokens.refreshToken) {
        throw new Error("لم نستلم رموز جلسة الدخول من Supabase. تحقق من إعداد OAuth وإعادة التوجيه.");
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      });
      if (sessionError) throw sessionError;
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "تعذر تسجيل الدخول عبر Google",
        error instanceof Error ? error.message : "حدث خطأ غير متوقع."
      );
    } finally {
      setGoogleBusy(false);
    }
  };

  const submit = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert("الإعداد غير مكتمل", "تعذر الاتصال بخدمة الحسابات. تحقق من إعدادات التطبيق.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8) {
      Alert.alert("تحقق من البيانات", "أدخل بريداً إلكترونياً صحيحاً وكلمة مرور من 8 أحرف على الأقل.");
      return;
    }
    setBusy(true);
    try {
      const result = mode === "signup"
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        Alert.alert("تحقق من بريدك", "أرسلنا رسالة تأكيد إذا كان تأكيد البريد مفعّلاً. أكمل التأكيد ثم سجّل الدخول.");
      } else {
        router.replace("/(tabs)");
      }
    } catch (error) {
      Alert.alert("تعذر إكمال العملية", error instanceof Error ? error.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  };

  const anyBusy = busy || googleBusy;

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.topLine}><View style={s.securePill}><View style={s.secureDot}/><Text style={s.secureText}>مساحة خاصة وآمنة</Text><Ionicons name="shield-checkmark-outline" size={14} color="#9C9BFF"/></View></View>
        <View style={s.brandArea}>
          <View style={s.logoMark}><Ionicons name="aperture" size={31} color="#C6C4FF"/></View>
          <Text style={s.logoText}>KIVO<Text style={{color:"#8C87FF"}}>.</Text></Text>
          <Text style={s.tagline}>ONE APP. YOUR ENTIRE LIFE.</Text>
        </View>
        <View style={s.intro}>
          <Text style={s.kicker}>{mode === "signup" ? "ابدأ مساحتك الجديدة" : "سعداء بعودتك"}</Text>
          <Text style={s.title}>{mode === "signup" ? "كل يوم يبدأ من هنا." : "تابع من حيث توقفت."}</Text>
          <Text style={s.subtitle}>مهامك، مشاريعك، وأموالك. منظمة في مكان واحد، وتحت سيطرتك.</Text>
        </View>
        <View style={s.form}>
          <Text style={s.label}>البريد الإلكتروني</Text>
          <View style={s.inputWrap}><Ionicons name="mail-outline" size={18} color="#8C94A8"/><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="name@example.com" placeholderTextColor="#A4AABB" style={s.input}/></View>
          <Text style={s.label}>كلمة المرور</Text>
          <View style={s.inputWrap}><Pressable onPress={()=>setShowPassword(v=>!v)} hitSlop={8}><Ionicons name={showPassword?"eye-off-outline":"eye-outline"} size={19} color="#8C94A8"/></Pressable><TextInput value={password} onChangeText={setPassword} secureTextEntry={!showPassword} placeholder="8 أحرف على الأقل" placeholderTextColor="#A4AABB" style={s.input}/><Ionicons name="lock-closed-outline" size={18} color="#8C94A8"/></View>
          <Pressable disabled={anyBusy} onPress={submit} style={({pressed})=>[s.primary,(anyBusy||pressed)&&s.primaryDim]}>{busy?<ActivityIndicator color="#FFF"/>:<><Text style={s.primaryText}>{mode === "signup" ? "إنشاء حساب KIVO" : "تسجيل الدخول"}</Text><Ionicons name="arrow-back" size={18} color="#FFF"/></>}</Pressable>
          <View style={s.separator}><View style={s.separatorLine}/><Text style={s.separatorText}>أو</Text><View style={s.separatorLine}/></View>
          <Pressable disabled={anyBusy} onPress={signInWithGoogle} style={({pressed})=>[s.googleButton,(anyBusy||pressed)&&s.primaryDim]}>
            {googleBusy ? <ActivityIndicator color="#344054"/> : <><Text style={s.googleG}>G</Text><Text style={s.googleText}>المتابعة باستخدام Google</Text></>}
          </Pressable>
          <Pressable disabled={anyBusy} onPress={()=>setMode(mode === "signup" ? "signin" : "signup")} style={s.switch}><Text style={s.switchText}>{mode === "signup" ? "لديك حساب بالفعل؟" : "مستخدم جديد؟"} <Text style={s.switchStrong}>{mode === "signup" ? "سجّل الدخول" : "أنشئ حساباً"}</Text></Text></Pressable>
        </View>
        <View style={s.bottom}><Ionicons name="lock-closed" size={13} color="#159A83"/><Text style={s.bottomText}>لا نطلب بيانات مصرفية لإنشاء الحساب. بياناتك محمية بصلاحيات خاصة بحسابك.</Text></View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F6F7FB"},scroll:{flexGrow:1,paddingHorizontal:23,paddingTop:23,paddingBottom:30},
 topLine:{alignItems:"flex-end"},securePill:{flexDirection:"row",alignItems:"center",gap:6,backgroundColor:"#E9F6F1",paddingHorizontal:11,paddingVertical:7,borderRadius:20},secureDot:{width:6,height:6,borderRadius:3,backgroundColor:"#159A83"},secureText:{fontSize:10,color:"#367765",fontWeight:"700"},
 brandArea:{alignItems:"center",marginTop:24,marginBottom:29},logoMark:{width:62,height:62,borderRadius:21,backgroundColor:"#1A1E3A",alignItems:"center",justifyContent:"center",marginBottom:9},logoText:{fontSize:36,fontWeight:"900",color:"#172033",letterSpacing:1},tagline:{fontSize:9,color:"#929AAF",letterSpacing:2,marginTop:1},
 intro:{alignItems:"flex-end"},kicker:{fontSize:11,color:"#625CF6",fontWeight:"800"},title:{fontSize:26,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:7},subtitle:{fontSize:12,color:"#78839A",textAlign:"right",lineHeight:20,marginTop:7},
 form:{backgroundColor:"#FFF",borderRadius:22,padding:18,marginTop:22,borderWidth:1,borderColor:"#E9ECF3",shadowColor:"#1D2440",shadowOpacity:.04,shadowRadius:15,shadowOffset:{width:0,height:7},elevation:2},label:{fontSize:11,fontWeight:"800",color:"#344054",textAlign:"right",marginBottom:8,marginTop:7},inputWrap:{height:50,borderWidth:1,borderColor:"#E8EBF2",borderRadius:13,paddingHorizontal:13,flexDirection:"row",alignItems:"center",gap:10,marginBottom:10,backgroundColor:"#FBFCFE"},input:{flex:1,color:"#172033",fontSize:13,textAlign:"right"},
 primary:{height:51,backgroundColor:"#625CF6",borderRadius:14,alignItems:"center",justifyContent:"center",flexDirection:"row",gap:10,marginTop:13},primaryDim:{opacity:.72},primaryText:{color:"#FFF",fontSize:13,fontWeight:"900"},
 separator:{flexDirection:"row",alignItems:"center",gap:12,marginVertical:15},separatorLine:{height:1,backgroundColor:"#E9ECF3",flex:1},separatorText:{fontSize:11,color:"#9AA2B2",fontWeight:"700"},
 googleButton:{height:50,backgroundColor:"#FFF",borderRadius:14,borderWidth:1,borderColor:"#E4E7EE",alignItems:"center",justifyContent:"center",flexDirection:"row",gap:11},googleG:{fontSize:19,fontWeight:"900",color:"#4285F4"},googleText:{fontSize:12,fontWeight:"800",color:"#344054"},
 switch:{padding:15,alignItems:"center"},switchText:{fontSize:11,color:"#78839A"},switchStrong:{color:"#625CF6",fontWeight:"900"},
 bottom:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:7,marginTop:18},bottomText:{fontSize:10,color:"#78839A",textAlign:"center",flexShrink:1,lineHeight:17}
});
