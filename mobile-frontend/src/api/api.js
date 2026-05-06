import axios from "axios";

const api = axios.create({
  baseURL: "http://10.0.2.2:3000", // akses backend dari emulator Android
  // Ganti dengan IP komputer jika pakai device fisik, contoh: "http://192.168.1.x:3000"
});

export default api;
