import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/api";

export default function PesertaListScreen({ navigation }) {
  const [peserta, setPeserta] = useState([]);
  const [loading, setLoading] = useState(false);

  const getPeserta = async () => {
    setLoading(true);
    try {
      const response = await api.get("/peserta");
      setPeserta(response.data.data);
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil data peserta");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getPeserta();
    }, [])
  );

  const hapusPeserta = async (id) => {
    Alert.alert("Konfirmasi", "Yakin ingin menghapus data ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/peserta/${id}`);
            Alert.alert("Sukses", "Data berhasil dihapus");
            getPeserta();
          } catch (error) {
            Alert.alert("Error", "Gagal menghapus data");
            console.log(error.message);
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() => navigation.navigate("PesertaDetail", { id: item.id })}
      >
        <Text style={styles.nama}>{item.nama}</Text>
        <Text style={styles.info}>
          📍 {item["tempatLahir"] || "-"},{" "}
          {item["tanggalLahir"]
            ? new Date(item["tanggalLahir"]).toLocaleDateString("id-ID")
            : "-"}
        </Text>
        <Text style={styles.info}>🏙️ {item.nama_kabkot || "-"}, {item.nama_provinsi || "-"}</Text>
        <Text style={styles.info}>📞 {item.telepon || "-"}</Text>
      </TouchableOpacity>

      <View style={styles.action}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate("PesertaForm", { id: item.id })}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => hapusPeserta(item.id)}
        >
          <Text style={styles.buttonText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("PesertaForm")}
      >
        <Text style={styles.addButtonText}>+ Tambah Peserta</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={peserta}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Belum ada data peserta</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f3f4f6",
  },
  addButton: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  addButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  nama: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#1e293b",
  },
  info: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 2,
  },
  action: {
    flexDirection: "row",
    marginTop: 12,
  },
  editButton: {
    backgroundColor: "#f59e0b",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: "#dc2626",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#94a3b8",
    fontSize: 16,
  },
});
