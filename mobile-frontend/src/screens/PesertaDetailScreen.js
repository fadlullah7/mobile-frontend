import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import api from "../api/api";

export default function PesertaDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [peserta, setPeserta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDetailPeserta();
  }, []);

  const getDetailPeserta = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/peserta/${id}`);
      // Backend mengembalikan { success: true, data: {...} }
      setPeserta(response.data.data);
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil detail peserta");
      console.log(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!peserta) {
    return (
      <View style={styles.centered}>
        <Text>Data tidak ditemukan</Text>
      </View>
    );
  }

  const fotoUrl = peserta.foto
    ? `${api.defaults.baseURL}/storage/${peserta.foto}`
    : null;

  const tanggalLahir = peserta["tanggalLahir"]
    ? new Date(peserta["tanggalLahir"]).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <ScrollView style={styles.container}>
      {/* Foto */}
      {fotoUrl ? (
        <Image source={{ uri: fotoUrl }} style={styles.foto} resizeMode="cover" />
      ) : (
        <View style={styles.fotoPlaceholder}>
          <Text style={styles.fotoPlaceholderText}>Tidak ada foto</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.nama}>{peserta.nama}</Text>

        <DetailRow label="Tempat Lahir" value={peserta["tempatLahir"]} />
        <DetailRow label="Tanggal Lahir" value={tanggalLahir} />
        <DetailRow label="Agama" value={peserta.agama} />
        <DetailRow label="Jenis Kelamin" value={peserta.jenis_kelamin_label} />
        <DetailRow label="Alamat" value={peserta.alamat} />
        <DetailRow label="Telepon" value={peserta.telepon} />
        <DetailRow label="Provinsi" value={peserta.nama_provinsi} />
        <DetailRow label="Kabupaten/Kota" value={peserta.nama_kabkot} />
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => navigation.navigate("PesertaForm", { id: peserta.id })}
      >
        <Text style={styles.buttonText}>✏️ Edit Data</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "-"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  foto: {
    width: "100%",
    height: 220,
    backgroundColor: "#e2e8f0",
  },
  fotoPlaceholder: {
    width: "100%",
    height: 120,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  fotoPlaceholderText: {
    color: "#94a3b8",
    fontSize: 14,
  },
  card: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 18,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  nama: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#1e293b",
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingVertical: 10,
  },
  label: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 16,
    color: "#1e293b",
    marginTop: 2,
  },
  editButton: {
    backgroundColor: "#f59e0b",
    padding: 14,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
});
