import {
  ArrowRight,
  AtSign,
  BookOpen,
  Clapperboard,
  Download,
  Heart,
  Image as ImageIcon,
  Layers,
  MessageCircle,
  Smartphone,
  Sparkles,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { CreateForm } from "@/components/create-form";
import { HeroPreview } from "@/components/hero-preview";
import { MyStories } from "@/components/my-stories";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const features = [
  {
    icon: MessageCircle,
    accent: "text-wa bg-wa/10 border-wa/25",
    title: "Chat WhatsApp yang believable",
    description:
      "Bubble, centang biru, voice note, reaction, typing indicator, sampai pesan sistem. Rasanya seperti screenshot grup asli.",
  },
  {
    icon: AtSign,
    accent: "text-x bg-x/10 border-x/25",
    title: "Timeline Twitter yang hidup",
    description:
      "Cuitan karakter, akun fan, quote, hashtag, dan angka likes yang masuk akal. Satu scene, satu drama timeline.",
  },
  {
    icon: Users,
    accent: "text-violet bg-violet/10 border-violet/25",
    title: "Karakter dengan suara sendiri",
    description:
      "3–5 karakter lengkap dengan bio, sifat, cara bicara, dan dinamika yang berkembang dari awal sampai ending.",
  },
  {
    icon: ImageIcon,
    accent: "text-pink bg-pink/10 border-pink/25",
    title: "Sampul & ilustrasi adegan",
    description:
      "Gemini melukis poster sampul dan momen-momen penting. Gaya anime, webtoon, cinematic, realistis, atau watercolor.",
  },
  {
    icon: BookOpen,
    accent: "text-amber bg-amber/10 border-amber/25",
    title: "Alur yang punya ending",
    description:
      "Bukan cuma chat random. Setiap scene menggerakkan konflik, dan ending-nya disiapkan dari awal—twist atau hangat.",
  },
  {
    icon: Smartphone,
    accent: "text-emerald-300 bg-emerald-400/10 border-emerald-400/25",
    title: "Web, PWA, sampai APK",
    description:
      "Buka di browser, install ke home screen, atau bungkus jadi APK dengan Capacitor. Semua data tersimpan lokal.",
  },
];

const steps = [
  {
    number: "01",
    title: "Tuang idenya",
    description:
      "Tulis premis, karakter, genre, dan suasana. Boleh sebut fandom atau bikin karakter orisinal.",
  },
  {
    number: "02",
    title: "Gemini menulis & melukis",
    description:
      "Judul, sinopsis, karakter, 5–11 scene, chat, tweet, ending, dan prompt gambar—satu kali proses.",
  },
  {
    number: "03",
    title: "Baca, ekspor, bagikan",
    description:
      "Putar chat seperti video, jelajahi timeline, unduh gambar, ekspor HTML/JSON, atau cetak jadi PDF.",
  },
];

export default function HomePage() {
  return (
    <div className="relative">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_65%_60%_at_50%_20%,black,transparent)]" />
          <div className="pointer-events-none absolute -left-32 top-10 size-[420px] rounded-full bg-violet/20 blur-[130px]" />
          <div className="pointer-events-none absolute right-0 top-40 size-[360px] rounded-full bg-pink/10 blur-[120px]" />

          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-28 lg:pt-24">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-mist">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-wa opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-wa" />
                </span>
                Gemini AI · Chat WA · Timeline X
              </span>

              <h1 className="mt-5 max-w-xl font-display text-balance text-[40px] font-extrabold leading-[1.02] tracking-[-0.04em] text-cream sm:text-6xl">
                Ide kamu.
                <br />
                Cerita AU yang{" "}
                <span className="bg-gradient-to-r from-violet via-fuchsia-400 to-pink bg-clip-text text-transparent">
                  benar-benar hidup.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-pretty text-[15px] leading-relaxed text-mist sm:text-base">
                Tulis satu premis. AUverse menyulapnya jadi judul, alur,
                karakter, ending, chat WhatsApp, timeline Twitter, plus sampul
                dan ilustrasi adegan yang dibuat Gemini.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="#buat"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet via-fuchsia-500 to-pink px-5 py-3 text-sm font-bold text-white shadow-[0_16px_46px_-14px_rgba(236,72,153,0.8)] transition hover:brightness-110"
                >
                  <Wand2 className="size-4" />
                  Buat AU sekarang
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="#karya"
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-cream transition hover:border-white/25 hover:bg-white/[0.06]"
                >
                  <BookOpen className="size-4" />
                  Karya tersimpan
                </Link>
                <Link
                  href="/contoh"
                  className="text-[11px] font-semibold text-mist underline decoration-white/20 underline-offset-4 transition hover:text-cream"
                >
                  Lihat contoh
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] text-mist/70">
                <span className="flex items-center gap-1.5">
                  <Zap className="size-3.5 text-amber" /> 15–50 detik per AU
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="size-3.5 text-pink" /> 3–5 karakter
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers className="size-3.5 text-violet" /> 5–11 scene
                </span>
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="size-3.5 text-emerald-300" /> sampul + adegan
                </span>
              </div>
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* Create */}
        <section id="buat" className="relative scroll-mt-20 border-t border-white/[0.06]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,rgba(139,92,246,0.12),transparent)]" />
          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet">
                Studio AU
              </span>
              <h2 className="mt-3 font-display text-balance text-3xl font-extrabold leading-tight tracking-tight text-cream sm:text-4xl">
                Satu ide. Satu paket cerita lengkap.
              </h2>
              <p className="mt-4 text-pretty text-sm leading-relaxed text-mist">
                Kamu nggak perlu nulis satu per satu. Gemini menyusun semuanya
                agar konsisten: karakter yang sama, konflik yang naik, dan
                ending yang nyambung.
              </p>

              <ul className="mt-7 space-y-4">
                {[
                  {
                    icon: Sparkles,
                    title: "Prompt yang dipoles",
                    text: "Bukan sekadar “buatkan cerita”. Ada arahan dialog, subteks, dan gaya per platform.",
                  },
                  {
                    icon: Clapperboard,
                    title: "Visual yang nyambung",
                    text: "Prompt gambar menyimpan detail penampilan karakter supaya terasa satu dunia.",
                  },
                  {
                    icon: Download,
                    title: "Bisa dibawa pulang",
                    text: "Ekspor HTML rapi, JSON cerita, gambar individual, atau print to PDF.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex gap-3">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-panel text-violet">
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-cream">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-mist">
                          {item.text}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 rounded-2xl border border-white/10 bg-panel/50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mist">
                  Tips
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-mist">
                  Makin spesifik premisnya, makin tajam hasilnya. Sebut
                  hubungan, konflik utama, dan momen yang kamu ingin ada.
                </p>
              </div>
            </div>

            <CreateForm />
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-white/[0.06] bg-ink/40">
          <div className="mx-auto w-full max-w-6xl px-5 py-20">
            <div className="max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink">
                Bukan generator biasa
              </span>
              <h2 className="mt-3 font-display text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
                Detail yang bikin AU terasa nyata.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                Setiap bagian dirancang supaya kamu bisa langsung baca, post,
                atau jadiin konten—tanpa edit besar-besaran.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group rounded-3xl border border-white/[0.08] bg-panel/40 p-5 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-panel/70"
                  >
                    <span
                      className={`grid size-10 place-items-center rounded-2xl border ${feature.accent}`}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <h3 className="mt-4 font-display text-[15px] font-bold text-cream">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-mist">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* My stories */}
        <section id="karya" className="scroll-mt-20 border-t border-white/[0.06]">
          <div className="mx-auto w-full max-w-6xl px-5 py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-wa">
                  Rak buku
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-cream">
                  Karya kamu
                </h2>
                <p className="mt-2 text-sm text-mist">
                  Tersimpan lokal di browser ini. Buka kapan saja, tanpa akun.
                </p>
              </div>
              <Link
                href="#buat"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-xs font-semibold text-cream transition hover:border-violet/60"
              >
                <Sparkles className="size-3.5 text-violet" /> Buat baru
              </Link>
            </div>
            <MyStories />
          </div>
        </section>

        {/* Steps */}
        <section className="border-t border-white/[0.06] bg-ink/40">
          <div className="mx-auto w-full max-w-6xl px-5 py-20">
            <div className="mx-auto max-w-xl text-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">
                Alurnya simpel
              </span>
              <h2 className="mt-3 font-display text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
                Dari ide receh jadi AU yang bikin baper.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="relative overflow-hidden rounded-3xl border border-white/10 bg-panel/40 p-6"
                >
                  <span className="font-display text-5xl font-black text-white/[0.07]">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-cream">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-mist">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgba(139,92,246,0.25),transparent)]" />
          <div className="relative mx-auto w-full max-w-4xl px-5 py-20 text-center">
            <h2 className="font-display text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-5xl">
              Cerita berikutnya dimulai dari satu kalimat.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mist">
              Tulis premisnya sekarang. Biarkan Gemini mengurus sisanya—dari
              judul sampai gambar sampul.
            </p>
            <Link
              href="#buat"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3.5 text-sm font-bold text-night transition hover:bg-white"
            >
              <Sparkles className="size-4 text-violet" />
              Mulai buat AU
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
