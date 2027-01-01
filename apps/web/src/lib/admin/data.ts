// Core sample data for the admin dashboard. Everything is generated from a fixed seed and a
// fixed "now" so the server and the browser render identical values. Replace these exports
// with real queries when a backend is added; views only read through this folder.

export type Range = "7d" | "30d" | "90d" | "12m";
export const RANGES: { value: Range; label: string; short: string; days: number }[] = [
  { value: "7d", label: "Last 7 days", short: "7d", days: 7 },
  { value: "30d", label: "Last 30 days", short: "30d", days: 30 },
  { value: "90d", label: "Last 90 days", short: "90d", days: 90 },
  { value: "12m", label: "Last 12 months", short: "12m", days: 360 },
];
export const rangeInfo = (range: Range) => RANGES.find((r) => r.value === range) ?? RANGES[1]!;

export const DAY = 86_400_000;
/** "Now" to the minute, so real dates read correctly. */
export const NOW = Math.floor(Date.now() / 60_000) * 60_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const two = (n: number) => String(n).padStart(2, "0");

export function fmtShort(ts: number) {
  const d = new Date(ts);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()] ?? ""}`;
}
export function fmtDate(ts: number) {
  return `${fmtShort(ts)} ${new Date(ts).getUTCFullYear()}`;
}
export function fmtDateTime(ts: number) {
  const d = new Date(ts);
  return `${fmtDate(ts)}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
}
export function ago(ts: number) {
  const mins = Math.max(1, Math.round((NOW - ts) / 60_000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 31) return `${days} d ago`;
  return fmtDate(ts);
}
export const num = (n: number) => Math.round(n).toLocaleString("en-US");
export const money = (n: number) => `$${num(n)}`;
export const compact = (n: number) =>
  Math.abs(n) >= 1_000_000
    ? `${(n / 1_000_000).toFixed(2)}M`
    : Math.abs(n) >= 10_000
      ? `${(n / 1000).toFixed(1)}k`
      : num(n);
export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
export const change = (current: number, previous: number) =>
  previous === 0 ? 0 : ((current - previous) / previous) * 100;

export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pick<T>(list: readonly T[], r: number): T {
  return list[Math.min(list.length - 1, Math.floor(r * list.length))] as T;
}

/* ---------- Daily platform metrics (two years, so every range has a previous period) ---------- */

export type Day = {
  ts: number;
  totalUsers: number;
  registrations: number;
  dau: number;
  wau: number;
  mau: number;
  returning: number;
  sessions: number;
  avgSession: number;
  revenue: number;
  mrr: number;
  paid: number;
  hours: number;
  lessons: number;
  cancellations: number;
  upgrades: number;
  downgrades: number;
};

const TOTAL_DAYS = 730;
export const days: Day[] = (() => {
  const r = makeRng(7);
  const out: Day[] = [];
  let total = 8600;
  for (let i = 0; i < TOTAL_DAYS; i++) {
    const g = i / (TOTAL_DAYS - 1);
    const ts = NOW - (TOTAL_DAYS - 1 - i) * DAY;
    const dow = new Date(ts).getUTCDay();
    const wk = dow === 0 || dow === 6 ? 0.84 : 1.06;
    const registrations = Math.round((20 + g * 72) * wk * (0.88 + r() * 0.24));
    total += registrations;
    const dau = Math.round((2100 + g * 6300) * wk * (0.95 + r() * 0.1));
    const paid = Math.round(1480 + g * 5000 + r() * 24);
    const mrr = Math.round(paid * (17.6 + g * 0.9));
    out.push({
      ts,
      totalUsers: total,
      registrations,
      dau,
      wau: Math.round((2100 + g * 6300) * 2.55 * (0.98 + r() * 0.04)),
      mau: Math.round((2100 + g * 6300) * 4.4 * (0.99 + r() * 0.02)),
      returning: Math.round(dau * (0.78 + r() * 0.05)),
      sessions: Math.round(dau * (1.62 + r() * 0.16)),
      avgSession: Math.round((18.5 + g * 5.4 + r() * 1.6) * 10) / 10,
      revenue: Math.round((mrr / 30) * (0.82 + r() * 0.4)),
      mrr,
      paid,
      hours: Math.round(dau * (0.39 + r() * 0.06)),
      lessons: Math.round(dau * (1.9 + r() * 0.3)),
      cancellations: Math.round((3 + g * 5) * (0.6 + r() * 0.8)),
      upgrades: Math.round((2 + g * 6) * (0.6 + r() * 0.8)),
      downgrades: Math.round((1 + g * 2) * (0.5 + r())),
    });
  }
  return out;
})();
export const today = days[days.length - 1] as Day;

export type Point = Day & { label: string };
const SUM: (keyof Day)[] = [
  "registrations",
  "sessions",
  "revenue",
  "hours",
  "lessons",
  "cancellations",
  "upgrades",
  "downgrades",
];
const AVG: (keyof Day)[] = ["dau", "wau", "avgSession", "returning"];

function bucket(list: Day[], size: number): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < list.length; i += size) {
    const part = list.slice(i, i + size);
    const last = part[part.length - 1];
    if (!last) continue;
    const point: Point = {
      ...last,
      label: size >= 28 ? (MONTHS[new Date(last.ts).getUTCMonth()] ?? "") : fmtShort(last.ts),
    };
    for (const key of SUM) point[key] = part.reduce((s, d) => s + d[key], 0);
    for (const key of AVG)
      point[key] = Math.round((part.reduce((s, d) => s + d[key], 0) / part.length) * 10) / 10;
    out.push(point);
  }
  return out;
}

