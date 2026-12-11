import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoryView } from "@/components/story/story-view";
import { SAMPLE_STORY } from "@/lib/sample-story";

export const metadata: Metadata = {
  title: "Contoh AU",
  description:
    "Lihat contoh AU lengkap: narasi, chat WhatsApp, timeline Twitter, karakter, dan ending—tanpa perlu API key.",
};

export default function ContohPage() {
  return (
    <div className="relative min-h-dvh">
      <SiteHeader />
      <div className="no-print border-b border-amber/20 bg-amber/10">
        <p className="mx-auto w-full max-w-6xl px-5 py-2 text-center text-[10px] text-amber-100/90">
          Ini contoh statis “Hujan di Kota Kedua”. Cerita buatanmu akan
          digenerate Gemini sesuai ide & karakter pilihanmu.
        </p>
      </div>
      <StoryView initialStory={SAMPLE_STORY} />
      <SiteFooter />
    </div>
  );
}
