import { districtById } from "./reference";
import { EXTRA_TRANSLATIONS, NEW_TASK_SEEDS, type TaskSeed } from "./seed-tasks";
import type { Locale, Offer, Profile, Question, Task } from "./types";

/**
 * Sample data only. Every task, person and message below is invented so the
 * browse and detail screens can be developed before the database exists.
 * Times are generated relative to "now" so the list always looks current.
 */

export interface SeedData {
  profiles: Profile[];
  tasks: Task[];
  offers: Offer[];
  questions: Question[];
}

const PROFILES: Profile[] = [
  { id: "p01", name: "Ka Ho W.", rating: 4.9, reviewCount: 212, completionRate: 98, idVerified: true, rebooked: 14 },
  { id: "p02", name: "Mandy L.", rating: 5.0, reviewCount: 64, completionRate: 100, idVerified: true, rebooked: 6 },
  { id: "p03", name: "Siu Ming C.", rating: 4.7, reviewCount: 31, completionRate: 94, idVerified: false },
  { id: "p04", name: "Priya S.", rating: 4.8, reviewCount: 88, completionRate: 97, idVerified: true, rebooked: 9 },
  { id: "p05", name: "Jason N.", rating: 4.6, reviewCount: 17, completionRate: 92, idVerified: false },
  { id: "p06", name: "Yan Yan K.", rating: 5.0, reviewCount: 140, completionRate: 99, idVerified: true, rebooked: 22 },
  { id: "p07", name: "Tom H.", rating: 4.5, reviewCount: 9, completionRate: 90, idVerified: false },
  { id: "p08", name: "Fiona W.", rating: 4.9, reviewCount: 53, completionRate: 96, idVerified: true, rebooked: 4 },
  { id: "p09", name: "Hiu Tung L.", rating: 4.8, reviewCount: 76, completionRate: 98, idVerified: true, rebooked: 11 },
  { id: "p10", name: "Raj P.", rating: 4.7, reviewCount: 41, completionRate: 95, idVerified: true, rebooked: 3 },
  { id: "p11", name: "Mei Ling H.", rating: 5.0, reviewCount: 23, completionRate: 100, idVerified: false },
  { id: "p12", name: "Kelvin O.", rating: 4.4, reviewCount: 12, completionRate: 88, idVerified: false },
  { id: "p13", name: "Sara A.", rating: 4.9, reviewCount: 105, completionRate: 99, idVerified: true, rebooked: 17 },
  { id: "p14", name: "Chun Fai T.", rating: 4.6, reviewCount: 34, completionRate: 93, idVerified: true, rebooked: 2 },
  // People who mostly post tasks
  { id: "c01", name: "Alex T.", rating: 4.9, reviewCount: 12, completionRate: 100, idVerified: true },
  { id: "c02", name: "Chloe M.", rating: 5.0, reviewCount: 5, completionRate: 100, idVerified: false },
  { id: "c03", name: "David Y.", rating: 4.8, reviewCount: 21, completionRate: 100, idVerified: true },
  { id: "c04", name: "Sandy P.", rating: 4.7, reviewCount: 8, completionRate: 100, idVerified: false },
  { id: "c05", name: "Nina W.", rating: 4.9, reviewCount: 15, completionRate: 100, idVerified: true },
  { id: "c06", name: "Marcus L.", rating: 4.8, reviewCount: 9, completionRate: 100, idVerified: false },
  { id: "c07", name: "Grace H.", rating: 5.0, reviewCount: 27, completionRate: 100, idVerified: true },
  { id: "c08", name: "Jonathan K.", rating: 4.6, reviewCount: 6, completionRate: 100, idVerified: false },
  { id: "c09", name: "Yuki S.", rating: 4.9, reviewCount: 18, completionRate: 100, idVerified: true },
  { id: "c10", name: "Brian C.", rating: 4.7, reviewCount: 11, completionRate: 100, idVerified: false },
];

const TASKERS = PROFILES.filter((p) => p.id.startsWith("p"));

