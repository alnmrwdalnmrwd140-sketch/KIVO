import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";

const ink = "#172033";
const muted = "#78839A";
const purple = "#625CF6";

function Metric({ icon, label, value, tint, bg, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; tint: string; bg: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={s.metric}><View style={[s.metricIcon,{backgroundColor:bg}]}><Ionicons name={icon} size={19} color={tint}/></View><Text style={s.metricValue}>{value}</Text><Text style={s.metricLabel}>{label}</Text></Pressable>;
}
function Quick({icon,title,sub,onPress,tint=purple}:{icon:keyof typeof Ionicons.glyphMap;title:string;sub:string;onPress:()=>void;tint?:string}) {
  return <Pressable onPress={onPress} style={({pressed})=>[s.quick,pressed&&s.pressed]}><View style={[s.quickIcon,{backgroundColor:tint+"16"}]}><Ionicons name={icon} size={21} color={tint}/></View><Text style={s.quickTitle}>{title}</Text><Text style={s.quickSub}>{sub}</Text><Ionicons name="arrow-back" size={15} color="#A0A8B8" style={s.quickArrow}/></Pressable>;
}
export default function HomeScreen() {
 const [counts,setCounts]=useState({tasks:0,projects:0,entries:0});
 const [loading,setLoading]=useState(true);
 const [firstName,setFirstName]=useState("مرحباً");
 const [today]=useState(()=>new Intl.DateTimeFormat("ar", {weekday:"long",day:"numeric",month:"long"}).format(new Date()));

 const loadOverview=useCallback(async()=>{
   const {data:userData}=await supabase.auth.getUser();
   if(!userData.user){setLoading(false);return;}
   const [tasks,projects,entries]=await Promise.all([
     supabase.from("tasks").select("id",{count:"exact",head:true}).eq("user_id",userData.user.id).eq("is_done",false),
     supabase.from("projects").select("id",{count:"exact",head:true}).eq("user_id",userData.user.id),
     supabase.from("finance_entries").select("id",{count:"exact",head:true}).eq("user_id",userData.user.id)
   ]);
   setCounts({tasks:tasks.count??0,projects:projects.count??0,entries:entries.count??0});
   setFirstName(userData.user.email?.split("@")[0] || "مرحباً");
   setLoading(false);
 },[]);
 useFocusEffect(useCallback(()=>{void loadOverview();},[loadOverview]));

 return <ScrollView style={s.page} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
  <View style={s.top}>
   <View style={s.brandWrap}><Text style={s.eyebrow}>مساحة واحدة لكل حياتك</Text><Text style={s.brand}>KIVO<Text style={{color:purple}}>.</Text></Text></View>
   <Pressable style={s.avatar} onPress={()=>router.push("/(tabs)/settings")}><Ionicons name="person-outline" size={21} color={ink}/></Pressable>
  </View>
  <View style={s.greeting}><Text style={s.greetSmall}>{today}</Text><Text style={s.greetTitle}>أهلاً، {firstName} 👋</Text><Text style={s.greetSub}>هذه مساحتك. لنرتّب أولوياتك ونحوّل خططك إلى إنجاز.</Text></View>
  <View style={s.hero}>
   <View style={s.heroTop}><View style={s.liveDot}/><Text style={s.heroEyebrow}>مساحة عملك الشخصية</Text><Ionicons name="sparkles" size={18} color="#B9B8FF"/></View>
   <Text style={s.heroTitle}>فكّر بوضوح.{"\n"}أنجز أكثر.</Text>
   <Text style={s.heroBody}>كل ما تحتاجه لإدارة يومك ومشاريعك وأموالك، في تجربة واحدة.</Text>
   <Pressable style={s.heroButton} onPress={()=>router.push("/(tabs)/tasks")}><Text style={s.heroButtonText}>ابدأ بتنظيم يومك</Text><Ionicons name="arrow-back" size={17} color="#211F52"/></Pressable>
   <View style={s.heroOrb}/>
  </View>
  <View style={s.sectionRow}><Text style={s.section}>نظرة عامة</Text><View style={s.todayPill}><View style={s.todayDot}/><Text style={s.todayText}>مباشر</Text></View></View>
  <View style={s.metrics}>
   <Metric icon="checkbox-outline" label="مهام مفتوحة" value={loading?"—":String(counts.tasks)} tint="#625CF6" bg="#EFEEFF" onPress={()=>router.push("/(tabs)/tasks")}/>
   <Metric icon="layers-outline" label="المشاريع" value={loading?"—":String(counts.projects)} tint="#159A83" bg="#E7F7F2" onPress={()=>router.push("/(tabs)/projects")}/>
   <Metric icon="wallet-outline" label="السجلات المالية" value={loading?"—":String(counts.entries)} tint="#D58A32" bg="#FFF3E3" onPress={()=>router.push("/(tabs)/finance")}/>
  </View>
  {loading&&<View style={s.loading}><ActivityIndicator color={purple}/><Text style={s.loadingText}>نحدّث بيانات مساحتك...</Text></View>}
  <View style={s.sectionRow}><Text style={s.section}>اختصاراتك</Text><Text style={s.sectionHint}>وصول سريع</Text></View>
  <View style={s.grid}>
   <Quick icon="add-circle-outline" title="مهمة جديدة" sub="أضف خطوة إلى يومك" onPress={()=>router.push("/(tabs)/tasks")}/>
   <Quick icon="folder-open-outline" title="مشروع جديد" sub="ابدأ بتنظيم فكرة" onPress={()=>router.push("/(tabs)/projects")} tint="#159A83"/>
   <Quick icon="wallet-outline" title="سجل مالي" sub="تابع الوارد والصادر" onPress={()=>router.push("/(tabs)/finance")} tint="#D58A32"/>
   <Quick icon="settings-outline" title="تخصيص KIVO" sub="إعدادات حسابك" onPress={()=>router.push("/(tabs)/settings")} tint="#3D8BC9"/>
  </View>
  <View style={s.sectionRow}><Text style={s.section}>مصمّم حولك</Text><Ionicons name="shield-checkmark-outline" size={17} color="#159A83"/></View>
  <View style={s.trustCard}><View style={s.trustIcon}><Ionicons name="lock-closed" size={18} color="#159A83"/></View><View style={s.trustCopy}><Text style={s.trustTitle}>مساحتك خاصة بك</Text><Text style={s.trustText}>بياناتك مرتبطة بحسابك، وتُحمى بسياسات وصول منفصلة لكل مستخدم.</Text></View></View>
  <Text style={s.footer}>KIVO  ·  ONE APP. YOUR ENTIRE LIFE.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F6F7FB"},content:{paddingHorizontal:20,paddingTop:15,paddingBottom:35},
 top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:20},brandWrap:{alignItems:"flex-end"},eyebrow:{color:muted,fontSize:10,textAlign:"right",letterSpacing:.3},brand:{color:ink,fontSize:27,fontWeight:"900",letterSpacing:1},avatar:{width:44,height:44,borderRadius:16,backgroundColor:"#FFF",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#E9ECF3"},
 greeting:{alignItems:"flex-end",marginBottom:18},greetSmall:{color:muted,fontSize:11},greetTitle:{color:ink,fontSize:22,fontWeight:"900",textAlign:"right",marginTop:5},greetSub:{color:muted,fontSize:12,textAlign:"right",lineHeight:20,marginTop:5},
 hero:{backgroundColor:"#171B35",borderRadius:25,padding:21,marginBottom:24,overflow:"hidden"},heroTop:{flexDirection:"row",alignItems:"center",justifyContent:"flex-end",gap:8},liveDot:{width:7,height:7,borderRadius:4,backgroundColor:"#61D7B0"},heroEyebrow:{color:"#C6C7F8",fontSize:11},heroTitle:{color:"#FFF",fontSize:29,fontWeight:"900",lineHeight:38,textAlign:"right",marginTop:16},heroBody:{color:"#C5C9D9",fontSize:12,lineHeight:21,textAlign:"right",marginTop:7,maxWidth:"92%",alignSelf:"flex-end"},heroButton:{backgroundColor:"#B9B6FF",borderRadius:13,minHeight:45,paddingHorizontal:15,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10,alignSelf:"flex-end",marginTop:17},heroButtonText:{color:"#211F52",fontSize:12,fontWeight:"900"},heroOrb:{position:"absolute",width:150,height:150,borderRadius:75,borderWidth:1,borderColor:"#FFFFFF12",left:-60,bottom:-85},
 sectionRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},section:{color:ink,fontSize:15,fontWeight:"900",textAlign:"right"},sectionHint:{color:muted,fontSize:10},todayPill:{backgroundColor:"#E7F7F2",paddingHorizontal:9,paddingVertical:5,borderRadius:20,flexDirection:"row",alignItems:"center",gap:5},todayDot:{width:6,height:6,borderRadius:3,backgroundColor:"#159A83"},todayText:{color:"#159A83",fontSize:10,fontWeight:"800"},
 metrics:{flexDirection:"row",gap:9,marginBottom:13},metric:{flex:1,backgroundColor:"#FFF",borderRadius:17,padding:12,borderWidth:1,borderColor:"#ECEFF5",alignItems:"flex-end",minHeight:104},metricIcon:{width:33,height:33,borderRadius:11,alignItems:"center",justifyContent:"center",marginBottom:9},metricValue:{color:ink,fontSize:21,fontWeight:"900"},metricLabel:{color:muted,fontSize:9,marginTop:4,textAlign:"right"},
 loading:{flexDirection:"row",justifyContent:"center",alignItems:"center",gap:8,marginBottom:16},loadingText:{fontSize:10,color:muted},
 grid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:24},quick:{width:"47%",flexGrow:1,backgroundColor:"#FFF",borderRadius:17,borderWidth:1,borderColor:"#ECEFF5",padding:13,minHeight:119,alignItems:"flex-end"},pressed:{opacity:.78,transform:[{scale:.985}]},quickIcon:{width:37,height:37,borderRadius:12,alignItems:"center",justifyContent:"center"},quickTitle:{color:ink,fontWeight:"900",fontSize:12,marginTop:9},quickSub:{color:muted,fontSize:10,marginTop:4,textAlign:"right"},quickArrow:{position:"absolute",left:13,bottom:14},
 trustCard:{backgroundColor:"#EAF7F2",borderRadius:17,padding:15,flexDirection:"row",alignItems:"center",gap:12},trustIcon:{width:38,height:38,borderRadius:12,backgroundColor:"#D7F0E7",alignItems:"center",justifyContent:"center"},trustCopy:{flex:1},trustTitle:{color:"#226B57",fontSize:12,fontWeight:"900",textAlign:"right"},trustText:{color:"#568675",fontSize:10,lineHeight:17,textAlign:"right",marginTop:4},footer:{color:"#A2A9B8",textAlign:"center",fontSize:9,marginTop:23,letterSpacing:1}
});