/** The days inside a range. `back` = 1 gives the period just before it. */
export function rangeDays(range: Range, back = 0): Day[] {
  const n = rangeInfo(range).days;
  const end = days.length - back * n;
  return days.slice(end - n, end);
}
/** Chart-ready points: daily for short ranges, weekly for 90 days, monthly for 12 months. */
export function getSeries(range: Range): Point[] {
  const list = rangeDays(range);
  return bucket(list, range === "12m" ? 30 : range === "90d" ? 7 : 1);
}
export function sumOf(list: Day[], key: keyof Day) {
  return list.reduce((s, d) => s + d[key], 0);
}
export function avgOf(list: Day[], key: keyof Day) {
  return list.length ? sumOf(list, key) / list.length : 0;
}

/* ---------- Countries ---------- */

export type Country = {
  code: string;
  name: string;
  share: number;
  region: string;
  price: number;
  currency: string;
};
export const countries: Country[] = [
  { code: "IN", name: "India", share: 21.4, region: "South Asia", price: 9, currency: "INR" },
  { code: "VN", name: "Vietnam", share: 11.8, region: "Southeast Asia", price: 9, currency: "VND" },
  { code: "NG", name: "Nigeria", share: 9.6, region: "Africa", price: 7, currency: "NGN" },
  {
    code: "PH",
    name: "Philippines",
    share: 8.3,
    region: "Southeast Asia",
    price: 9,
    currency: "PHP",
  },
  { code: "PK", name: "Pakistan", share: 7.1, region: "South Asia", price: 7, currency: "PKR" },
  { code: "BR", name: "Brazil", share: 6.4, region: "Latin America", price: 12, currency: "BRL" },
  { code: "CN", name: "China", share: 6.1, region: "East Asia", price: 15, currency: "CNY" },
  {
    code: "ID",
    name: "Indonesia",
    share: 5.2,
    region: "Southeast Asia",
    price: 9,
    currency: "IDR",
  },
  { code: "BD", name: "Bangladesh", share: 4.7, region: "South Asia", price: 7, currency: "BDT" },
  { code: "EG", name: "Egypt", share: 4.1, region: "Middle East", price: 9, currency: "EGP" },
  { code: "TR", name: "Türkiye", share: 3.8, region: "Middle East", price: 12, currency: "TRY" },
  {
    code: "SA",
    name: "Saudi Arabia",
    share: 3.3,
    region: "Middle East",
    price: 19,
    currency: "SAR",
  },
  { code: "NP", name: "Nepal", share: 3.0, region: "South Asia", price: 7, currency: "NPR" },
  { code: "KE", name: "Kenya", share: 2.7, region: "Africa", price: 7, currency: "KES" },
  {
    code: "AE",
    name: "United Arab Emirates",
    share: 2.5,
    region: "Middle East",
    price: 19,
    currency: "AED",
  },
];

