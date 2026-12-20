import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

const ink = "#172033";
const muted = "#778198";
const purple = "#5B5CE2";

function Metric({ icon, label, value, tint, bg }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; tint: string; bg: string }) {
  return <View style={s.metric}><View style={[s.metricIcon,{backgroundColor:bg}]}><Ionicons name={icon} size={19} color={tint}/></View><Text style={s.metricValue}>{value}</Text><Text style={s.metricLabel}>{label}</Text></View>;
}
function Quick({icon,title,sub}:{icon:keyof typeof Ionicons.glyphMap;title:string;sub:string}) {
  return <Pressable style={s.quick}><Ionicons name={icon} size={22} color={purple}/><Text style={s.quickTitle}>{title}</Text><Text style={s.quickSub}>{sub}</Text></Pressable>;
}
export default function HomeScreen() {
 return <ScrollView style={s.page} contentContainerStyle={s.content}>
  <View style={s.top}><View><Text style={s.eyebrow}>مساحة واحدة لكل حياتك</Text><Text style={s.brand}>KIVO<Text style={{color:purple}}>.</Text></Text></View><View style={s.bell}><Ionicons name="notifications-outline" size={21} color={ink}/></View></View>
  <View style={s.hero}><Text style={s.heroEyebrow}>مساحتك الذكية تبدأ هنا</Text><Text style={s.heroTitle}>رتّب أفكارك.{"\n"}أنجز أهدافك.</Text><Text style={s.heroBody}>KIVO يجمع مهامك ومشاريعك وأموالك في مكان واحد.</Text><Pressable style={s.ai}><Ionicons name="sparkles" size={17} color="#FFF"/><Text style={s.aiText}>مساعد KIVO الذكي</Text><Ionicons name="arrow-back" size={17} color="#FFF"/></Pressable></View>
  <View style={s.sectionRow}><Text style={s.section}>نظرة عامة</Text><Text style={s.muted}>اليوم</Text></View>
  <View style={s.metrics}><Metric icon="checkbox-outline" label="المهام المفتوحة" value="0" tint="#5B5CE2" bg="#EEEEFF"/><Metric icon="layers-outline" label="المشاريع النشطة" value="0" tint="#159A83" bg="#E5F7F2"/><Metric icon="wallet-outline" label="المعاملات" value="0" tint="#D58A32" bg="#FFF3E3"/></View>
  <Text style={s.section}>الوصول السريع</Text><View style={s.grid}><Quick icon="add-circle-outline" title="مهمة جديدة" sub="سجّل ما تريد إنجازه"/><Quick icon="folder-open-outline" title="مشروع جديد" sub="حوّل فكرتك إلى خطة"/><Quick icon="receipt-outline" title="أضف مصروفاً" sub="تابع أموالك بوضوح"/><Quick icon="sparkles-outline" title="اسأل KIVO" sub="مساعدك في مكان واحد"/></View>
  <Text style={s.section}>مساحتك اليوم</Text><View style={s.empty}><Ionicons name="compass-outline" size={28} color={purple}/><Text style={s.emptyTitle}>كل شيء يبدأ بخطوة</Text><Text style={s.emptyText}>أضف أول مهمة أو مشروع، وساعد نفسك على تنظيم يومك ومتابعة تقدمك.</Text></View>
  <Text style={s.footer}>KIVO · One App. Your Entire Life.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F5F7FB"},content:{paddingHorizontal:20,paddingTop:18,paddingBottom:30},
 top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:20},eyebrow:{color:muted,fontSize:11,textAlign:"right"},brand:{color:ink,fontSize:29,fontWeight:"900",letterSpacing:1},bell:{width:43,height:43,borderRadius:15,backgroundColor:"#FFF",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#EAEDF4"},
 hero:{backgroundColor:"#171D35",borderRadius:25,padding:22,marginBottom:25},heroEyebrow:{color:"#BFC2FF",fontSize:12,textAlign:"right",marginBottom:10},heroTitle:{color:"#FFF",fontSize:30,fontWeight:"800",lineHeight:39,textAlign:"right"},heroBody:{color:"#C2C8D9",fontSize:13,lineHeight:22,textAlign:"right",marginTop:9,marginBottom:18},ai:{backgroundColor:purple,borderRadius:13,minHeight:46,paddingHorizontal:14,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},aiText:{color:"#FFF",fontSize:13,fontWeight:"700"},
 sectionRow:{flexDirection:"row",justifyContent:"space-between"},section:{color:ink,fontSize:17,fontWeight:"800",textAlign:"right",marginBottom:12},muted:{color:muted,fontSize:11},metrics:{flexDirection:"row",gap:9,marginBottom:25},metric:{flex:1,backgroundColor:"#FFF",borderRadius:17,padding:12,borderWidth:1,borderColor:"#ECEFF5",alignItems:"flex-end"},metricIcon:{width:34,height:34,borderRadius:11,alignItems:"center",justifyContent:"center",marginBottom:10},metricValue:{color:ink,fontSize:22,fontWeight:"800"},metricLabel:{color:muted,fontSize:10,marginTop:3,textAlign:"right"},
 grid:{flexDirection:"row",flexWrap:"wrap",gap:10,marginBottom:24},quick:{width:"48%",flexGrow:1,backgroundColor:"#FFF",borderRadius:17,borderWidth:1,borderColor:"#ECEFF5",padding:14,minHeight:112,alignItems:"flex-end"},quickTitle:{color:ink,fontWeight:"800",fontSize:13,marginTop:10},quickSub:{color:muted,fontSize:10,marginTop:4,textAlign:"right"},empty:{backgroundColor:"#FFF",borderRadius:19,borderWidth:1,borderColor:"#ECEFF5",padding:20,alignItems:"center"},emptyTitle:{color:ink,fontSize:15,fontWeight:"800",marginTop:10},emptyText:{color:muted,fontSize:12,lineHeight:20,textAlign:"center",marginTop:6},footer:{color:"#A2A9B8",textAlign:"center",fontSize:10,marginTop:24}
});