const TASK_SEEDS: TaskSeed[] = [
  {
    id: "t01", slug: "move-2-bedroom-flat-sham-shui-po-to-kwun-tong-t01",
    title: "Move a 2 bedroom flat from Sham Shui Po to Kwun Tong",
    description:
      "Moving about 40 boxes plus a sofa, double bed, wardrobe and a fridge. Need a van and two people. The old flat has a lift but no loading bay, so we will need a short wait on the street. New flat in Kwun Tong has a lift and a loading bay.",
    lang: "en", categoryId: "moving", districtId: "sham-shui-po", area: "Near Sham Shui Po MTR",
    dx: 0.004, dy: -0.003, timing: { type: "before", inDays: 5 }, timeOfDay: "morning", budget: 1800,
    postedMinutesAgo: 35, posterId: "c01", access: { floor: 12, lift: true, loadingBay: false }, offers: 4,
  },
  {
    id: "t02", slug: "deep-clean-2-bedroom-flat-t02",
    title: "兩房單位退租前深層清潔",
    description:
      "單位約 450 呎，兩房一廁。需要清潔廚房油煙、浴室水垢同所有窗戶內側。業主會驗樓，所以要求仔細。清潔用品請自備。",
    lang: "zh-HK", categoryId: "cleaning", districtId: "kowloon-city", area: "九龍城區",
    dx: -0.006, dy: 0.004, timing: { type: "on", inDays: 3 }, timeOfDay: "morning", budget: 900,
    postedMinutesAgo: 90, posterId: "c02", access: { floor: 7, lift: true }, offers: 3,
  },
  {
    id: "t03", slug: "clean-3-split-type-aircons-t03",
    title: "Clean 3 split type aircons",
    description:
      "Two bedrooms and one living room unit, all wall mounted split types. One of them drips a little when running, so please check the drain pipe as well.",
    lang: "en", categoryId: "aircon", districtId: "wan-chai", area: "Wan Chai, near Johnston Road",
    dx: 0.003, dy: 0.002, timing: { type: "before", inDays: 7 }, timeOfDay: "afternoon", budget: 700,
    postedMinutesAgo: 140, posterId: "c03", access: { floor: 18, lift: true }, offers: 5,
  },
  {
    id: "t04", slug: "assemble-ikea-pax-wardrobe-t04",
    title: "組裝 IKEA PAX 衣櫃 (200cm)",
    description:
      "已經買咗全套 PAX 衣櫃，包括門同內部抽屜，需要有人上門組裝。我住三樓，冇電梯，運上樓我會自己搞定。",
    lang: "zh-HK", categoryId: "assembly", districtId: "sha-tin", area: "沙田，近沙田站",
    dx: 0.005, dy: -0.004, timing: { type: "flexible" }, timeOfDay: "anytime", budget: 450,
    postedMinutesAgo: 210, posterId: "c04", access: { floor: 3, lift: false }, offers: 2,
  },
  {
    id: "t05", slug: "parcel-tsim-sha-tsui-to-tung-chung-t05",
    title: "Pick up a parcel in Tsim Sha Tsui, deliver to Tung Chung",
    description:
      "A box of about 8 kg, to be collected from a shop in Tsim Sha Tsui and delivered to my flat in Tung Chung. Needs to arrive before 9 pm. I will share the shop details after you are assigned.",
    lang: "en", categoryId: "delivery", districtId: "islands", area: "Tung Chung",
    dx: 0.006, dy: 0.002, timing: { type: "on", inDays: 1 }, timeOfDay: "evening", budget: 220,
    postedMinutesAgo: 20, posterId: "c01", offers: 3,
  },
  {
    id: "t06", slug: "primary-4-english-tutor-t06",
    title: "小四英文補習，每星期一次",
    description:
      "孩子小四，英文閱讀同寫作比較弱。希望每星期一堂，每堂約一小時，可以上門或者去圖書館。有教學經驗優先。",
    lang: "zh-HK", categoryId: "tutoring", districtId: "tai-po", area: "大埔墟附近",
    timing: { type: "flexible" }, timeOfDay: "evening", budget: 300,
    postedMinutesAgo: 480, posterId: "c02", offers: 6,
  },
  {
    id: "t07", slug: "weekday-dog-walking-small-poodle-t07",
    title: "Dog walking on weekday mornings, small poodle",
    description:
      "Friendly 5 kg toy poodle who needs a 30 minute walk on weekday mornings around 8 am. Near Aberdeen promenade. I can leave a key with the building management if needed.",
    lang: "en", categoryId: "pets", districtId: "southern", area: "Aberdeen",
    dx: -0.003, dy: 0.001, timing: { type: "flexible" }, timeOfDay: "morning", budget: 150,
    postedMinutesAgo: 600, posterId: "c03", offers: 2,
  },
  {
    id: "t08", slug: "family-portrait-sai-kung-t08",
    title: "Family portrait session in Sai Kung",
    description:
      "Family of five, including two young children, looking for a one hour outdoor portrait session by the waterfront. Want about 30 edited photos delivered within a week.",
    lang: "en", categoryId: "photo", districtId: "sai-kung", area: "Sai Kung Town waterfront",
    dx: 0.004, dy: -0.002, timing: { type: "on", inDays: 9 }, timeOfDay: "afternoon", budget: 1500,
    postedMinutesAgo: 1500, posterId: "c04", offers: 4,
  },
  {
    id: "t09", slug: "fix-leaking-kitchen-tap-t09",
    title: "Fix leaking kitchen tap and a loose cabinet door",
    description:
      "The mixer tap drips constantly even when closed. One kitchen cabinet hinge has also come loose. Bring basic tools, I will supply any parts you tell me to buy.",
    lang: "en", categoryId: "handyman", districtId: "kowloon-city", area: "To Kwa Wan",
    dx: 0.004, dy: -0.005, timing: { type: "before", inDays: 4 }, timeOfDay: "anytime", budget: 400,
    postedMinutesAgo: 55, posterId: "c01", access: { floor: 5, lift: false }, offers: 2,
  },
  {
    id: "t10", slug: "logo-and-menu-design-for-small-cafe-t10",
    title: "Design a logo and menu for a small cafe",
    description:
      "Opening a small cafe in the new year and need a simple logo plus a one page A4 menu in Chinese and English. Happy to work fully online. Please include examples of past work in your offer.",
    lang: "en", categoryId: "design", districtId: "central-western", area: "Remote",
    remote: true, timing: { type: "before", inDays: 14 }, timeOfDay: "anytime", budget: 2500,
    postedMinutesAgo: 300, posterId: "c03", offers: 7,
  },
  {
    id: "t11", slug: "move-3-seater-sofa-downstairs-t11",
    title: "搬三人位梳化落樓",
    description:
      "舊梳化要搬落樓，再運去附近垃圾站旁邊，距離大約 500 米。大廈有電梯同上落貨位。需要兩個人。",
    lang: "zh-HK", categoryId: "moving", districtId: "yau-tsim-mong", area: "旺角",
    dx: 0.002, dy: 0.004, timing: { type: "on", inDays: 2 }, timeOfDay: "afternoon", budget: 300,
    postedMinutesAgo: 75, posterId: "c04", access: { floor: 9, lift: true, loadingBay: true }, offers: 3,
  },
  {
    id: "t12", slug: "weekly-home-cleaning-2-hours-t12",
    title: "Weekly home cleaning, 2 hours",
    description:
      "Regular weekly clean of a 600 sq ft flat. Floors, bathroom, kitchen and dusting. Same person each week preferred. Task has already been assigned.",
    lang: "en", categoryId: "cleaning", districtId: "tuen-mun", area: "Tuen Mun town centre",
    dx: 0.004, dy: 0.002, timing: { type: "flexible" }, timeOfDay: "morning", budget: 280, status: "assigned",
    postedMinutesAgo: 2900, posterId: "c02", access: { floor: 15, lift: true }, offers: 5,
  },
  {
    id: "t13", slug: "pharmacy-and-supermarket-delivery-t13",
    title: "代買藥房及超市用品並送上門",
    description:
      "家人行動不便，需要有人幫手去附近藥房同超市買一批日用品，送上門。清單會在指派後發給你。已完成。",
    lang: "zh-HK", categoryId: "delivery", districtId: "wong-tai-sin", area: "黃大仙",
    dx: -0.003, dy: 0.003, timing: { type: "on", inDays: -1 }, timeOfDay: "morning", budget: 120, status: "completed",
    postedMinutesAgo: 3300, posterId: "c03", offers: 4,
  },
  {
    id: "t14", slug: "install-ceiling-fan-living-room-t14",
    title: "Install a ceiling fan in the living room",
    description:
      "Fan and mounting kit already purchased. There is an existing light fitting that needs to be removed and the wiring checked. Please mention if you hold an electrical worker registration.",
    lang: "en", categoryId: "handyman", districtId: "tsuen-wan", area: "Tsuen Wan, near the waterfront",
    dx: 0.003, dy: -0.004, timing: { type: "before", inDays: 10 }, timeOfDay: "anytime", budget: 600,
    postedMinutesAgo: 170, posterId: "c01", access: { floor: 22, lift: true }, offers: 3,
  },
  {
    id: "t15", slug: "remove-and-move-window-aircon-t15",
    title: "拆卸窗口式冷氣機並搬運",
    description:
      "窗口式冷氣機一部，需要拆落嚟，搬去同一幢大廈嘅另一層。機器較重，需要兩個人。",
    lang: "zh-HK", categoryId: "aircon", districtId: "eastern", area: "太古城附近",
    dx: 0.002, dy: 0.001, timing: { type: "before", inDays: 6 }, timeOfDay: "afternoon", budget: 350,
    postedMinutesAgo: 400, posterId: "c04", access: { floor: 11, lift: true }, offers: 2,
  },
  {
    id: "t16", slug: "conversational-cantonese-lessons-online-t16",
    title: "Conversational Cantonese lessons for an expat, online",
    description:
      "Beginner to intermediate, focused on daily conversation and tones. Two sessions a week, 45 minutes each, over video call. Please tell me about your teaching approach.",
    lang: "en", categoryId: "tutoring", districtId: "wan-chai", area: "Remote",
    remote: true, timing: { type: "flexible" }, timeOfDay: "evening", budget: 400,
    postedMinutesAgo: 960, posterId: "c03", offers: 5,
  },
];

