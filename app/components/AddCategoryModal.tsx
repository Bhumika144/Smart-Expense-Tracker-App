import { useState } from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const ICONS = ["🍔", "🏥", "💄", "🏠", "🛡️", "🛍️", "🎓", "🚗", "📱", "🐶"];

export default function AddCategoryModal({
  visible,
  onAdd,
  onClose,
}: any) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ICONS[0]);

  const handleAdd = () => {
    if (!name.trim()) return;

    onAdd({
      id: Date.now().toString(),
      name,
      icon,
      budget: 0,
    });

    setName("");
    setIcon(ICONS[0]);
  };

  return (
    <Modal transparent visible={visible} animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Add Category</Text>

          <TextInput
            placeholder="Category name"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />

          <View style={styles.iconRow}>
            {ICONS.map((i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.iconBox,
                  icon === i && styles.selected,
                ]}
                onPress={() => setIcon(i)}
              >
                <Text style={{ fontSize: 24 }}>{i}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
            <Text style={{ color: "#fff" }}>Add</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={{ textAlign: "center", marginTop: 10 }}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  iconRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 10,
  },
  iconBox: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  selected: {
    backgroundColor: "#e0e7ff",
    borderColor: "#4f46e5",
  },
  addBtn: {
    backgroundColor: "#4f46e5",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
});
