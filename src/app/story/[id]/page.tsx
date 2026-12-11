import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoryLoader } from "@/components/story/story-view";

export const metadata: Metadata = {
  title: "Cerita AU",
  description:
    "Baca AU-mu dalam tampilan chat WhatsApp, timeline Twitter, dan narasi lengkap.",
};

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="relative min-h-dvh">
      <SiteHeader />
      <StoryLoader id={id} />
      <SiteFooter />
    </div>
  );
}
