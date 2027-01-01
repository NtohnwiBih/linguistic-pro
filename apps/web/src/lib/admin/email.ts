// Sample email templates and campaigns for the admin dashboard.
import { DAY, NOW, makeRng } from "./data";

export type Template = {
  id: string;
  group: "Authentication" | "Marketing and engagement";
  name: string;
  subject: string;
  senderName: string;
  senderEmail: string;
  body: string;
  status: "Live" | "Draft";
  updated: number;
};
export const VARIABLES = [
  "{{first_name}}",
  "{{email}}",
  "{{verification_link}}",
  "{{reset_link}}",
  "{{target_band}}",
  "{{streak_days}}",
  "{{plan_name}}",
];

const btn = (label: string, href: string) => `<p><a class="button" href="${href}">${label}</a></p>`;
const t = (
  id: string,
  group: Template["group"],
  name: string,
  subject: string,
  body: string,
  daysAgo: number,
  status: Template["status"] = "Live",
): Template => ({
  id,
  group,
  name,
  subject,
  body,
  status,
  // Empty sender fields fall back to the server’s MAIL_FROM.
  senderName: "",
  senderEmail: "",
  updated: NOW - daysAgo * DAY,
});
const A = "Authentication";
const M = "Marketing and engagement";
export const seedTemplates: Template[] = [
  t(
    "verify",
    A,
    "Email verification",
    "Confirm your email to start practising",
    `<h1>One quick step, {{first_name}}</h1>\n<p>Confirm that <strong>{{email}}</strong> is yours and your study plan will be ready.</p>\n${btn("Confirm my email", "{{verification_link}}")}\n<p class="muted">This link works for 24 hours.</p>`,
    12,
  ),
  t(
    "welcome",
    A,
    "Welcome email",
    "Welcome to LinguisticPro, {{first_name}}",
    `<h1>Big dreams. Small steps.</h1>\n<p>Hi {{first_name}}, your email is confirmed. Ten focused minutes today is a great start.</p>\n${btn("Start my first lesson", "{{app_url}}")}`,
    30,
  ),
  t(
    "reset",
    A,
    "Password reset",
    "Reset your LinguisticPro password",
    `<h1>Let's get you back in</h1>\n<p>We received a request to reset the password for {{email}}.</p>\n${btn("Choose a new password", "{{reset_link}}")}\n<p class="muted">If this wasn't you, you can ignore this email.</p>`,
    44,
  ),
  t(
    "changed",
    A,
    "Password change confirmation",
    "Your password was changed",
    `<h1>Your password was changed</h1>\n<p>Hi {{first_name}}, the password for {{email}} was just updated.</p>\n<p class="muted">Not you? Reset your password straight away: {{reset_link}}</p>`,
    61,
  ),
  t(
    "login",
    A,
    "New login notification",
    "New sign-in to your account",
    `<h1>A new sign-in</h1>\n<p>Hi {{first_name}}, we noticed a sign-in from a new device.</p>\n<p class="muted">If you don't recognise it, reset your password: {{reset_link}}</p>`,
    20,
  ),
  t(
    "security",
    A,
    "Account security alert",
    "Action needed: secure your account",
    `<h1>We paused sign-ins to protect you</h1>\n<p>Several failed attempts were made on {{email}}. Choose a new password to continue.</p>\n${btn("Secure my account", "{{reset_link}}")}`,
    8,
    "Draft",
  ),
  t(
    "newsletter",
    M,
    "Newsletter",
    "Your December progress round-up",
    `<h1>A little better, every month</h1>\n<p>Hi {{first_name}}, here is what learners achieved together this month, plus three tips for Writing Task 2.</p>\n${btn("Read the round-up", "https://linguisticpro.example/insights")}`,
    3,
  ),
  t(
    "product",
    M,
    "Product updates",
    "What's new in LinguisticPro",
    `<h1>Fresh this month</h1>\n<p>Sharper speaking feedback, faster mock exams and a calmer study plan view.</p>\n${btn("See what's new", "https://linguisticpro.example")}`,
    16,
  ),
  t(
    "feature",
    M,
    "New feature announcement",
    "New: coherence feedback for Writing Task 2",
    `<h1>Your essays, clearer</h1>\n<p>{{first_name}}, Lingi can now show where your paragraphs lose their thread, and how to fix it.</p>\n${btn("Try it on an essay", "https://linguisticpro.example/practice")}`,
    5,
  ),
  t(
    "reminder",
    M,
    "Learning reminders",
    "{{first_name}}, keep your {{streak_days}}-day streak going",
    `<h1>Ten minutes is enough</h1>\n<p>You're on a <strong>{{streak_days}}-day streak</strong>. A short listening exercise will keep it alive.</p>\n${btn("Practise now", "https://linguisticpro.example/practice")}`,
    2,
  ),
  t(
    "winback",
    M,
    "Inactive user re-engagement",
    "We saved your place, {{first_name}}",
    `<h1>Pick up where you left off</h1>\n<p>Your plan towards band {{target_band}} is still here. One small step today?</p>\n${btn("Continue my plan", "https://linguisticpro.example/plan")}`,
    27,
  ),
  t(
    "renewal",
    M,
    "Subscription reminders",
    "Your {{plan_name}} plan renews soon",
    `<h1>A quick heads-up</h1>\n<p>Hi {{first_name}}, your <strong>{{plan_name}}</strong> plan renews in 7 days. No action is needed to keep practising.</p>\n${btn("Manage my plan", "https://linguisticpro.example/settings")}`,
    40,
  ),
  t(
    "promo",
    M,
    "Promotional campaigns",
    "New year, new band: 25% off Annual",
    `<h1>Start the year closer to band {{target_band}}</h1>\n<p>Until 10 January, the Annual plan is 25% off with code <strong>NEWYEAR25</strong>.</p>\n${btn("Claim the offer", "https://linguisticpro.example/settings")}`,
    1,
    "Draft",
  ),
];

