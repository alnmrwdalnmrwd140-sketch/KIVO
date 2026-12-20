import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/database";

type Entry = Tables<"finance_entries">;
type EntryType = "income" | "expense";

export default function FinanceScreen() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [entryType, setEntryType] = useState<EntryType>("expense");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadEntries = useCallback(async () => {
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
      setLoading(false);
      return;
    }
    const { data, error: queryError } = await supabase
      .from("finance_entries")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false });
    if (queryError) setError("تعذر تحميل السجلات المالية. تحقق من الاتصال ثم أعد المحاولة.");
    else setEntries(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void loadEntries(); }, [loadEntries]);

  const totals = useMemo(() => {
    const groups: Record<string, { income: number; expense: number }> = {};
    for (const item of entries) {
      const code = item.currency_code.trim().toUpperCase();
      if (!groups[code]) groups[code] = { income: 0, expense: 0 };
      if (item.entry_type === "income") groups[code].income += Number(item.amount);
      else groups[code].expense += Number(item.amount);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [entries]);

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setCurrency("USD");
    setEntryType("expense");
    setEditingId(null);
  };

  const save = async () => {
    const parsedAmount = Number(amount.replace(",", "."));
    const cleanDescription = description.trim();
    const cleanCurrency = currency.trim().toUpperCase();
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("أدخل مبلغاً صحيحاً أكبر من صفر.");
      return;
    }
    if (!cleanDescription) {
      setError("اكتب وصفاً للسجل المالي.");
      return;
    }
    if (!/^[A-Z]{3}$/.test(cleanCurrency)) {
      setError("رمز العملة يجب أن يتكون من 3 أحرف، مثل USD أو GBP أو EUR.");
      return;
    }
    setSaving(true);
    setError("");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError("يجب تسجيل الدخول لحفظ السجل.");
      setSaving(false);
      return;
    }

    if (editingId) {
      const { data, error: updateError } = await supabase
        .from("finance_entries")
        .update({ amount: parsedAmount, description: cleanDescription, currency_code: cleanCurrency, entry_type: entryType })
        .eq("id", editingId)
        .select("*")
        .single();
      if (updateError) setError("تعذر تعديل السجل المالي.");
      else {
        setEntries(current => current.map(item => item.id === editingId ? data : item));
        resetForm();
      }
    } else {
      const { data, error: insertError } = await supabase
        .from("finance_entries")
        .insert({ amount: parsedAmount, description: cleanDescription, currency_code: cleanCurrency, entry_type: entryType, user_id: userData.user.id })
        .select("*")
        .single();
      if (insertError) setError("تعذر حفظ السجل المالي.");
      else {
        setEntries(current => [data, ...current]);
        resetForm();
      }
    }
    setSaving(false);
  };

  const beginEdit = (item: Entry) => {
    setEditingId(item.id);
    setAmount(String(item.amount));
    setDescription(item.description);
    setCurrency(item.currency_code.trim());
    setEntryType(item.entry_type === "income" ? "income" : "expense");
    setError("");
  };

  const remove = (item: Entry) => {
    Alert.alert("حذف السجل", "هل تريد حذف هذا السجل المالي نهائياً؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: async () => {
        const { error: deleteError } = await supabase.from("finance_entries").delete().eq("id", item.id);
        if (deleteError) setError("تعذر حذف السجل المالي.");
        else setEntries(current => current.filter(row => row.id !== item.id));
      } },
    ]);
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.kicker}>وضوح أكبر لأموالك</Text>
      <Text style={s.title}>المال</Text>
      <View style={s.card}>
        <View style={s.icon}><Ionicons name="wallet-outline" size={23} color="#D58A32" /></View>
        <Text style={s.label}>ملخص السجلات حسب العملة</Text>
        {loading ? <ActivityIndicator color="#D58A32" style={{ marginTop: 14 }} /> : totals.length === 0 ? (
          <Text style={s.note}>لم تتم إضافة أي بيانات مالية بعد</Text>
        ) : totals.map(([code, total]) => (
          <View key={code} style={s.totalRow}>
            <Text style={s.currency}>{code}</Text>
            <View style={s.totalValues}>
              <Text style={s.income}>وارد: {total.income.toFixed(2)}</Text>
              <Text style={s.expense}>صادر: {total.expense.toFixed(2)}</Text>
              <Text style={s.balance}>الصافي: {(total.income - total.expense).toFixed(2)}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={s.formCard}>
        <Text style={s.sectionTitle}>{editingId ? "تعديل السجل" : "إضافة سجل مالي"}</Text>
        <View style={s.typeRow}>
          <Pressable onPress={() => setEntryType("income")} style={[s.typeButton, entryType === "income" && s.incomeSelected]}><Text style={[s.typeText, entryType === "income" && s.selectedText]}>وارد</Text></Pressable>
          <Pressable onPress={() => setEntryType("expense")} style={[s.typeButton, entryType === "expense" && s.expenseSelected]}><Text style={[s.typeText, entryType === "expense" && s.selectedText]}>صادر</Text></Pressable>
        </View>
        <TextInput value={amount} onChangeText={setAmount} placeholder="المبلغ" placeholderTextColor="#9AA2B2" keyboardType="decimal-pad" style={s.input} />
        <TextInput value={currency} onChangeText={setCurrency} placeholder="رمز العملة مثل USD" placeholderTextColor="#9AA2B2" autoCapitalize="characters" maxLength={3} style={s.input} />
        <TextInput value={description} onChangeText={setDescription} placeholder="وصف العملية" placeholderTextColor="#9AA2B2" style={s.input} textAlign="right" />
        <View style={s.formActions}>
          <Pressable onPress={() => void save()} disabled={saving} style={[s.saveButton, saving && s.disabled]}><Text style={s.saveText}>{saving ? "جارٍ الحفظ..." : editingId ? "حفظ التعديل" : "إضافة السجل"}</Text></Pressable>
          {editingId && <Pressable onPress={resetForm} style={s.cancelButton}><Text style={s.cancelText}>إلغاء</Text></Pressable>}
        </View>
      </View>

      <Text style={s.listTitle}>سجل العمليات · {entries.length}</Text>
      {!!error && <Pressable onPress={() => void loadEntries()} style={s.error}><Text style={s.errorText}>{error}  ·  اضغط لإعادة التحميل</Text></Pressable>}
      {loading ? null : entries.length === 0 ? (
        <View style={s.empty}><Ionicons name="receipt-outline" size={28} color="#D58A32" /><Text style={s.note}>ستظهر عملياتك هنا بعد إضافتها.</Text></View>
      ) : entries.map(item => (
        <View key={item.id} style={s.entry}>
          <View style={s.entryTop}>
            <Text style={[s.entryAmount, item.entry_type === "income" ? s.income : s.expense]}>{item.entry_type === "income" ? "+" : "−"}{Number(item.amount).toFixed(2)} {item.currency_code.trim()}</Text>
            <Text style={s.entryDescription}>{item.description}</Text>
          </View>
          <View style={s.entryBottom}>
            <Text style={s.date}>{item.occurred_on}</Text>
            <View style={s.entryActions}>
              <Pressable onPress={() => beginEdit(item)} hitSlop={8} style={s.action}><Ionicons name="create-outline" size={18} color="#5B5CE2" /></Pressable>
              <Pressable onPress={() => remove(item)} hitSlop={8} style={s.action}><Ionicons name="trash-outline" size={18} color="#B45C65" /></Pressable>
            </View>
          </View>
        </View>
      ))}
      <View style={s.info}><Ionicons name="shield-checkmark-outline" size={20} color="#159A83" /><Text style={s.infoText}>هذه سجلات يدوية فقط. لا يوجد ربط مصرفي أو تحويل أموال تلقائي.</Text></View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F5F7FB"},content:{padding:20,paddingTop:28,paddingBottom:44},kicker:{color:"#D58A32",fontSize:12,textAlign:"right"},title:{fontSize:29,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:5,marginBottom:20},card:{backgroundColor:"#FFF",borderRadius:20,padding:20,borderWidth:1,borderColor:"#ECEFF5"},icon:{width:43,height:43,borderRadius:14,backgroundColor:"#FFF3E3",alignItems:"center",justifyContent:"center",marginBottom:14,alignSelf:"flex-end"},label:{fontSize:13,color:"#778198",textAlign:"right",marginBottom:10},note:{fontSize:12,color:"#9AA2B2",textAlign:"right",marginTop:8},totalRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderTopWidth:1,borderTopColor:"#F0F1F5",paddingTop:12,marginTop:10},currency:{fontSize:16,fontWeight:"900",color:"#172033"},totalValues:{alignItems:"flex-end",gap:4},income:{color:"#159A83",fontWeight:"800"},expense:{color:"#C05C63",fontWeight:"800"},balance:{color:"#172033",fontWeight:"800"},formCard:{backgroundColor:"#FFF",borderRadius:18,padding:17,marginTop:16,gap:10},sectionTitle:{fontSize:16,fontWeight:"900",color:"#172033",textAlign:"right",marginBottom:3},typeRow:{flexDirection:"row",gap:8},typeButton:{flex:1,padding:11,borderRadius:11,backgroundColor:"#F3F4F8",alignItems:"center"},incomeSelected:{backgroundColor:"#DFF4EC"},expenseSelected:{backgroundColor:"#FBE8E9"},typeText:{fontSize:13,fontWeight:"700",color:"#778198"},selectedText:{color:"#172033"},input:{height:47,borderWidth:1,borderColor:"#E8EBF2",borderRadius:12,paddingHorizontal:13,color:"#172033",backgroundColor:"#FFF"},formActions:{flexDirection:"row",gap:8},saveButton:{flex:1,height:46,borderRadius:12,backgroundColor:"#5B5CE2",alignItems:"center",justifyContent:"center"},saveText:{color:"#FFF",fontWeight:"800"},cancelButton:{paddingHorizontal:17,justifyContent:"center",backgroundColor:"#F1F2F6",borderRadius:12},cancelText:{color:"#596176",fontWeight:"700"},disabled:{opacity:0.5},listTitle:{fontSize:14,fontWeight:"900",color:"#172033",textAlign:"right",marginTop:25,marginBottom:12},entry:{backgroundColor:"#FFF",padding:15,borderRadius:14,marginBottom:9},entryTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8},entryAmount:{fontSize:13},entryDescription:{flex:1,textAlign:"right",fontSize:13,fontWeight:"700",color:"#172033"},entryBottom:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:12},date:{fontSize:11,color:"#9AA2B2"},entryActions:{flexDirection:"row",gap:14},action:{padding:3},empty:{backgroundColor:"#FFF",padding:20,borderRadius:14,alignItems:"center",gap:8},error:{backgroundColor:"#FCEDEE",padding:12,borderRadius:12,marginBottom:12},errorText:{color:"#9C3F49",textAlign:"right",fontSize:12},info:{flexDirection:"row",gap:10,backgroundColor:"#EAF7F2",padding:15,borderRadius:14,marginTop:16,alignItems:"flex-start"},infoText:{flex:1,color:"#367765",fontSize:12,lineHeight:20,textAlign:"right"}
});
