import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Rocket,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { GITHUB_URL, SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Panduan setup & deploy",
  description:
    "Cara memasang AUverse, mengisi Gemini API key, deploy ke Vercel, dan membungkusnya jadi APK.",
};

function Code({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-4 text-[11.5px] leading-relaxed text-emerald-200/90">
      <code>{children}</code>
    </pre>
  );
}

function Step({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative border-l border-white/10 pb-9 pl-8 last:pb-0">
      <span className="absolute -left-[17px] top-0 grid size-8 place-items-center rounded-full border border-violet/30 bg-panel text-[11px] font-bold text-violet">
        {number}
      </span>
      <h3 className="font-display text-base font-bold text-cream">{title}</h3>
      <div className="mt-2 text-[12.5px] leading-relaxed text-mist">{children}</div>
    </div>
  );
}

export default function PanduanPage() {
  return (
    <div className="relative">
      <SiteHeader />
      <main className="relative mx-auto w-full max-w-4xl px-5 pb-24 pt-12">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgba(139,92,246,0.16),transparent)]" />

        <div className="relative">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet">
            Panduan
          </span>
          <h1 className="mt-3 font-display text-balance text-4xl font-extrabold tracking-tight text-cream sm:text-5xl">
            Dari API key sampai APK.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist">
            AUverse jalan sepenuhnya di Next.js. Gemini dipanggil dari server
            route, jadi API key tidak pernah bocor ke browser. Ikuti langkah
            di bawah untuk menjalankannya sendiri atau deploy ke Vercel.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-[11px] font-bold text-night transition hover:bg-white"
            >
              <KeyRound className="size-3.5" /> Ambil API key
              <ExternalLink className="size-3" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-[11px] font-semibold text-cream transition hover:border-white/25"
            >
              <Terminal className="size-3.5" /> Repo GitHub
            </a>
          </div>
        </div>

        <section className="mt-12 rounded-3xl border border-white/10 bg-panel/50 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-amber" />
            <h2 className="font-display text-lg font-bold text-cream">
              1. Setup lokal (5 menit)
            </h2>
          </div>

          <div className="mt-6">
            <Step number="1" title="Ambil Gemini API key">
              <p>
                Buka{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-violet underline underline-offset-2"
                >
                  Google AI Studio
                </a>{" "}
                lalu buat API key. Simpan baik-baik—jangan pernah menaruhnya di
                kode yang di-commit.
              </p>
            </Step>

            <Step number="2" title="Salin environment">
              <p>
                Di root project, salin <code className="text-cream">.env.example</code>{" "}
                menjadi <code className="text-cream">.env.local</code>, lalu isi
                API key-nya.
              </p>
              <Code>{`cp .env.example .env.local

# .env.local
GEMINI_API_KEY=AIza...
GEMINI_TEXT_MODEL=gemini-3.5-flash-lite
GEMINI_IMAGE_MODEL=gemini-3.1-flash-image`}</Code>
            </Step>

            <Step number="3" title="Install & jalankan">
              <Code>{`npm install
npm run dev
# buka http://localhost:3000`}</Code>
              <p className="mt-3">
                Cek konfigurasi lewat{" "}
                <code className="text-cream">/api/health</code>. Kalau{" "}
                <code className="text-cream">hasApiKey</code> bernilai{" "}
                <code className="text-cream">true</code>, artinya siap.
              </p>
            </Step>

            <Step number="4" title="Buat AU pertama">
              <p>
                Isi ide cerita, pilih gaya penyajian, lalu klik{" "}
                <span className="font-semibold text-cream">Buat cerita AU</span>.
                Cerita akan tersimpan di IndexedDB browser ini.
              </p>
            </Step>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-white/10 bg-panel/50 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <Rocket className="size-4 text-x" />
            <h2 className="font-display text-lg font-bold text-cream">
              2. Deploy ke Vercel
            </h2>
          </div>

          <div className="mt-6">
            <Step number="1" title="Push ke GitHub">
              <p>Repo sudah disiapkan. Kalau kamu fork/clone sendiri:</p>
              <Code>{`git init
git add .
git commit -m "feat: AUverse"
git branch -M main
git remote add origin https://github.com/USERNAME/auverse.git
git push -u origin main`}</Code>
            </Step>

            <Step number="2" title="Import di Vercel">
              <p>
                Buka{" "}
                <a
                  href="https://vercel.com/new"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-violet underline underline-offset-2"
                >
                  vercel.com/new
                </a>
                , pilih repo AUverse. Framework terdeteksi otomatis sebagai
                Next.js. Tidak perlu mengubah build command.
              </p>
            </Step>

            <Step number="3" title="Tambahkan environment variable">
              <p>
                Di bagian Environment Variables, tambahkan{" "}
                <code className="text-cream">GEMINI_API_KEY</code> (wajib) dan
                opsional{" "}
                <code className="text-cream">GEMINI_TEXT_MODEL</code> /{" "}
                <code className="text-cream">GEMINI_IMAGE_MODEL</code>. Terapkan
                untuk Production, Preview, dan Development.
              </p>
            </Step>

            <Step number="4" title="Deploy">
              <p>
                Klik Deploy. Setelah selesai, buka domain{" "}
                <code className="text-cream">*.vercel.app</code>-mu. Alternatif
                lewat CLI:
              </p>
              <Code>{`npm i -g vercel
vercel
vercel env add GEMINI_API_KEY
vercel --prod`}</Code>
            </Step>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber/25 bg-amber/10 px-3.5 py-3 text-[11px] leading-relaxed text-amber-100">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              Route generate disetel <code>maxDuration = 60</code>. Di paket
              Vercel Hobby, batasnya 60 detik. Kalau cerita panjang sering
              timeout, pilih panjang “Pendek” atau “Sedang”.
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-white/10 bg-panel/50 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <Smartphone className="size-4 text-wa" />
            <h2 className="font-display text-lg font-bold text-cream">
              3. PWA & APK
            </h2>
          </div>

          <div className="mt-4 rounded-2xl border border-white/[0.08] bg-black/20 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-cream">
              <CheckCircle2 className="size-3.5 text-wa" /> PWA (paling cepat)
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-mist">
              Buka situs yang sudah deploy di Chrome Android, lalu menu{" "}
              <span className="text-cream">⋮ → Add to Home screen / Install app</span>.
              Ikon akan muncul seperti aplikasi native. Service worker sudah
              terpasang, jadi shell-nya bisa dibuka offline.
            </p>
          </div>

          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-black/20 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-cream">
              <Smartphone className="size-3.5 text-violet" /> APK via Capacitor
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-mist">
              APK di sini membungkus situs Vercel-mu di dalam WebView. Cocok
              untuk pemakaian pribadi. Kamu butuh Android Studio / Android SDK.
            </p>
            <Code>{`# 1. Install Capacitor
npm i -D @capacitor/core @capacitor/cli @capacitor/android

# 2. Tambah platform Android
npx cap add android

# 3. Edit capacitor.config.ts → isi server.url dengan domain Vercel-mu
#    server: { url: "https://auverseloh.vercel.app" }

# 4. Sinkronkan & buka Android Studio
npx cap sync android
npx cap open android

# 5. Di Android Studio: Build > Build Bundle(s)/APK(s) > Build APK(s)
#    APK ada di android/app/build/outputs/apk/debug/app-debug.apk`}</Code>
            <p className="mt-3 text-[11px] leading-relaxed text-mist/80">
              Ingin APK yang benar-benar offline? Itu butuh strategi berbeda:
              export statis Next.js, lalu panggil API Gemini dari domain
              terpisah. Untuk sekarang, wrapper WebView adalah cara tercepat.
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-white/10 bg-panel/50 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-300" />
            <h2 className="font-display text-lg font-bold text-cream">
              4. Model, biaya & keamanan
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
              <p className="text-xs font-bold text-cream">Model teks</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist">
                Default <code className="text-cream">gemini-3.5-flash-lite</code>{" "}
                (cepat, murah, cukup pintar untuk cerita). Ganti ke model 3.5
                yang lebih besar untuk hasil lebih kaya—lebih lambat dan lebih
                mahal.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
              <p className="text-xs font-bold text-cream">Model gambar</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist">
                Default <code className="text-cream">gemini-3.1-flash-image</code>{" "}
                (Nano Banana 2). Kalau akunmu punya akses model gambar lain,
                cukup ganti environment variable tanpa menyentuh kode.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
              <p className="text-xs font-bold text-cream">Kontrol biaya</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist">
                Semua gambar digenerate berurutan dan bisa dihentikan. Pilih
                “Tanpa” atau 3 gambar kalau ingin hemat kuota. Rate limit
                sederhana membatasi 6 cerita/menit dan 30 gambar/menit per IP.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
              <p className="text-xs font-bold text-cream">Keamanan</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist">
                API key hanya dibaca di server route. Jangan pernah menambahkan
                prefix <code className="text-cream">NEXT_PUBLIC_</code> pada key.
                File <code className="text-cream">.env.local</code> sudah masuk
                .gitignore.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-white/10 bg-panel/50 p-5 sm:p-7">
          <h2 className="font-display text-lg font-bold text-cream">
            5. Kalau ada masalah
          </h2>
          <div className="mt-4 space-y-2.5">
            {[
              {
                problem: "“GEMINI_API_KEY belum diset”",
                fix: "Tambahkan env var di .env.local (lokal) atau dashboard Vercel (production), lalu restart server / redeploy.",
              },
              {
                problem: "“This model ... is no longer available to new users”",
                fix: "Gemini 2.5 sudah ditutup untuk pengguna baru. Build terbaru otomatis memakai gemini-3.5-flash-lite. Kalau env GEMINI_TEXT_MODEL masih 2.5, ganti atau hapus, lalu redeploy.",
              },
              {
                problem: "Error 429 / quota",
                fix: "Kuota Gemini habis atau terlalu banyak request. Tunggu 1–2 menit, ganti model, atau aktifkan billing di Google AI Studio.",
              },
              {
                problem: "Model gambar 404",
                fix: "API key-mu belum punya akses ke model tersebut, atau model lama sudah ditutup. Set GEMINI_IMAGE_MODEL=gemini-3.1-flash-image lalu redeploy.",
              },
              {
                problem: "Cerita kepotong",
                fix: "Pilih panjang “Pendek” atau “Sedang”. Model punya batas output per request.",
              },
              {
                problem: "Cerita hilang / tidak ditemukan",
                fix: "Data disimpan di IndexedDB per browser & perangkat. Jangan hapus site data. Ekspor JSON/HTML untuk backup.",
              },
              {
                problem: "Deployment 404 / “The deployment could not be found”",
                fix: "Domain Vercel belum punya deployment aktif. Buka Vercel → Deployments, pastikan status terbaru Ready, lalu pakai domain production yang baru. Cek /api/health harus membalas JSON.",
              },
              {
                problem: "“Unexpected token 'T', The deploy... is not valid JSON”",
                fix: "API membalas teks 404, bukan JSON—biasanya karena URL deployment salah atau sudah dihapus. Deploy ulang lalu arahkan aplikasi/APK ke domain production yang aktif.",
              },
              {
                problem: "Gambar ditolak safety",
                fix: "Prompt terlalu sensitif. Ubah ide, turunkan rating, atau generate ulang.",
              },
            ].map((item) => (
              <div
                key={item.problem}
                className="rounded-2xl border border-white/[0.08] bg-black/20 px-4 py-3"
              >
                <p className="text-[12px] font-semibold text-cream">
                  {item.problem}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-mist">
                  {item.fix}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-violet/25 bg-gradient-to-br from-violet/15 via-panel to-pink/10 p-6">
          <div>
            <p className="font-display text-lg font-bold text-cream">
              Sudah siap? Mulai dari satu premis.
            </p>
            <p className="mt-1 text-xs text-mist">
              Kalau API key sudah terpasang, semuanya tinggal klik.
            </p>
          </div>
          <Link
            href="/#buat"
            className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2.5 text-xs font-bold text-night transition hover:bg-white"
          >
            Buat AU <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
