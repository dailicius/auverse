/**
 * Konfigurasi Capacitor untuk membungkus AUverse menjadi APK.
 *
 * 1. Deploy web-nya ke Vercel (atau domain lain).
 * 2. Ganti server.url di bawah dengan URL hasil deploy.
 * 3. Jalankan:
 *      npm install
 *      npx cap add android
 *      npx cap sync android
 *      npx cap open android
 * 4. Di Android Studio: Build > Build Bundle(s)/APK(s) > Build APK(s).
 */
// Ganti dengan domain production Vercel kamu setelah deploy.
// Bisa juga lewat env CAPACITOR_SERVER_URL saat menjalankan `npx cap sync`.
const serverUrl =
  process.env.CAPACITOR_SERVER_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://auversejir.vercel.app";

const config = {
  appId: "app.auverse.studio",
  appName: "AUverse",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#06080f",
  },
};

export default config;
