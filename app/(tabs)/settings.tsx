import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

export default function SettingsScreen() {
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  const logout = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) Alert.alert("تعذر تسجيل الخروج", error.message);
    else router.replace("/auth");
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>مساحتك، تحت سيطرتك</Text>
      <Text style={s.title}>الإعدادات</Text>

      <View style={s.hero}>
        <View style={s.heroTop}>
          <View style={s.avatar}><Ionicons name="person" size={27} color="#FFFFFF" /></View>
          <View style={s.heroCopy}>
            <Text style={s.heroEyebrow}>حساب KIVO</Text>
            <Text style={s.heroTitle}>{email ? "مرحباً بعودتك" : "مرحباً بك"}</Text>
            <Text style={s.heroEmail}>{email ?? "سجّل الدخول لمزامنة بياناتك"}</Text>
          </View>
        </View>
        <View style={s.heroDivider} />
        <View style={s.statusRow}>
          <View style={s.statusDot} />
          <Text style={s.statusText}>{email ? "الحساب متصل" : "لم يتم تسجيل الدخول"}</Text>
          <Text style={s.version}>الإصدار 1.0.0</Text>
        </View>
      </View>

      <Text style={s.sectionTitle}>الحساب والبيانات</Text>
      <Pressable onPress={() => { if (!email) router.push("/auth"); }} style={s.settingCard}>
        <View style={s.settingIcon}><Ionicons name="person-circle-outline" size={22} color="#5B5CE2" /></View>
        <View style={s.settingCopy}>
          <Text style={s.settingTitle}>الحساب وتسجيل الدخول</Text>
          <Text style={s.settingDesc}>{email ? "تم تسجيل الدخول بهذا البريد الإلكتروني" : "افتح صفحة تسجيل الدخول أو أنشئ حساباً"}</Text>
        </View>
        <Ionicons name="chevron-back" size={18} color="#929AAF" />
      </Pressable>

      <View style={s.settingCard}>
        <View style={[s.settingIcon, { backgroundColor: "#E8F6F1" }]}><Ionicons name="shield-checkmark-outline" size={22} color="#159A83" /></View>
        <View style={s.settingCopy}>
          <Text style={s.settingTitle}>خصوصية بياناتك</Text>
          <Text style={s.settingDesc}>بيانات المهام والمشاريع والمال محمية بسياسات الوصول الخاصة بحسابك.</Text>
        </View>
        <Ionicons name="lock-closed-outline" size={17} color="#159A83" />
      </View>

      <Text style={s.sectionTitle}>عن التطبيق</Text>
      <View style={s.aboutCard}>
        <View style={s.brandMark}><Ionicons name="apps" size={25} color="#FFFFFF" /></View>
        <View style={s.aboutCopy}>
          <Text style={s.aboutTitle}>KIVO</Text>
          <Text style={s.aboutDesc}>مساحتك الشخصية لإدارة المهام والمشاريع ومتابعة أموالك في مكان واحد.</Text>
        </View>
      </View>

      <View style={s.note}>
        <Ionicons name="information-circle-outline" size={19} color="#7B83A0" />
        <Text style={s.noteText}>بعض الميزات مثل تغيير اللغة والنسخ الاحتياطي المتقدم ستضاف في تحديثات لاحقة. لا نعرضها كخيارات مفعّلة قبل تجهيزها.</Text>
      </View>

      {isSupabaseConfigured && email && (
        <Pressable disabled={busy} onPress={logout} style={[s.logout, busy && { opacity: 0.6 }]}>
          {busy ? <ActivityIndicator color="#C34242" /> : <><Ionicons name="log-out-outline" size={20} color="#C34242" /><Text style={s.logoutText}>تسجيل الخروج</Text></>}
        </Pressable>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F5F7FB" },
  content: { padding: 20, paddingTop: 28, paddingBottom: 42 },
  kicker: { color: "#5B5CE2", fontSize: 12, textAlign: "right" },
  title: { fontSize: 29, fontWeight: "900", color: "#172033", textAlign: "right", marginTop: 5, marginBottom: 21 },
  hero: { backgroundColor: "#202344", borderRadius: 22, padding: 19, marginBottom: 25 },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 13 },
  avatar: { width: 53, height: 53, borderRadius: 18, backgroundColor: "#5B5CE2", alignItems: "center", justifyContent: "center" },
  heroCopy: { flex: 1, alignItems: "flex-end" },
  heroEyebrow: { color: "#B9BCE0", fontSize: 11 },
  heroTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "900", marginTop: 3 },
  heroEmail: { color: "#D0D2E7", fontSize: 11, marginTop: 4, textAlign: "right" },
  heroDivider: { height: 1, backgroundColor: "#414465", marginVertical: 16 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#4BD0A5" },
  statusText: { color: "#D5D7E9", fontSize: 11, flex: 1 },
  version: { color: "#AEB2D0", fontSize: 10 },
  sectionTitle: { color: "#172033", fontSize: 14, fontWeight: "900", textAlign: "right", marginBottom: 11, marginTop: 3 },
  settingCard: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 15, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 9 },
  settingIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#EEEEFF", alignItems: "center", justifyContent: "center" },
  settingCopy: { flex: 1, alignItems: "flex-end" },
  settingTitle: { color: "#172033", fontSize: 13, fontWeight: "800", textAlign: "right" },
  settingDesc: { color: "#8991A5", fontSize: 10, lineHeight: 16, marginTop: 4, textAlign: "right" },
  aboutCard: { backgroundColor: "#FFFFFF", borderRadius: 17, padding: 16, flexDirection: "row", alignItems: "center", gap: 13 },
  brandMark: { width: 47, height: 47, borderRadius: 15, backgroundColor: "#5B5CE2", alignItems: "center", justifyContent: "center" },
  aboutCopy: { flex: 1, alignItems: "flex-end" },
  aboutTitle: { color: "#172033", fontSize: 15, fontWeight: "900" },
  aboutDesc: { color: "#8991A5", fontSize: 11, lineHeight: 18, marginTop: 4, textAlign: "right" },
  note: { flexDirection: "row", gap: 9, alignItems: "flex-start", marginTop: 14, padding: 13, backgroundColor: "#ECEFF5", borderRadius: 13 },
  noteText: { flex: 1, color: "#737D94", fontSize: 10, lineHeight: 17, textAlign: "right" },
  logout: { backgroundColor: "#FFF0F0", borderRadius: 14, padding: 15, marginTop: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
  logoutText: { color: "#C34242", fontWeight: "800", fontSize: 13 },
});
