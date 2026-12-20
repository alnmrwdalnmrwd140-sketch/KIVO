import { useEffect, useState } from "react";
import { Alert, ActivityIndicator, StyleSheet, Text, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

const items:[keyof typeof Ionicons.glyphMap,string,string][]=[["person-circle-outline","الحساب","إدارة ملفك الشخصي"],["language-outline","اللغة","العربية · English"],["lock-closed-outline","الخصوصية والأمان","تحكم ببياناتك"],["help-circle-outline","المساعدة","الدعم والأسئلة الشائعة"],["information-circle-outline","حول KIVO","الإصدار 1.0.0"]];
export default function SettingsScreen(){
 const [busy,setBusy]=useState(false);
 const [email,setEmail]=useState<string|null>(null);
 useEffect(()=>{ if(isSupabaseConfigured) supabase.auth.getUser().then(({data})=>setEmail(data.user?.email??null)); },[]);
 const logout=async()=>{setBusy(true);const {error}=await supabase.auth.signOut();setBusy(false);if(error)Alert.alert("تعذر تسجيل الخروج",error.message);else router.replace("/auth");};
 return <View style={s.page}><Text style={s.kicker}>تحكّم بمساحتك</Text><Text style={s.title}>الإعدادات</Text>
 <Pressable onPress={()=>{if(!email) router.push("/auth");}} style={s.account}><View style={s.avatar}><Ionicons name="person" size={24} color="#5B5CE2"/></View><View style={{flex:1}}><Text style={s.name}>الحساب وتسجيل الدخول</Text><Text style={s.email}>{email??(isSupabaseConfigured?"إدارة حسابك":"لم يتم ربط الحساب بعد")}</Text></View><Ionicons name="chevron-back" size={18} color="#8B93A7"/></Pressable>
 <View style={s.profile}><View style={s.avatar}><Ionicons name="person" size={24} color="#5B5CE2"/></View><View style={{flex:1}}><Text style={s.name}>مساحتك الشخصية</Text><Text style={s.email}>أهلاً بك في KIVO</Text></View></View>
 {items.map(([icon,title,desc])=><View key={title} style={s.item}><Ionicons name={icon} size={21} color="#5B5CE2"/><View style={{flex:1}}><Text style={s.itemTitle}>{title}</Text><Text style={s.desc}>{desc}</Text></View><Ionicons name="chevron-back" size={17} color="#A0A7B5"/></View>)}
 {isSupabaseConfigured&&email&&<Pressable disabled={busy} onPress={logout} style={s.logout}>{busy?<ActivityIndicator color="#C34242"/>:<><Ionicons name="log-out-outline" size={20} color="#C34242"/><Text style={s.logoutText}>تسجيل الخروج</Text></>}</Pressable>}
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#F5F7FB",padding:20,paddingTop:28},kicker:{color:"#5B5CE2",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5,marginBottom:23},account:{backgroundColor:"#EEEEFF",borderRadius:16,padding:15,flexDirection:"row",alignItems:"center",gap:13,marginBottom:12},profile:{backgroundColor:"#FFF",borderRadius:18,padding:17,flexDirection:"row",alignItems:"center",gap:13,marginBottom:18},avatar:{width:47,height:47,borderRadius:16,backgroundColor:"#EEEEFF",alignItems:"center",justifyContent:"center"},name:{fontSize:14,fontWeight:"800",color:"#172033",textAlign:"right"},email:{fontSize:11,color:"#778198",textAlign:"right",marginTop:4},item:{backgroundColor:"#FFF",borderRadius:14,padding:16,flexDirection:"row",alignItems:"center",gap:13,marginBottom:9},itemTitle:{fontSize:13,fontWeight:"700",color:"#172033",textAlign:"right"},desc:{fontSize:10,color:"#8B93A7",textAlign:"right",marginTop:4},logout:{backgroundColor:"#FFF0F0",borderRadius:14,padding:15,marginTop:10,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:9},logoutText:{color:"#C34242",fontWeight:"800",fontSize:13}});
