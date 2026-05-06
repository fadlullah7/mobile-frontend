import React, { useEffect, useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import api from "../api/api";

// ─── Pilihan tetap ────────────────────────────────────────────────────────────
const AGAMA_OPTIONS = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"];
const JK_OPTIONS = ["Pria", "Wanita"];

// ─── Komponen Dropdown generik ────────────────────────────────────────────────
function Dropdown({ label, value, options, onSelect, displayKey, placeholder }) {
  const [visible, setVisible] = useState(false);

  // Nilai yang ditampilkan di tombol
  const displayValue = value
    ? displayKey
      ? value[displayKey]
      : value
    : null;

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setVisible(true)}
      >
        <Text style={[styles.dropdownButtonText, !displayValue && styles.placeholderText]}>
          {displayValue || placeholder || `Pilih ${label}`}
        </Text>
        <Text style={styles.dropdownArrow}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Pilih {label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item, index) =>
                displayKey ? String(item.id ?? index) : String(index)
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    onSelect(item);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>
                    {displayKey ? item[displayKey] : item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ─── Dropdown Kabupaten/Kota ──────────────────────────────────────────────────
function KabkotDropdown({ value, options, onSelect }) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setVisible(true)}
      >
        <Text style={[styles.dropdownButtonText, !value && styles.placeholderText]}>
          {value ? value.nama_kabkot : "Pilih kabupaten/kota"}
        </Text>
        <Text style={styles.dropdownArrow}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setVisible(false)}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Pilih Kabupaten/Kota</Text>
            {options.length === 0 ? (
              <Text style={styles.emptyModal}>Tidak ada data</Text>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      onSelect(item);
                      setVisible(false);
                    }}
                  >
                    <Text style={styles.modalItemText}>{item.nama_kabkot}</Text>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