/* ---------- Learners ---------- */

export type Plan = "Free" | "Monthly" | "Quarterly" | "Annual";
export type AccountStatus = "Active" | "Suspended" | "Deactivated";
export type Skill = "listening" | "reading" | "writing" | "speaking";
export const SKILLS: {
  key: Skill;
  label: string;
  tone: "mint" | "blue" | "peach" | "lavender";
  color: string;
}[] = [
  { key: "listening", label: "Listening", tone: "mint", color: "var(--chart-1)" },
  { key: "reading", label: "Reading", tone: "blue", color: "var(--chart-2)" },
  { key: "writing", label: "Writing", tone: "peach", color: "var(--chart-3)" },
  { key: "speaking", label: "Speaking", tone: "lavender", color: "var(--chart-4)" },
];
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  country: string;
  registeredAt: number;
  lastLogin: number;
  plan: Plan;
  verified: boolean;
  status: AccountStatus;
  test: "Academic" | "General Training";
  target: number;
  current: number;
  skills: Record<Skill, number>;
  streak: number;
  progress: number;
  hours: number;
  sessions: number;
  device: "Mobile" | "Desktop" | "Tablet";
};

const NAMES: Record<string, [string[], string[]]> = {
  IN: [
    ["Aarav", "Priya", "Rohan", "Ananya", "Vikram", "Meera"],
    ["Sharma", "Patel", "Iyer", "Singh", "Reddy"],
  ],
  VN: [
    ["Minh", "Linh", "Anh", "Thu", "Khoa", "Trang"],
    ["Nguyen", "Tran", "Le", "Pham", "Vo"],
  ],
  NG: [
    ["Chidi", "Ngozi", "Tunde", "Amaka", "Emeka", "Zainab"],
    ["Okafor", "Adeyemi", "Balogun", "Eze", "Okonkwo"],
  ],
  PH: [
    ["Maria", "Jose", "Angelica", "Paolo", "Bea", "Carlo"],
    ["Santos", "Reyes", "Cruz", "Garcia", "Mendoza"],
  ],
  PK: [
    ["Ayesha", "Bilal", "Fatima", "Hamza", "Sana", "Usman"],
    ["Khan", "Ahmed", "Malik", "Hussain", "Raza"],
  ],
  BR: [
    ["Lucas", "Beatriz", "Rafael", "Camila", "Thiago", "Larissa"],
    ["Silva", "Souza", "Oliveira", "Costa", "Almeida"],
  ],
  CN: [
    ["Wei", "Li Na", "Jun", "Xiu", "Hao", "Mei"],
    ["Zhang", "Wang", "Chen", "Liu", "Zhao"],
  ],
  ID: [
    ["Budi", "Siti", "Agus", "Dewi", "Rizky", "Putri"],
    ["Santoso", "Wijaya", "Pratama", "Lestari", "Hidayat"],
  ],
  BD: [
    ["Tanvir", "Nusrat", "Rakib", "Farhana", "Imran", "Sadia"],
    ["Rahman", "Hossain", "Islam", "Chowdhury", "Akter"],
  ],
  EG: [
    ["Omar", "Nour", "Youssef", "Salma", "Karim", "Hana"],
    ["Hassan", "Ibrahim", "Mostafa", "Farouk", "Saleh"],
  ],
  TR: [
    ["Emre", "Zeynep", "Mert", "Elif", "Can", "Defne"],
    ["Yilmaz", "Kaya", "Demir", "Celik", "Aydin"],
  ],
  SA: [
    ["Faisal", "Noura", "Khalid", "Reem", "Saud", "Lama"],
    ["Al-Otaibi", "Al-Harbi", "Al-Qahtani", "Al-Ghamdi", "Al-Zahrani"],
  ],
  NP: [
    ["Sujan", "Anisha", "Bikash", "Sabina", "Prakash", "Nisha"],
    ["Shrestha", "Gurung", "Thapa", "Adhikari", "Karki"],
  ],
  KE: [
    ["Brian", "Wanjiru", "Kevin", "Achieng", "Dennis", "Faith"],
    ["Mwangi", "Otieno", "Kamau", "Njoroge", "Wambui"],
  ],
  AE: [
    ["Ahmed", "Mariam", "Rashid", "Layla", "Hamdan", "Aisha"],
    ["Al-Mansoori", "Al-Nuaimi", "Al-Mazrouei", "Al-Shamsi", "Al-Suwaidi"],
  ],
};
const half = (n: number) => Math.round(n * 2) / 2;

