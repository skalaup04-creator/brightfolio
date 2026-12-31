/** Greetings are selected using UAE civil dates and never inferred from device timezone. */
const messages = {
  welcome: {
    title: "Welcome to SkalaUp.",
    message: "Let’s turn your ideas into reality.",
    priority: 0,
  },
  newYear: {
    title: "Happy New Year!",
    message: "Wishing you a year of growth, joy and new possibilities.",
    priority: 50,
  },
  ramadan: {
    title: "Ramadan Kareem",
    message: "Wishing you and your loved ones peace and blessings.",
    priority: 60,
  },
  eidFitr: {
    title: "Eid Mubarak",
    message: "May this Eid bring joy, peace and togetherness.",
    priority: 100,
  },
  eidAdha: {
    title: "Eid Al Adha Mubarak",
    message: "May this blessed occasion bring peace and prosperity.",
    priority: 100,
  },
  nationalDay: {
    title: "Happy UAE National Day",
    message: "Celebrating unity, progress and a brighter future.",
    priority: 90,
  },
  flagDay: {
    title: "Happy UAE Flag Day",
    message: "Celebrating unity, pride and the spirit of the UAE.",
    priority: 80,
  },
  christmas: {
    title: "Merry Christmas",
    message: "Wishing all who celebrate a season of peace and joy.",
    priority: 50,
  },
  diwali: {
    title: "Happy Diwali",
    message: "May the festival of lights bring happiness and prosperity.",
    priority: 70,
  },
  lunarNewYear: {
    title: "Happy Lunar New Year",
    message: "Wishing you happiness, good health and prosperity.",
    priority: 70,
  },
  holi: {
    title: "Happy Holi",
    message: "Wishing all who celebrate a joyful festival of colours.",
    priority: 70,
  },
  hijriNewYear: {
    title: "Happy Islamic New Year",
    message: "Wishing you a peaceful and blessed year ahead.",
    priority: 70,
  },
} as const;
export type Greeting = (typeof messages)[keyof typeof messages];
export type DatedGreeting = {
  event: Exclude<
    keyof typeof messages,
    "welcome" | "newYear" | "nationalDay" | "flagDay" | "christmas"
  >;
  start: string;
  end: string;
  source: string;
  confirmed: true;
};
const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dubai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function dubaiDate(now = new Date()): string {
  const parts = dateFormat.formatToParts(now);
  return ["year", "month", "day"]
    .map((kind) => parts.find((part) => part.type === kind)?.value)
    .join("-");
}
const validDate = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const datedKeys = new Set([
  "ramadan",
  "eidFitr",
  "eidAdha",
  "diwali",
  "lunarNewYear",
  "holi",
  "hijriNewYear",
]);
const islamicKeys = new Set(["ramadan", "eidFitr", "eidAdha", "hijriNewYear"]);
export function parseGreetingCalendar(value: unknown): DatedGreeting[] {
  if (!value || typeof value !== "object" || !("events" in value) || !Array.isArray(value.events))
    return [];
  return value.events.filter((entry): entry is DatedGreeting => {
    if (
      !entry ||
      typeof entry !== "object" ||
      !datedKeys.has(entry.event) ||
      entry.confirmed !== true ||
      !validDate(entry.start) ||
      !validDate(entry.end) ||
      entry.start > entry.end ||
      typeof entry.source !== "string"
    )
      return false;
    const days = (Date.parse(entry.end) - Date.parse(entry.start)) / 86400000 + 1;
    if (days > (entry.event === "ramadan" ? 30 : 3)) return false;
    try {
      const url = new URL(entry.source);
      if (url.protocol !== "https:") return false;
      const host = url.hostname;
      // Islamic occasions require UAE official confirmation, not computed Hijri estimates.
      return islamicKeys.has(entry.event)
        ? host === "wam.ae" || host === "www.wam.ae" || host === "u.ae" || host.endsWith(".gov.ae")
        : host.endsWith(".gov.in") ||
            host.endsWith(".gov.hk") ||
            host === "info.gov.hk" ||
            host === "www.info.gov.hk";
    } catch {
      return false;
    }
  });
}
export function greetingFor(now = new Date(), calendar: DatedGreeting[] = []): Greeting {
  const today = dubaiDate(now);
  const monthDay = today.slice(5);
  const candidates: Greeting[] = [messages.welcome];
  // Fixed occasions recur by civil date each year; the two New Year days straddle the year boundary.
  if (monthDay === "12-31" || monthDay === "01-01") candidates.push(messages.newYear);
  if (monthDay === "12-02" || monthDay === "12-03") candidates.push(messages.nationalDay);
  if (monthDay === "11-03") candidates.push(messages.flagDay);
  if (monthDay === "12-25") candidates.push(messages.christmas);
  for (const event of calendar) {
    if (today >= event.start && today <= event.end) candidates.push(messages[event.event]);
  }
  return candidates.sort((a, b) => b.priority - a.priority)[0]!;
}
