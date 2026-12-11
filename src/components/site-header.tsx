import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { GithubIcon } from "./github-icon";
import { Logo } from "./logo";

export const GITHUB_URL =
  process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/dailicius/auverse";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-night/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" aria-label="AUverse — beranda">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium text-mist md:flex">
          <Link
            href="/#buat"
            className="rounded-full px-3.5 py-2 transition hover:bg-white/[0.05] hover:text-cream"
          >
            Buat AU
          </Link>
          <Link
            href="/#karya"
            className="rounded-full px-3.5 py-2 transition hover:bg-white/[0.05] hover:text-cream"
          >
            Karyaku
          </Link>
          <Link
            href="/panduan"
            className="rounded-full px-3.5 py-2 transition hover:bg-white/[0.05] hover:text-cream"
          >
            Panduan
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden size-9 place-items-center rounded-full border border-white/10 text-mist transition hover:border-white/25 hover:text-cream sm:grid"
            aria-label="Buka GitHub"
          >
            <GithubIcon className="size-4" />
          </a>
          <Link
            href="/#buat"
            className="group inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-[13px] font-bold text-night transition hover:bg-white"
          >
            Mulai buat
            <ArrowUpRight className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
