/**
 * Konfigurasi Capacitor untuk membungkus AUverse menjadi APK.
 *
 * 1. Deploy web-nya ke Vercel (atau domain lain).
 * 2. Ganti server.url di bawah dengan URL hasil deploy.
 * 3. Jalankan:
 *      npm i -D @capacitor/cli @capacitor/android
 *      npm i @capacitor/core
 *      npx cap add android
 *      npx cap sync android
 *      npx cap open android
 * 4. Di Android Studio: Build > Build Bundle(s)/APK(s) > Build APK(s).
 */
const config = {
  appId: "app.auverse.studio",
  appName: "AUverse",
  webDir: "public",
  server: {
    url: "https://auverse.vercel.app",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#06080f",
  },
};

export default config;
