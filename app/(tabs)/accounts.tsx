import {
    Account,
    addAccount,
    deleteAccount,
    getAccounts,
    updateAccount,
} from "@/storage/accountStorage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

const ACCOUNT_TYPES = [
  { label: "Cash", value: "CASH", icon: "💵" },
  { label: "Card", value: "CARD", icon: "💳" },
  { label: "Savings", value: "SAVINGS", icon: "🏦" },
  { label: "Wallet", value: "WALLET", icon: "👛" },
  { label: "Investment", value: "INVESTMENT", icon: "📈" },
];

export default function AccountsScreen() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [editing, setEditing] = useState<Account | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [type, setType] = useState<Account["type"]>("CASH");

  const loadAccounts = async () => {
    const data = await getAccounts();
    setAccounts(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadAccounts();
    }, [])
  );

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + acc.balance,
    0
  );

  const openAdd = () => {
    setEditing(null);
    setName("");
    setBalance("");
    setType("CASH");
    setShowModal(true);
  };

  const openEdit = (acc: Account) => {
    setEditing(acc);
    setName(acc.name);
    setBalance(acc.balance.toString());
    setType(acc.type);
    setShowModal(true);
  };

  const save = async () => {
    if (!name.trim()) return;

    if (editing) {
      await updateAccount({
        ...editing,
        name,
        balance: Number(balance) || 0,
        type,
      });
    } else {
      await addAccount({
        id: Date.now().toString(),
        name,
        balance: Number(balance) || 0,
        type,
      });
    }

    setShowModal(false);
    loadAccounts();
  };

  const confirmDelete = (id: string) => {
    Alert.alert("Delete Account", "This action cannot be undone", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteAccount(id);
          loadAccounts();
        },
      },
    ]);
  };

  const openMenu = (acc: Account) => {
    Alert.alert(acc.name, "Options", [
      { text: "Edit", onPress: () => openEdit(acc) },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => confirmDelete(acc.id),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const renderItem = ({ item }: { item: Account }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openEdit(item)}
    >
      <Text style={styles.icon}>{getIcon(item.type)}</Text>

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.balance}>
          ₹{item.balance.toFixed(2)}
        </Text>
      </View>

      <TouchableOpacity onPress={() => openMenu(item)}>
        <Text style={styles.more}>⋮</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>MyMoney</Text>

      <View style={styles.summary}>
        <Text style={styles.totalLabel}>Total Balance</Text>
        <Text style={styles.totalAmount}>
          ₹{totalBalance.toFixed(2)}
        </Text>
      </View>

      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />

      {/* ADD BUTTON */}
      <TouchableOpacity style={styles.fab} onPress={openAdd}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      {/* ADD / EDIT MODAL */}
      <Modal transparent visible={showModal} animationType="fade">
        <TouchableWithoutFeedback onPress={() => setShowModal(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modal}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {editing ? "Edit Account" : "Add Account"}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowModal(false)}
                  >
                    <Text style={styles.close}>✕</Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  placeholder="Account Name"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />

                <TextInput
                  placeholder="Balance"
                  keyboardType="numeric"
                  value={balance}
                  onChangeText={setBalance}
                  style={styles.input}
                />

                <Text style={styles.typeLabel}>
                  Account Type
                </Text>
                <View style={styles.typeRow}>
                  {ACCOUNT_TYPES.map((t) => (
                    <TouchableOpacity
                      key={t.value}
                      style={[
                        styles.typeBtn,
                        type === t.value && styles.activeType,
                      ]}
                      onPress={() =>
                        setType(t.value as Account["type"])
                      }
                    >
                      <Text style={styles.typeIcon}>
                        {t.icon}
                      </Text>
                      <Text>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[
                    styles.saveBtn,
                    !name.trim() && styles.disabled,
                  ]}
                  disabled={!name.trim()}
                  onPress={save}
                >
                  <Text style={styles.saveText}>
                    {editing ? "Save Changes" : "Add Account"}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#FAF9F6" },
  header: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  summary: {
    backgroundColor: "#F8F3C5",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
  },
  totalLabel: { fontSize: 14, color: "#555" },
  totalAmount: { fontSize: 30, fontWeight: "800" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFBEA",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  icon: { fontSize: 22, marginRight: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  balance: { fontSize: 13, color: "#555" },
  more: { fontSize: 20, color: "#999" },

  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#0284c7",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  fabText: { fontSize: 30, color: "#fff" },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  close: { fontSize: 20, color: "#999" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },

  typeLabel: { fontSize: 14, marginBottom: 6 },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  typeBtn: {
    width: "47%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  activeType: {
    backgroundColor: "#e0f2fe",
    borderColor: "#0284c7",
  },
  typeIcon: { fontSize: 20 },

  saveBtn: {
    backgroundColor: "#0284c7",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  disabled: { backgroundColor: "#9ac7e6" },
});

/* ICON */
function getIcon(type: Account["type"]) {
  return (
    ACCOUNT_TYPES.find((t) => t.value === type)?.icon || "💰"
  );
}
