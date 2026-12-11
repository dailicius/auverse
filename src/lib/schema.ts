import { Type, type Schema } from "@google/genai";

const characterSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "Nama panggilan karakter, unik, maksimal 20 karakter.",
    },
    handle: {
      type: Type.STRING,
      description: "Username Twitter tanpa @, huruf/angka/underscore.",
    },
    role: {
      type: Type.STRING,
      description: "Peran dalam cerita, contoh: Tokoh utama, Love interest, Sahabat.",
    },
    age: { type: Type.STRING, description: "Umur, contoh: 22 tahun." },
    bio: {
      type: Type.STRING,
      description: "Bio singkat 1-2 kalimat, gaya bio Twitter.",
    },
    personality: {
      type: Type.STRING,
      description: "Sifat dan kebiasaan, 1-2 kalimat.",
    },
    color: {
      type: Type.STRING,
      description: "Warna aksen avatar dalam hex, contoh: #8B5CF6.",
    },
    emoji: {
      type: Type.STRING,
      description: "Satu emoji yang mewakili karakter.",
    },
  },
  required: [
    "name",
    "handle",
    "role",
    "age",
    "bio",
    "personality",
    "color",
    "emoji",
  ],
};

const chatMessageSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    time: { type: Type.STRING, description: "Jam pesan, format HH.MM." },
    from: {
      type: Type.STRING,
      description:
        "Nama karakter pengirim, harus sama persis dengan nama di daftar characters. Gunakan 'system' untuk pesan sistem.",
    },
    text: {
      type: Type.STRING,
      description:
        "Isi pesan. Untuk kind system, tulis keterangan seperti tanggal atau perubahan grup.",
    },
    kind: {
      type: Type.STRING,
      enum: ["text", "system", "image", "voice", "sticker", "link"],
      description: "Jenis pesan. Mayoritas 'text'.",
    },
    caption: {
      type: Type.STRING,
      description:
        "Keterangan tambahan untuk image/link/voice, boleh string kosong.",
    },
    reaction: {
      type: Type.STRING,
      description: "Satu emoji reaksi untuk pesan ini, boleh string kosong.",
    },
  },
  required: ["time", "from", "text", "kind", "caption", "reaction"],
};

const tweetSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    author: {
      type: Type.STRING,
      description:
        "Nama karakter penulis cuitan, harus sama persis dengan daftar characters, atau 'Warga Timeline' untuk akun fan.",
    },
    handle: {
      type: Type.STRING,
      description: "Username tanpa @ penulis cuitan.",
    },
    time: { type: Type.STRING, description: "Waktu relatif, contoh: 2j, 14m." },
    text: {
      type: Type.STRING,
      description: "Isi cuitan maksimal 280 karakter, terasa organik.",
    },
    likes: { type: Type.INTEGER },
    retweets: { type: Type.INTEGER },
    replies: { type: Type.INTEGER },
    imageCaption: {
      type: Type.STRING,
      description:
        "Jika cuitan menyertakan gambar, tulis caption singkat. Jika tidak, string kosong.",
    },
  },
  required: [
    "author",
    "handle",
    "time",
    "text",
    "likes",
    "retweets",
    "replies",
    "imageCaption",
  ],
};

const sceneSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Judul scene, singkat dan menarik." },
    summary: {
      type: Type.STRING,
      description: "Ringkasan scene 1-2 kalimat.",
    },
    setting: {
      type: Type.STRING,
      description: "Lokasi dan waktu, contoh: Kafe, 21.00, hujan.",
    },
    narration: {
      type: Type.STRING,
      description:
        "Narasi prosa 2-3 paragraf pendek, sudut pandang orang ketiga. Pisahkan paragraf dengan \\n\\n.",
    },
    chat: {
      type: Type.ARRAY,
      description:
        "6-10 pesan chat WhatsApp yang membangun scene. Harus terasa seperti percakapan nyata.",
      items: chatMessageSchema,
    },
    tweets: {
      type: Type.ARRAY,
      description: "2-3 cuitan Twitter tentang atau dari scene ini.",
      items: tweetSchema,
    },
  },
  required: ["title", "summary", "setting", "narration", "chat", "tweets"],
};

const galleryItemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: {
      type: Type.STRING,
      description: "Slug unik huruf kecil tanpa spasi, contoh: scene-1-hujan.",
    },
    label: {
      type: Type.STRING,
      description: "Judul singkat gambar dalam bahasa cerita.",
    },
    prompt: {
      type: Type.STRING,
      description:
        "Prompt gambar dalam bahasa Inggris yang sangat visual dan detail. Tanpa teks di dalam gambar.",
    },
    sceneIndex: {
      type: Type.INTEGER,
      description: "Indeks scene terkait, dimulai dari 0.",
    },
  },
  required: ["id", "label", "prompt", "sceneIndex"],
};

export const storySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Judul AU yang kuat dan unik." },
    tagline: {
      type: Type.STRING,
      description: "Satu kalimat pendek yang bikin penasaran.",
    },
    synopsis: {
      type: Type.STRING,
      description: "Sinopsis 2-4 kalimat tanpa spoiler ending.",
    },
    genres: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 genre.",
    },
    tropes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-4 trope populer, contoh: enemies to lovers, fake dating.",
    },
    warning: {
      type: Type.STRING,
      description: "Peringatan konten singkat, atau 'Tidak ada'.",
    },
    universe: {
      type: Type.STRING,
      description: "Penjelasan singkat dunia/alternate universe-nya, 1-2 kalimat.",
    },
    characters: {
      type: Type.ARRAY,
      description: "3-5 karakter utama.",
      items: characterSchema,
    },
    scenes: {
      type: Type.ARRAY,
      description: "Scene cerita berurutan sesuai jumlah yang diminta.",
      items: sceneSchema,
    },
    ending: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        summary: { type: Type.STRING, description: "Ringkasan ending 1-2 kalimat." },
        note: {
          type: Type.STRING,
          description: "Pesan emosional penutup untuk pembaca, 1 kalimat.",
        },
      },
      required: ["title", "summary", "note"],
    },
    coverPrompt: {
      type: Type.STRING,
      description:
        "Prompt bahasa Inggris untuk gambar sampul 3:4, sinematik, tanpa teks.",
    },
    coverLabel: { type: Type.STRING, description: "Caption sampul singkat." },
    gallery: {
      type: Type.ARRAY,
      description: "3-5 ide gambar adegan penting, tanpa teks di gambar.",
      items: galleryItemSchema,
    },
  },
  required: [
    "title",
    "tagline",
    "synopsis",
    "genres",
    "tropes",
    "warning",
    "universe",
    "characters",
    "scenes",
    "ending",
    "coverPrompt",
    "coverLabel",
    "gallery",
  ],
};