const OFFER_TEXT_EN = [
  "Hi, I have done a lot of jobs like this and can help. I am based nearby and can confirm details by chat first.",
  "Happy to take this on. I will bring everything needed and will message you before I arrive.",
  "I can do this at the budget you set. Please send a couple of photos if possible so I can plan properly.",
  "Available and local. I have good reviews for similar tasks, please have a look at my profile.",
  "I can start soon and finish quickly. Let me know if the timing is flexible.",
];

const OFFER_TEXT_ZH = [
  "你好，呢類工作我做過好多次，住得好近，可以先傾傾細節。",
  "有興趣接呢單，工具同物料我會自備，到之前會先通知你。",
  "可以按你嘅預算做。方便的話，請發幾張相過嚟，等我預備得更準確。",
  "我有時間，而且附近範圍熟路。歡迎睇睇我嘅評價。",
  "可以盡快開始，亦會做得仔細。時間方面有冇彈性？",
];

const AVAILABILITY_EN = ["Today", "Tomorrow", "This week", "Weekends only", "Evenings"];
const AVAILABILITY_ZH = ["今日", "聽日", "今個星期", "只限週末", "晚上"];

/** How likely a task in each category is to come with photos, and the most it has. */
const PHOTO_ODDS: Record<string, [number, number]> = {
  moving: [0.9, 4], cleaning: [0.85, 3], aircon: [0.85, 3], handyman: [0.9, 4], assembly: [0.85, 3],
  delivery: [0.5, 2], tutoring: [0.15, 1], pets: [0.7, 3], photo: [0.5, 2], design: [0.3, 2],
  tech: [0.5, 2], admin: [0.25, 1], gardening: [0.85, 4], events: [0.5, 3], fitness: [0.2, 1],
};

