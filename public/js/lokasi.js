// Izin dan pengambilan lokasi, dengan pesan yang bisa langsung ditindaklanjuti.

const Lokasi = (() => {
  const MESSAGES = {
    denied: "Izin lokasi sedang diblokir. Ketuk ikon di sebelah kiri alamat situs, buka izin Lokasi, pilih Izinkan, lalu tekan Coba lagi.",
    off: "Lokasi belum dapat. Pastikan GPS atau layanan lokasi di perangkatmu menyala, lalu tekan Coba lagi.",
    slow: "Sinyal GPS lemah. Coba dekat jendela atau tempat terbuka, lalu tekan Coba lagi.",
    unsupported: "Browser ini tidak bisa membaca lokasi. Ketik nama tempatnya saja.",
  };
  const kindOf = (err) => (err.code === 1 ? "denied" : err.code === 3 ? "slow" : "off");
  const supported = () => window.isSecureContext && "geolocation" in navigator;

  // "granted", "prompt", "denied", atau "unknown" kalau browser tidak memberi tahu.
  async function permission() {
    try { return (await navigator.permissions.query({ name: "geolocation" })).state; } catch { return "unknown"; }
  }

  // Jalankan fn sekali begitu izin berubah jadi diizinkan (pengguna membukanya lewat pengaturan browser).
  async function onGranted(fn) {
    try {
      const status = await navigator.permissions.query({ name: "geolocation" });
      const check = () => { if (status.state === "granted") { status.removeEventListener("change", check); fn(); } };
      status.addEventListener("change", check);
    } catch { /* browser lama: tombol Coba lagi tetap ada */ }
  }

  const read = (options) => new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options));

  // GPS teliti dulu; kalau tidak dapat (di dalam gedung, laptop), pakai perkiraan dari jaringan.
  async function get() {
    if (!supported()) throw Object.assign(new Error("unsupported"), { kind: "unsupported" });
    try {
      return await read({ enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 });
    } catch (err) {
      if (err.code === 1) throw Object.assign(new Error("denied"), { kind: "denied" });
      try {
        return await read({ enableHighAccuracy: false, maximumAge: 60000, timeout: 8000 });
      } catch (again) {
        throw Object.assign(new Error("gagal"), { kind: kindOf(again) });
      }
    }
  }

  return { get, permission, onGranted, supported, kindOf, MESSAGES };
})();
