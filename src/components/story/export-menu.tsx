"use client";

import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  FileJson,
  Printer,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Story } from "@/lib/types";
import { storyFilename, storyJson, storyToHtml } from "@/lib/export";
import { downloadBlob } from "@/lib/utils";

const items = [
  {
    id: "json",
    label: "JSON cerita",
    description: "Teks lengkap, tanpa gambar",
    icon: FileJson,
  },
  {
    id: "json-images",
    label: "JSON + gambar",
    description: "Backup lengkap dengan base64",
    icon: FileJson,
  },
  {
    id: "html",
    label: "HTML cantik",
    description: "Satu file, siap dibuka & dicetak",
    icon: FileCode2,
  },
  {
    id: "print",
    label: "Cetak / PDF",
    description: "Lewat dialog print browser",
    icon: Printer,
  },
] as const;

export function ExportMenu({ story }: { story: Story }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleAction(id: (typeof items)[number]["id"]) {
    const filename = storyFilename(story);
    if (id === "json") {
      downloadBlob(
        `${filename}.json`,
        storyJson(story, false),
        "application/json",
      );
    } else if (id === "json-images") {
      downloadBlob(
        `${filename}-lengkap.json`,
        storyJson(story, true),
        "application/json",
      );
    } else if (id === "html") {
      downloadBlob(`${filename}.html`, storyToHtml(story), "text/html");
    } else if (id === "print") {
      setOpen(false);
      window.print();
      return;
    }
    setOpen(false);
  }

  async function copySynopsis() {
    try {
      await navigator.clipboard.writeText(
        `${story.title}\n\n${story.tagline}\n\n${story.synopsis}`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard tidak tersedia */
    }
  }

  return (
    <div className="flex items-center gap-2" ref={ref}>
      <button
        type="button"
        onClick={copySynopsis}
        className="hidden items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-[11px] font-semibold text-mist transition hover:border-white/25 hover:text-cream sm:inline-flex"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-wa" /> Tersalin
          </>
        ) : (
          <>
            <Copy className="size-3.5" /> Salin sinopsis
          </>
        )}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-2 text-[11px] font-bold text-night transition hover:bg-white"
        >
          <Download className="size-3.5" />
          Ekspor
          <ChevronDown
            className={`size-3 transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-64 animate-pop overflow-hidden rounded-2xl border border-white/12 bg-panel p-1.5 shadow-2xl">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAction(item.id)}
                  className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.07]"
                >
                  <Icon className="mt-0.5 size-3.5 shrink-0 text-mist" />
                  <span>
                    <span className="block text-[11px] font-semibold text-cream">
                      {item.label}
                    </span>
                    <span className="block text-[9.5px] text-mist">
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