/** Invented sample photos from /public/sample-photos, chosen the same way every time. */
function photosFor(s: TaskSeed): string[] | undefined {
  const [odds, max] = PHOTO_ODDS[s.categoryId] ?? [0.5, 2];
  let h = 2166136261;
  for (let i = 0; i < s.id.length; i++) {
    h ^= s.id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h >>>= 0;
  if (h % 100 >= odds * 100) return undefined;
  const count = 1 + ((h >>> 8) % max);
  const first = (h >>> 16) % 4;
  return Array.from({ length: count }, (_, i) => `/sample-photos/${s.categoryId}-${((first + i) % 4) + 1}.svg`);
}

const ALL_SEEDS: TaskSeed[] = [...TASK_SEEDS, ...NEW_TASK_SEEDS];

/** Repeatable offset from the district centre, up to about 1 km, so pins don't stack. */
function spread(s: TaskSeed): [number, number] {
  if (s.dx !== undefined || s.dy !== undefined) return [s.dx ?? 0, s.dy ?? 0];
  let h = 2166136261;
  for (let i = 0; i < s.id.length; i++) {
    h ^= s.id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const a = ((h >>> 0) % 1000) / 1000 - 0.5;
  const b = (((h >>> 9) >>> 0) % 1000) / 1000 - 0.5;
  return [a * 0.02, b * 0.016];
}

/** Slug from the English title, whichever language the task was written in. */
function makeSlug(s: TaskSeed): string {
  const english = s.lang === "en" ? s.title : s.tr?.[0] ?? EXTRA_TRANSLATIONS[s.id]?.[0] ?? "";
  const base = english
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 55)
    .replace(/-+$/, "");
  return base ? `${base}-${s.id}` : `task-${s.id}`;
}

function isoDate(now: number, inDays: number): string {
  // Hong Kong is UTC+8, shift before taking the calendar date.
  return new Date(now + 8 * 3600_000 + inDays * 86_400_000).toISOString().slice(0, 10);
}

export function buildSeed(now: number = Date.now()): SeedData {
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

  const tasks: Task[] = ALL_SEEDS.map((s) => {
    const district = districtById(s.districtId);
    const tr = s.tr ?? EXTRA_TRANSLATIONS[s.id];
    const otherLang: Locale = s.lang === "en" ? "zh-HK" : "en";
    const [dx, dy] = spread(s);
    return {
      id: s.id,
      slug: s.slug ?? makeSlug(s),
      photos: photosFor(s),
      translations: tr ? { [otherLang]: { title: tr[0], description: tr[1] } } : undefined,
      title: s.title,
      description: s.description,
      lang: s.lang,
      categoryId: s.categoryId,
      districtId: s.districtId,
      area: s.area,
      lat: (district?.lat ?? 22.32) + dy,
      lng: (district?.lng ?? 114.17) + dx,
      remote: s.remote ?? false,
      timing:
        s.timing.type === "flexible"
          ? { type: "flexible" }
          : { type: s.timing.type, date: isoDate(now, s.timing.inDays ?? 0) },
      timeOfDay: s.timeOfDay ?? "anytime",
      budget: s.budget,
      status: s.status ?? "open",
      postedAt: ago(s.postedMinutesAgo),
      posterId: s.posterId,
      access: s.access,
    };
  });

  const offers: Offer[] = [];
  ALL_SEEDS.forEach((s, ti) => {
    for (let i = 0; i < s.offers; i++) {
      const tasker = TASKERS[(ti + i * 3) % TASKERS.length];
      const textIndex = (ti + i) % OFFER_TEXT_EN.length;
      const zh = s.lang === "zh-HK";
      const adjust = [0, -50, 0, 100, -100, 50, 0][(ti + i) % 7];
      offers.push({
        id: `o-${s.id}-${i + 1}`,
        taskId: s.id,
        taskerId: tasker.id,
        message: zh ? OFFER_TEXT_ZH[textIndex] : OFFER_TEXT_EN[textIndex],
        availability: zh ? AVAILABILITY_ZH[(ti + i) % AVAILABILITY_ZH.length] : AVAILABILITY_EN[(ti + i) % AVAILABILITY_EN.length],
        price: adjust === 0 ? undefined : Math.max(50, s.budget + adjust),
        postedAt: ago(Math.max(5, s.postedMinutesAgo - 10 - i * 17)),
      });
    }
  });

  const questions: Question[] = [
    {
      id: "q-t01-1", taskId: "t01", authorId: "p01",
      text: "Is there parking space near the old building for a 3 tonne van, or will we need to wait on the street?",
      reply: { authorId: "c01", text: "Only a short wait on the street, around 20 minutes. The new place has a loading bay." },
      postedAt: ago(25),
    },
    {
      id: "q-t03-1", taskId: "t03", authorId: "p04",
      text: "Are the units all the same brand? Do you know roughly how long since the last clean?",
      reply: { authorId: "c03", text: "Mixed brands. The last professional clean was about two years ago." },
      postedAt: ago(100),
    },
    {
      id: "q-t04-1", taskId: "t04", authorId: "p02",
      text: "請問衣櫃有冇已經執好喺房入面？定係仲喺客廳？",
      postedAt: ago(150),
    },
    {
      id: "q-t09-1", taskId: "t09", authorId: "p06",
      text: "Do you know the brand of the mixer tap? A model number helps me bring the right washers.",
      postedAt: ago(40),
    },
  ];

  return { profiles: PROFILES, tasks, offers, questions };
}
