import { useEffect, useState } from "react";
import { greetingFor, parseGreetingCalendar, type DatedGreeting } from "@/lib/greetings";

export function RevealGreeting() {
  const [now, setNow] = useState(() => new Date());
  const [calendar, setCalendar] = useState<DatedGreeting[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const url = new URL("greeting-calendar.json", window.location.href);
        const response = await fetch(url, { cache: "no-cache", signal: controller.signal });
        if (!response.ok) return;
        const data: unknown = await response.json();
        if (!controller.signal.aborted) setCalendar(parseGreetingCalendar(data));
      } catch {
        // Fixed-date greetings and the welcome message work offline too.
      }
    };
    void refresh();
    const tick = window.setInterval(() => setNow(new Date()), 30000);
    const refreshTimer = window.setInterval(() => void refresh(), 15 * 60 * 1000);
    return () => {
      controller.abort();
      window.clearInterval(tick);
      window.clearInterval(refreshTimer);
    };
  }, []);
  const greeting = greetingFor(now, calendar);
  return (
    <div
      className="reveal-greeting"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      key={greeting.title}
    >
      <p className="reveal-greeting-title">{greeting.title}</p>
      <p className="reveal-greeting-message">{greeting.message}</p>
    </div>
  );
}