export const seedUsers: AdminUser[] = (() => {
  const r = makeRng(42);
  const out: AdminUser[] = [];
  const seen = new Set<string>();
  const totalShare = countries.reduce((s, c) => s + c.share, 0);
  for (let i = 0; i < 126; i++) {
    let roll = r() * totalShare;
    let country = countries[0] as Country;
    for (const c of countries) {
      roll -= c.share;
      if (roll <= 0) {
        country = c;
        break;
      }
    }
    const pool = NAMES[country.code] ?? [["Alex"], ["Morgan"]];
    let first = pick(pool[0], r());
    let last = pick(pool[1], r());
    // Names double as labels in pickers, so keep every learner's name unique.
    for (let tries = 0; tries < 20 && seen.has(`${first} ${last}`); tries++) {
      first = pick(pool[0], r());
      last = pick(pool[1], r());
    }
    seen.add(`${first} ${last}`);
    const registeredAt = NOW - Math.round(r() ** 1.6 * 520 * DAY) - 3 * 3_600_000;
    const dormant = r();
    const lastLogin = Math.min(
      NOW - 4 * 60_000,
      Math.max(
        registeredAt,
        NOW - Math.round((dormant < 0.5 ? r() * 1.5 : dormant < 0.8 ? r() * 9 : r() * 80) * DAY),
      ),
    );
    const planRoll = r();
    const plan: Plan =
      planRoll < 0.56
        ? "Free"
        : planRoll < 0.79
          ? "Monthly"
          : planRoll < 0.9
            ? "Quarterly"
            : "Annual";
    const statusRoll = r();
    const base = 5 + r() * 2.2;
    const skills = {
      listening: half(Math.min(9, base + 0.5 + r() * 0.8)),
      reading: half(Math.min(9, base + 0.2 + r() * 0.8)),
      writing: half(Math.max(4, base - 0.6 + r() * 0.6)),
      speaking: half(Math.max(4, base - 0.2 + r() * 0.7)),
    };
    const current = half(
      (skills.listening + skills.reading + skills.writing + skills.speaking) / 4,
    );
    const hours = Math.round(4 + r() * (plan === "Free" ? 40 : 140));
    out.push({
      id: `u${1000 + i}`,
      name: `${first} ${last}`,
      email:
        `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "") +
        `${10 + Math.floor(r() * 89)}@example.com`,
      country: country.name,
      registeredAt,
      lastLogin,
      plan,
      verified: r() < 0.86,
      status: statusRoll < 0.9 ? "Active" : statusRoll < 0.96 ? "Suspended" : "Deactivated",
      test: r() < 0.68 ? "Academic" : "General Training",
      target: half(Math.min(9, Math.max(current + 0.5, 6 + r() * 2))),
      current,
      skills,
      streak: dormant < 0.5 ? Math.round(r() * 40) : 0,
      progress: Math.round(12 + r() * 84),
      hours,
      sessions: Math.round(hours * (1.8 + r())),
      device: pick(["Mobile", "Mobile", "Mobile", "Desktop", "Desktop", "Tablet"] as const, r()),
    });
  }
  return out.sort((a, b) => b.registeredAt - a.registeredAt);
})();

export function activityOf(user: AdminUser) {
  const d = (NOW - user.lastLogin) / DAY;
  return d <= 1
    ? "Active today"
    : d <= 7
      ? "Active this week"
      : d <= 30
        ? "Active this month"
        : "Inactive";
}
export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

/* ---------- Team, notifications, audit trail ---------- */

export const team = [
  { id: "t1", name: "Amara Okafor", email: "amara@linguisticpro.example", role: "Admin" },
  { id: "t2", name: "Daniel Reyes", email: "daniel@linguisticpro.example", role: "Admin" },
  { id: "t3", name: "Mei Tanaka", email: "mei@linguisticpro.example", role: "Developer" },
  { id: "t4", name: "Jonas Weber", email: "jonas@linguisticpro.example", role: "Developer" },
  { id: "t5", name: "Sofia Marin", email: "sofia@linguisticpro.example", role: "Content Editor" },
  { id: "t6", name: "Kwame Mensah", email: "kwame@linguisticpro.example", role: "Support Agent" },
];
export const me = team[0]!;

export type NoticeType =
  | "System"
  | "Registration"
  | "Subscription"
  | "Email delivery"
  | "Security"
  | "Error"
  | "Product update"
  | "Announcement";
export type Notice = {
  id: string;
  type: NoticeType;
  title: string;
  body: string;
  ts: number;
  read: boolean;
  severity: "Info" | "Warning" | "Critical";
};
const m = (minutes: number) => NOW - minutes * 60_000;
export const seedNotices: Notice[] = [
  {
    id: "n1",
    type: "Error",
    title: "Speaking upload errors above threshold",
    body: "Audio uploads failed for 2.4% of speaking attempts in the last hour, mostly on Android Chrome 131. The upload worker restarted twice.",
    ts: m(9),
    read: false,
    severity: "Critical",
  },
  {
    id: "n2",
    type: "Subscription",
    title: "38 new paid subscriptions today",
    body: "Annual plans made up 31% of today's upgrades, led by India and Vietnam after the December study-plan campaign.",
    ts: m(26),
    read: false,
    severity: "Info",
  },
  {
    id: "n3",
    type: "Email delivery",
    title: "Bounce rate rising for learning reminders",
    body: "The 'Daily practice reminder' template bounced for 1.9% of recipients in the last send. 212 addresses were moved to the suppression list.",
    ts: m(48),
    read: false,
    severity: "Warning",
  },
  {
    id: "n4",
    type: "Security",
    title: "Unusual sign-in pattern blocked",
    body: "14 failed sign-in attempts for 3 learner accounts from a single network in Lagos. The accounts were locked for 30 minutes.",
    ts: m(95),
    read: false,
    severity: "Warning",
  },
  {
    id: "n5",
    type: "Registration",
    title: "Registrations up 18% week on week",
    body: "812 learners signed up in the past 7 days. Vietnam and the Philippines grew fastest.",
    ts: m(180),
    read: false,
    severity: "Info",
  },
  {
    id: "n6",
    type: "System",
    title: "Scheduled database maintenance",
    body: "Read replicas will be upgraded on 2 Jan 2027 between 02:00 and 02:30 UTC. No downtime is expected.",
    ts: m(320),
    read: true,
    severity: "Info",
  },
  {
    id: "n7",
    type: "Product update",
    title: "Writing Task 2 feedback v3 released",
    body: "Version 4.18.0 shipped the new coherence and cohesion feedback to all paid learners.",
    ts: m(560),
    read: true,
    severity: "Info",
  },
  {
    id: "n8",
    type: "Announcement",
    title: "Holiday support hours published",
    body: "Daniel Reyes published the in-app announcement 'Support hours over the holidays' to all learners.",
    ts: m(900),
    read: true,
    severity: "Info",
  },
  {
    id: "n9",
    type: "Subscription",
    title: "Payment failures for regional cards",
    body: "23 renewals failed for cards issued in Nigeria. Automatic retries are scheduled for tomorrow.",
    ts: m(1300),
    read: true,
    severity: "Warning",
  },
  {
    id: "n10",
    type: "Error",
    title: "Mock exam timer drift fixed",
    body: "The timer drift affecting 0.3% of full mock exams has been resolved in 4.17.2.",
    ts: m(1900),
    read: true,
    severity: "Info",
  },
  {
    id: "n11",
    type: "Security",
    title: "New admin sign-in from a new device",
    body: "Mei Tanaka signed in from a new MacBook in Osaka. Two-step verification passed.",
    ts: m(2600),
    read: true,
    severity: "Info",
  },
  {
    id: "n12",
    type: "Email delivery",
    title: "Newsletter delivered to 31,204 subscribers",
    body: "'December progress round-up' reached 98.6% of subscribers with a 41.2% open rate.",
    ts: m(3900),
    read: true,
    severity: "Info",
  },
];

export type AuditEntry = {
  id: string;
  actor: string;
  role: string;
  type: "User" | "Subscription" | "Email" | "Content" | "Role" | "Settings" | "System";
  action: string;
  resource: string;
  ts: number;
  before: string | null;
  after: string | null;
  ip: string;
  status: "Success" | "Failed";
};
const AUDIT_TEMPLATES: Omit<AuditEntry, "id" | "ts" | "ip" | "actor" | "role" | "status">[] = [
  {
    type: "User",
    action: "Suspended account",
    resource: "Learner · Tunde Balogun",
    before: "Active",
    after: "Suspended",
  },
  {
    type: "User",
    action: "Reactivated account",
    resource: "Learner · Linh Tran",
    before: "Suspended",
    after: "Active",
  },
  {
    type: "Subscription",
    action: "Updated regional price",
    resource: "Monthly plan · South Asia",
    before: "$9.00",
    after: "$8.00",
  },
  {
    type: "Subscription",
    action: "Created discount",
    resource: "NEWYEAR25",
    before: null,
    after: "25% off Annual",
  },
  {
    type: "Email",
    action: "Edited template",
    resource: "Password reset",
    before: "Subject: Reset your password",
    after: "Subject: Let's get you back in, {{first_name}}",
  },
  {
    type: "Email",
    action: "Sent test email",
    resource: "Welcome email",
    before: null,
    after: null,
  },
  {
    type: "Content",
    action: "Published content",
    resource: "Reading passage · Urban beekeeping",
    before: "Draft",
    after: "Published",
  },
  {
    type: "Content",
    action: "Unpublished content",
    resource: "Mock exam · Academic 12",
    before: "Published",
    after: "Unpublished",
  },
  {
    type: "Role",
    action: "Changed permission",
    resource: "Support Agent · Users",
    before: "View",
    after: "View, Edit",
  },
  {
    type: "Role",
    action: "Assigned role",
    resource: "Kwame Mensah",
    before: "No role",
    after: "Support Agent",
  },
  {
    type: "Settings",
    action: "Updated sender address",
    resource: "Email sender",
    before: "hello@linguisticpro.example",
    after: "team@linguisticpro.example",
  },
  {
    type: "Settings",
    action: "Toggled maintenance banner",
    resource: "Platform",
    before: "Off",
    after: "On",
  },
  {
    type: "System",
    action: "Triggered deployment",
    resource: "Release 4.18.0",
    before: "4.17.2",
    after: "4.18.0",
  },
  {
    type: "System",
    action: "Retried failed job",
    resource: "weekly-progress-digest",
    before: "Failed",
    after: "Queued",
  },
  {
    type: "User",
    action: "Exported learner list",
    resource: "Users · 1,204 rows",
    before: null,
    after: null,
  },
];
export const seedAudit: AuditEntry[] = (() => {
  const r = makeRng(99);
  const out: AuditEntry[] = [];
  let ts = NOW - 14 * 60_000;
  for (let i = 0; i < 64; i++) {
    const t = pick(AUDIT_TEMPLATES, r());
    const techy = t.type === "System";
    const actor = pick(
      team.filter((p) => (techy ? p.role === "Developer" : p.role !== "Developer")),
      r(),
    );
    out.push({
      ...t,
      id: `a${i}`,
      actor: actor.name,
      role: actor.role,
      ts,
      ip: `${pick([41, 102, 185, 203, 86], r())}.${Math.floor(r() * 255)}.${Math.floor(r() * 255)}.${Math.floor(r() * 255)}`,
      status: r() < 0.93 ? "Success" : "Failed",
    });
    ts -= Math.round((20 + r() * 520) * 60_000);
  }
  return out;
})();