/** The key the API looks up when it sends each kind of email. */
export const templateKey = (id: string) =>
  ({ verify: "email-verification", reset: "password-reset", changed: "password-changed" })[id] ?? id;

/** Recovers the editable body from the full document that was saved. */
export const bodyOf = (html: string) =>
  html.match(/<span>Pro<\/span>\.<\/div>([\s\S]*)<\/div>\s*<p class="foot">/)?.[1] ?? html;

/** Wraps template HTML in the brand's email styling, with variables filled in. */
export function renderEmail(body: string, values: Record<string, string>) {
  const filled = body.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:20px 12px;background:#faf8f2;font-family:"DM Sans",Arial,sans-serif;color:#1f2b24;font-size:15px;line-height:1.6}
  .card{max-width:520px;margin:auto;background:#fff;border:1px solid #e0e5dc;border-radius:18px;padding:28px 24px}
  .brand{font-weight:800;font-size:20px;letter-spacing:-1px;color:#24503f;margin-bottom:18px}
  .brand span{font-weight:500}
  h1{font-size:22px;line-height:1.25;letter-spacing:-0.6px;margin:0 0 12px}
  h2{font-size:17px;margin:18px 0 8px}
  p{margin:0 0 14px;overflow-wrap:anywhere}
  a{color:#24503f}
  .button{display:inline-block;background:#24503f;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 18px;border-radius:8px}
  .muted,.foot{color:#6c7770;font-size:12px}
  .foot{max-width:520px;margin:16px auto 0;text-align:center}
  </style></head><body><div class="card"><div class="brand">linguistic<span>Pro</span>.</div>${filled}</div>
  <p class="foot">Small steps. Extraordinary possibilities.<br>You receive this email because you have a LinguisticPro account.</p></body></html>`;
}

export type Campaign = {
  id: string;
  name: string;
  type: string;
  audience: string;
  ts: number;
  status: "Sent" | "Scheduled" | "Draft" | "Failed";
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  failed: number;
};
export const campaigns: Campaign[] = (() => {
  const r = makeRng(17);
  const list: [string, string, string, Campaign["status"], number, number][] = [
    ["New year, new band", "Promotion", "Free learners · all countries", "Scheduled", -3, 41200],
    ["December progress round-up", "Newsletter", "All subscribers", "Sent", 4, 31640],
    ["Coherence feedback launch", "Feature announcement", "Paid learners", "Sent", 9, 6410],
    ["We saved your place", "Re-engagement", "Inactive 30+ days", "Sent", 13, 9860],
    [
      "Annual plan renewal notice",
      "Subscription reminder",
      "Annual · renewing in 7 days",
      "Sent",
      16,
      842,
    ],
    ["Speaking challenge week", "Newsletter", "Learners in Southeast Asia", "Sent", 22, 11980],
    ["Mock exam weekend", "Promotion", "Academic learners", "Failed", 27, 18400],
    ["November progress round-up", "Newsletter", "All subscribers", "Sent", 34, 29870],
    ["What's new in November", "Product update", "All learners", "Sent", 41, 44210],
    ["Study plan tips for busy weeks", "Newsletter", "Free learners · South Asia", "Draft", 0, 0],
    ["Black Friday annual offer", "Promotion", "Free learners · all countries", "Sent", 31, 38960],
    ["Welcome series refresh", "Learning reminder", "New this month", "Sent", 47, 5210],
  ];
  return list.map(([name, type, audience, status, daysAgo, size], i) => {
    const done = status === "Sent" || status === "Failed";
    const sent = done ? size : 0;
    const failRate = status === "Failed" ? 0.34 : 0.002 + r() * 0.004;
    const bounced = Math.round(sent * (0.006 + r() * 0.012));
    const failed = Math.round(sent * failRate);
    const delivered = sent - bounced - failed;
    const opened = Math.round(delivered * (0.31 + r() * 0.18));
    return {
      id: `c${i}`,
      name,
      type,
      audience,
      status,
      ts: NOW - daysAgo * DAY,
      sent,
      delivered,
      opened,
      clicked: Math.round(opened * (0.14 + r() * 0.16)),
      bounced,
      failed,
    };
  });
})();