// ─── Screen Utama ─────────────────────────────────────────────────────────────
export default function PesertaFormScreen({ route, navigation }) {
  const id = route.params?.id;

  const [form, setForm] = useState({
    nama: "",
    tempat: "",       // dikirim ke backend sebagai "tempat"
    tanggal: "",      // format YYYY-MM-DD
    agama: "",
    alamat: "",
    notelp: "",
    jk: "",           // "Pria" atau "Wanita"
    provinsi_id: null,
    kabkot_id: null,
  });

  const [selectedProvinsi, setSelectedProvinsi] = useState(null);
  const [selectedKabkot, setSelectedKabkot] = useState(null);
  const [provinsiList, setProvinsiList] = useState([]);
  const [kabkotList, setKabkotList] = useState([]);
  const [loadingKabkot, setLoadingKabkot] = useState(false);
  const [saving, setSaving] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);

  // Load provinsi saat mount
  useEffect(() => {
    fetchProvinsi();
  }, []);

  // Load data peserta saat edit (tunggu provinsiList tersedia)
  useEffect(() => {
    if (id && provinsiList.length > 0) {
      getPesertaById();
    }
  }, [id, provinsiList]);

  const fetchProvinsi = async () => {
    try {
      const res = await api.get("/provinsi");
      setProvinsiList(res.data.data);
    } catch (err) {
      Alert.alert("Error", "Gagal memuat daftar provinsi");
      console.log(err.message);
    }
  };

  const fetchKabkot = async (provinsiId) => {
    setLoadingKabkot(true);
    setKabkotList([]);
    try {
      const res = await api.get(`/kabkot/by-provinsi?provinsi_id=${provinsiId}`);
      return res.data.data; // kembalikan data agar bisa dipakai langsung
    } catch (err) {
      Alert.alert("Error", "Gagal memuat daftar kabupaten/kota");
      console.log(err.message);
      return [];
    } finally {
      setLoadingKabkot(false);
    }
  };

  const getPesertaById = async () => {
    setInitialLoading(true);
    try {
      const res = await api.get(`/peserta/${id}`);
      const p = res.data.data;

      // Format tanggal ke YYYY-MM-DD
      const rawTanggal = p["tanggalLahir"] || "";
      const tanggalFormatted = rawTanggal ? rawTanggal.split("T")[0] : "";

      // Konversi jk: 0 = Pria, 1 = Wanita
      const jkLabel =
        p.jk === 0 || p.jk === "0"
          ? "Pria"
          : p.jk === 1 || p.jk === "1"
          ? "Wanita"
          : p.jenis_kelamin_label || "";

      setForm({
        nama: p.nama || "",
        tempat: p["tempatLahir"] || "",
        tanggal: tanggalFormatted,
        agama: p.agama || "",
        alamat: p.alamat || "",
        notelp: p.telepon || "",
        jk: jkLabel,
        provinsi_id: p.provinsi_id || null,
        kabkot_id: p.kabkot_id || null,
      });

      // Set provinsi terpilih
      const prov = provinsiList.find((x) => x.id == p.provinsi_id);
      if (prov) {
        setSelectedProvinsi(prov);
        // Load kabkot lalu set yang terpilih
        const kabkots = await fetchKabkot(prov.id);
        setKabkotList(kabkots);
        if (p.kabkot_id) {
          const kab = kabkots.find((x) => x.id == p.kabkot_id);
          if (kab) setSelectedKabkot(kab);
          else if (p.nama_kabkot)
            setSelectedKabkot({ id: p.kabkot_id, nama_kabkot: p.nama_kabkot });
        }
      }
    } catch (err) {
      Alert.alert("Error", "Gagal mengambil detail peserta");
      console.log(err.message);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectProvinsi = async (prov) => {
    setSelectedProvinsi(prov);
    setSelectedKabkot(null);
    setForm((prev) => ({ ...prev, provinsi_id: prov.id, kabkot_id: null }));
    const kabkots = await fetchKabkot(prov.id);
    setKabkotList(kabkots);
  };

  const handleSelectKabkot = (kab) => {
    setSelectedKabkot(kab);
    setForm((prev) => ({ ...prev, kabkot_id: kab.id }));
  };

  const simpanPeserta = async () => {
    const errors = [];
    if (!form.nama || form.nama.length < 3)
      errors.push("Nama wajib diisi minimal 3 karakter");
    if (!form.tempat) errors.push("Tempat lahir wajib diisi");
    if (!form.tanggal) errors.push("Tanggal lahir wajib diisi");
    if (!form.agama) errors.push("Agama wajib dipilih");
    if (!form.jk) errors.push("Jenis kelamin wajib dipilih");
    if (!form.provinsi_id) errors.push("Provinsi wajib dipilih");
    if (!form.kabkot_id) errors.push("Kabupaten/Kota wajib dipilih");

    if (errors.length > 0) {
      Alert.alert("Validasi", errors.join("\n"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nama: form.nama,
        tempat: form.tempat,
        tanggal: form.tanggal,
        agama: form.agama,
        alamat: form.alamat,
        notelp: form.notelp,
        jk: form.jk,
        provinsi_id: form.provinsi_id,
        kabkot_id: form.kabkot_id,
      };

      if (id) {
        await api.put(`/peserta/${id}`, payload);
        Alert.alert("Sukses", "Data berhasil diperbarui", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        await api.post("/peserta", payload);
        Alert.alert("Sukses", "Data berhasil ditambahkan", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      const msg =
        error.response?.data?.errors?.join("\n") ||
        error.response?.data?.message ||
        "Gagal menyimpan data peserta";
      Alert.alert("Error", msg);
      console.log(error.response?.data || error.message);
    } finally {
      setSaving(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Nama */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Nama Lengkap *</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan nama lengkap"
          value={form.nama}
          onChangeText={(v) => handleChange("nama", v)}
        />
      </View>

      {/* Tempat Lahir */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Tempat Lahir *</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan tempat lahir"
          value={form.tempat}
          onChangeText={(v) => handleChange("tempat", v)}
        />
      </View>

      {/* Tanggal Lahir */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Tanggal Lahir * (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: 2001-12-25"
          value={form.tanggal}
          onChangeText={(v) => handleChange("tanggal", v)}
          keyboardType="numeric"
          maxLength={10}
        />
      </View>

      {/* Agama */}
      <Dropdown
        label="Agama *"
        value={form.agama}
        options={AGAMA_OPTIONS}
        onSelect={(v) => handleChange("agama", v)}
        placeholder="Pilih agama"
      />

      {/* Jenis Kelamin */}
      <Dropdown
        label="Jenis Kelamin *"
        value={form.jk}
        options={JK_OPTIONS}
        onSelect={(v) => handleChange("jk", v)}
        placeholder="Pilih jenis kelamin"
      />

      {/* Alamat */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Alamat</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Masukkan alamat lengkap"
          value={form.alamat}
          onChangeText={(v) => handleChange("alamat", v)}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      {/* Telepon */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>No. Telepon</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan nomor telepon"
          value={form.notelp}
          onChangeText={(v) => handleChange("notelp", v)}
          keyboardType="phone-pad"
        />
      </View>

      {/* Provinsi */}
      <Dropdown
        label="Provinsi *"
        value={selectedProvinsi}
        options={provinsiList}
        onSelect={handleSelectProvinsi}
        displayKey="nama_provinsi"
        placeholder="Pilih provinsi"
      />

      {/* Kabupaten/Kota */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Kabupaten/Kota *</Text>
        {loadingKabkot ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.loadingText}>Memuat kabupaten/kota...</Text>
          </View>
        ) : !selectedProvinsi ? (
          <View style={[styles.dropdownButton, styles.dropdownDisabled]}>
            <Text style={styles.placeholderText}>Pilih provinsi terlebih dahulu</Text>
          </View>
        ) : (
          <KabkotDropdown
            value={selectedKabkot}
            options={kabkotList}
            onSelect={handleSelectKabkot}
          />
        )}
      </View>

      {/* Tombol Simpan */}
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={simpanPeserta}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>
            {id ? "💾 Update Peserta" : "💾 Simpan Peserta"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f3f4f6",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 12,
    borderRadius: 8,
    fontSize: 15,
    color: "#1e293b",
  },
  textArea: {
    minHeight: 80,
  },
  dropdownButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 12,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownDisabled: {
    backgroundColor: "#f9fafb",
    borderColor: "#e5e7eb",
  },
  dropdownButtonText: {
    fontSize: 15,
    color: "#1e293b",
    flex: 1,
  },
  dropdownArrow: {
    fontSize: 12,
    color: "#6b7280",
    marginLeft: 8,
  },
  placeholderText: {
    color: "#9ca3af",
    fontSize: 15,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 12,
    borderRadius: 8,
  },
  loadingText: {
    marginLeft: 10,
    color: "#6b7280",
    fontSize: 14,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    maxHeight: "70%",
    overflow: "hidden",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    color: "#1e293b",
  },
  modalItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f8fafc",
  },
  modalItemText: {
    fontSize: 15,
    color: "#1e293b",
  },
  emptyModal: {
    padding: 20,
    textAlign: "center",
    color: "#94a3b8",
  },
  // Tombol simpan
  saveButton: {
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 40,
    alignItems: "center",
  },
  saveButtonDisabled: {
    backgroundColor: "#86efac",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
