import type { Category, District, Region } from "./types";

/**
 * Starter categories. Domestic helper hiring is deliberately excluded because it
 * follows its own regulated scheme in Hong Kong.
 */
export const CATEGORIES: Category[] = [
  { id: "moving", en: "Moving and van hire", zh: "搬屋及貨van" },
  { id: "cleaning", en: "Home cleaning", zh: "家居清潔" },
  { id: "aircon", en: "Aircon cleaning and repair", zh: "冷氣清洗及維修" },
  { id: "handyman", en: "Handyman", zh: "維修雜工" },
  { id: "assembly", en: "Furniture assembly", zh: "傢俬安裝" },
  { id: "delivery", en: "Delivery and errands", zh: "送貨及跑腿" },
  { id: "tutoring", en: "Tutoring", zh: "補習" },
  { id: "pets", en: "Pet sitting and walking", zh: "寵物照顧" },
  { id: "photo", en: "Photo and video", zh: "攝影及錄影" },
  { id: "design", en: "Design and web", zh: "設計及網頁" },
  { id: "tech", en: "Computer and phone help", zh: "電腦及手機支援" },
  { id: "admin", en: "Admin, writing and translation", zh: "文書及翻譯" },
  { id: "gardening", en: "Plants and gardening", zh: "園藝及植物" },
  { id: "events", en: "Events and party help", zh: "活動及派對幫手" },
  { id: "fitness", en: "Fitness and coaching", zh: "健身及教練" },
];

/** The 18 districts of Hong Kong with approximate centres. */
export const DISTRICTS: District[] = [
  { id: "central-western", en: "Central and Western", zh: "中西區", lat: 22.2819, lng: 114.1458 },
  { id: "wan-chai", en: "Wan Chai", zh: "灣仔", lat: 22.2783, lng: 114.1747 },
  { id: "eastern", en: "Eastern", zh: "東區", lat: 22.2877, lng: 114.2112 },
  { id: "southern", en: "Southern", zh: "南區", lat: 22.2476, lng: 114.1558 },
  { id: "yau-tsim-mong", en: "Yau Tsim Mong", zh: "油尖旺", lat: 22.3193, lng: 114.1694 },
  { id: "sham-shui-po", en: "Sham Shui Po", zh: "深水埗", lat: 22.3307, lng: 114.1622 },
  { id: "kowloon-city", en: "Kowloon City", zh: "九龍城", lat: 22.3282, lng: 114.1912 },
  { id: "wong-tai-sin", en: "Wong Tai Sin", zh: "黃大仙", lat: 22.342, lng: 114.195 },
  { id: "kwun-tong", en: "Kwun Tong", zh: "觀塘", lat: 22.3104, lng: 114.225 },
  { id: "kwai-tsing", en: "Kwai Tsing", zh: "葵青", lat: 22.357, lng: 114.126 },
  { id: "tsuen-wan", en: "Tsuen Wan", zh: "荃灣", lat: 22.3714, lng: 114.114 },
  { id: "tuen-mun", en: "Tuen Mun", zh: "屯門", lat: 22.3908, lng: 113.977 },
  { id: "yuen-long", en: "Yuen Long", zh: "元朗", lat: 22.4445, lng: 114.0222 },
  { id: "north", en: "North", zh: "北區", lat: 22.496, lng: 114.138 },
  { id: "tai-po", en: "Tai Po", zh: "大埔", lat: 22.4503, lng: 114.1642 },
  { id: "sha-tin", en: "Sha Tin", zh: "沙田", lat: 22.3871, lng: 114.195 },
  { id: "sai-kung", en: "Sai Kung", zh: "西貢", lat: 22.3814, lng: 114.2705 },
  { id: "islands", en: "Islands", zh: "離島", lat: 22.289, lng: 113.943 },
];

/** Broad regions for quick filters. Islands has its own chip because it is reached by ferry. */
export const REGIONS: Region[] = [
  { id: "hk-island", en: "Hong Kong Island", zh: "港島", districtIds: ["central-western", "wan-chai", "eastern", "southern"] },
  { id: "kowloon", en: "Kowloon", zh: "九龍", districtIds: ["yau-tsim-mong", "sham-shui-po", "kowloon-city", "wong-tai-sin", "kwun-tong"] },
  {
    id: "new-territories",
    en: "New Territories",
    zh: "新界",
    districtIds: ["kwai-tsing", "tsuen-wan", "tuen-mun", "yuen-long", "north", "tai-po", "sha-tin", "sai-kung"],
  },
  { id: "islands", en: "Islands", zh: "離島", districtIds: ["islands"] },
];

export function regionOfDistrict(districtId: string): string | undefined {
  return REGIONS.find((r) => r.districtIds.includes(districtId))?.id;
}

export const HK_CENTER: [number, number] = [114.17, 22.32];

export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function districtById(id: string): District | undefined {
  return DISTRICTS.find((d) => d.id === id);
}
