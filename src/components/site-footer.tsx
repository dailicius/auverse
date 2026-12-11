import Link from "next/link";
import { Logo } from "./logo";
import { GITHUB_URL } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06] bg-ink/60">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-mist">
            Studio cerita AU bertenaga Gemini. Judul, alur, karakter, chat,
            timeline, ending, sampai sampul — jadi satu paket.
          </p>
          <p className="mt-4 text-xs text-mist/70">
            API key hanya hidup di server. Tidak pernah dikirim ke browser.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-cream">Jelajahi</p>
          <ul className="space-y-2 text-mist">
            <li>
              <Link href="/#buat" className="hover:text-cream">
                Buat AU baru
              </Link>
            </li>
            <li>
              <Link href="/#karya" className="hover:text-cream">
                Karya tersimpan
              </Link>
            </li>
            <li>
              <Link href="/panduan" className="hover:text-cream">
                Panduan & setup
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-cream">Proyek</p>
          <ul className="space-y-2 text-mist">
            <li>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-cream"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="hover:text-cream"
              >
                Gemini API key
              </a>
            </li>
            <li>
              <a
                href={`${GITHUB_URL}/blob/main/SETUP.md`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-cream"
              >
                SETUP.md
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/[0.05]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-mist/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AUverse. Dibuat untuk para penulis AU.</p>
          <p>Cerita tersimpan lokal di perangkatmu (IndexedDB).</p>
        </div>
      </div>
    </footer>
  );
}
