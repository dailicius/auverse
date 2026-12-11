import { WifiOff } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm text-center">
        <Logo className="justify-center" />
        <span className="mx-auto mt-10 grid size-14 place-items-center rounded-3xl border border-white/10 bg-panel text-mist">
          <WifiOff className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-cream">
          Kamu sedang offline
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          Shell AUverse sudah tersimpan, tapi halaman ini butuh koneksi. Cerita
          yang sudah pernah kamu buka tetap tersimpan di perangkat.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-cream px-5 py-2.5 text-xs font-bold text-night transition hover:bg-white"
        >
          Coba lagi
        </Link>
      </div>
    </main>
  );
}
