export type Locale = "zh-HK" | "en";

export type TaskStatus = "open" | "assigned" | "completed" | "cancelled";

export type TimingType = "on" | "before" | "flexible";

export type TimeOfDay = "morning" | "afternoon" | "evening" | "anytime";

export interface Category {
  id: string;
  en: string;
  zh: string;
}

export interface Region {
  id: string;
  en: string;
  zh: string;
  districtIds: string[];
}

export interface District {
  id: string;
  en: string;
  zh: string;
  /** Approximate centre, used for map defaults and sample data. */
  lat: number;
  lng: number;
}

export interface Profile {
  id: string;
  /** Abbreviated display name, e.g. "Wing C." */
  name: string;
  rating: number;
  reviewCount: number;
  /** 0 to 100 */
  completionRate: number;
  idVerified: boolean;
  /** Number of times customers have rebooked this person, if any. */
  rebooked?: number;
}

/** Access details that matter in dense Hong Kong housing. */
export interface AccessInfo {
  floor?: number;
  lift?: boolean;
  loadingBay?: boolean;
}

export interface Task {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Language the poster wrote the task in. */
  lang: Locale;
  categoryId: string;
  districtId: string;
  /** Area level description, never an exact address. */
  area: string;
  /** Approximate point, deliberately not the exact address. */
  lat: number;
  lng: number;
  remote: boolean;
  timing: { type: TimingType; /** ISO date, for "on" and "before" */ date?: string };
  timeOfDay: TimeOfDay;
  /** Budget in whole HKD */
  budget: number;
  status: TaskStatus;
  /** The offer the poster accepted, once the task is assigned. */
  assignedOfferId?: string;
  /** ISO timestamp */
  postedAt: string;
  posterId: string;
  access?: AccessInfo;
  /** Photos the poster attached, as site paths like /sample-photos/moving-1.svg. */
  photos?: string[];
  /** Title and description in the other language, when a translation exists. */
  translations?: Partial<Record<Locale, { title: string; description: string }>>;
}

export interface Offer {
  id: string;
  taskId: string;
  taskerId: string;
  message: string;
  availability?: string;
  /** Optional price if different from the task budget, whole HKD */
  price?: number;
  postedAt: string;
}

export interface Question {
  id: string;
  taskId: string;
  authorId: string;
  text: string;
  reply?: { authorId: string; text: string };
  postedAt: string;
}

export interface TaskListItem extends Task {
  offerCount: number;
  poster: Profile;
}
