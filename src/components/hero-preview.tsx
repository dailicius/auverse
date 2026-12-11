import {
  CheckCheck,
  Heart,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Repeat2,
  Sparkles,
} from "lucide-react";

const messages = [
  {
    from: "Rani",
    text: "lo serius mau pindah ke Jakarta?",
    time: "21.04",
    mine: false,
    reaction: "😭",
  },
  {
    from: "me",
    text: "iye. besok pagi flight-nya",
    time: "21.05",
    mine: true,
  },
  {
    from: "Rani",
    text: "terus gue?",
    time: "21.05",
    mine: false,
  },
  {
    from: "me",
    text: "udah gue titip ke kamu. jangan lupa disiram tiap pagi 🌱",
    time: "21.06",
    mine: true,
  },
];

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[430px] animate-fade-up px-4 pt-10 sm:px-0">
      <div className="pointer-events-none absolute -left-16 top-24 size-56 rounded-full bg-violet/25 blur-[90px]" />
      <div className="pointer-events-none absolute -right-10 bottom-10 size-48 rounded-full bg-wa/20 blur-[80px]" />

      <div className="relative animate-float-slow">
        <div className="relative rounded-[2.7rem] border border-white/15 bg-[#05080d] p-2 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]">
          <div className="relative overflow-hidden rounded-[2.2rem] bg-[#0b141a]">
            <div className="flex items-center justify-between px-5 pb-1 pt-2 text-[10px] font-semibold text-white/80">
              <span>21.07</span>
              <span className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-3 rounded-[2px] bg-white/80" />
                <span className="inline-block h-2.5 w-4 rounded-[3px] border border-white/70" />
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-white/5 bg-[#202c33] px-3 py-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-amber-300 text-[11px] font-extrabold text-black">
                RN
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-white">
                  rantau &amp; rani
                </p>
                <p className="truncate text-[9px] text-white/50">
                  Rani, kamu, +1 lainnya
                </p>
              </div>
              <MoreHorizontal className="size-4 text-white/60" />
            </div>

            <div className="wa-wallpaper space-y-2 px-3 py-4">
              <div className="mx-auto w-fit rounded-md bg-[#182229] px-2.5 py-1 text-[9px] text-white/60">
                Hari ini
              </div>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`relative max-w-[82%] rounded-lg px-2.5 py-1.5 text-[11px] leading-snug text-white/90 ${
                      message.mine
                        ? "chat-tail-out rounded-tr-none bg-[#005c4b]"
                        : "chat-tail-in rounded-tl-none bg-[#202c33]"
                    }`}
                  >
                    {!message.mine && (
                      <p className="mb-0.5 text-[9.5px] font-bold text-emerald-300">
                        {message.from}
                      </p>
                    )}
                    <p>{message.text}</p>
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-[8px] text-white/45">
                      {message.time}
                      {message.mine && <CheckCheck className="size-2.5 text-sky-400" />}
                    </p>
                    {message.reaction && (
                      <span className="absolute -bottom-2 right-1 rounded-full bg-[#233138] px-1.5 py-0.5 text-[9px]">
                        {message.reaction}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-1.5 pl-1 pt-1 text-white/40">
                <span className="flex gap-0.5">
                  <span className="size-1 animate-blink rounded-full bg-white/50" />
                  <span
                    className="size-1 animate-blink rounded-full bg-white/50"
                    style={{ animationDelay: "160ms" }}
                  />
                  <span
                    className="size-1 animate-blink rounded-full bg-white/50"
                    style={{ animationDelay: "320ms" }}
                  />
                </span>
                <span className="text-[8.5px]">Rani sedang menulis…</span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[#0b141a] px-3 pb-4 pt-2">
              <div className="flex flex-1 items-center gap-2 rounded-full bg-[#202c33] px-3 py-2 text-[10px] text-white/35">
                <span className="text-white/40">😊</span>
                Ketik pesan
                <span className="ml-auto text-white/30">📎</span>
              </div>
              <span className="grid size-8 place-items-center rounded-full bg-wa text-black">
                <Mic className="size-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -right-2 top-6 w-[188px] rotate-[4deg] animate-float rounded-2xl border border-white/10 bg-[#0d0d0f]/95 p-3 shadow-2xl backdrop-blur sm:-right-8">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-[9px] font-black text-white">
            DR
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[10px] font-bold text-white">
              dara
              <span className="grid size-2.5 place-items-center rounded-full bg-x text-[6px]">
                ✓
              </span>
            </p>
            <p className="text-[8px] text-white/45">@darawrites · 2j</p>
          </div>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-white/85">
          aku nggak pulang ke rumah yang sama lagi, tapi aku masih hafal jalan
          pulang ke kamu.
          <span className="ml-0.5 text-x">#AU</span>
        </p>
        <div className="mt-2 flex items-center justify-between text-[8px] text-white/40">
          <span className="flex items-center gap-1">
            <MessageCircle className="size-2.5" /> 128
          </span>
          <span className="flex items-center gap-1">
            <Repeat2 className="size-2.5" /> 1.2rb
          </span>
          <span className="flex items-center gap-1 text-rose-400">
            <Heart className="size-2.5 fill-rose-400" /> 9.4rb
          </span>
        </div>
      </div>

      <div className="absolute -left-1 bottom-16 flex -rotate-[5deg] items-center gap-2 rounded-2xl border border-white/10 bg-panel/90 px-3 py-2 shadow-xl backdrop-blur sm:-left-8">
        <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-violet to-pink">
          <Sparkles className="size-3.5 text-white" />
        </span>
        <div>
          <p className="text-[9px] font-semibold text-cream">Sampul sedang dilukis</p>
          <p className="text-[8px] text-mist">Gemini · 3:4</p>
        </div>
      </div>
    </div>
  );
}
