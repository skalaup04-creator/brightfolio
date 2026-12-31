import { describe, expect, it } from "vitest";
import { dubaiDate, greetingFor, parseGreetingCalendar } from "@/lib/greetings";
import calendar from "../../public/greeting-calendar.json";

describe("Logo reveal greeting", () => {
  it("changes at Dubai midnight, regardless of browser timezone", () => {
    expect(dubaiDate(new Date("2027-01-01T19:59:59Z"))).toBe("2027-01-01");
    expect(dubaiDate(new Date("2027-01-01T20:00:00Z"))).toBe("2027-01-02");
    expect(greetingFor(new Date("2027-01-01T19:59:59Z")).title).toBe("Happy New Year!");
    expect(greetingFor(new Date("2027-01-01T20:00:00Z")).title).toBe("Welcome to SkalaUp.");
  });
  it("uses verified dated events and clears them after expiry", () => {
    const events = parseGreetingCalendar(calendar);
    expect(events).toHaveLength(3);
    expect(greetingFor(new Date("2027-02-06T09:00:00Z"), events).title).toBe(
      "Happy Lunar New Year",
    );
    expect(greetingFor(new Date("2027-03-23T09:00:00Z"), events).title).toBe("Happy Holi");
    expect(greetingFor(new Date("2027-10-29T09:00:00Z"), events).title).toBe("Happy Diwali");
    expect(greetingFor(new Date("2027-10-30T09:00:00Z"), events).title).toBe("Welcome to SkalaUp.");
  });
  it("recurs on fixed UAE and worldwide occasions without a download", () => {
    expect(greetingFor(new Date("2028-12-02T08:00:00Z")).title).toBe("Happy UAE National Day");
    expect(greetingFor(new Date("2029-11-03T08:00:00Z")).title).toBe("Happy UAE Flag Day");
    expect(greetingFor(new Date("2030-12-25T08:00:00Z")).title).toBe("Merry Christmas");
  });
  it("rejects unconfirmed Islamic dates, untrusted sources and invalid intervals", () => {
    // Fictional date fixtures exercise validation, not a prediction.
    const event = {
      event: "eidFitr",
      start: "2099-04-01",
      end: "2099-04-03",
      source: "https://www.wam.ae/en/article/test",
      confirmed: true,
    };
    expect(
      parseGreetingCalendar({
        events: [
          { ...event, confirmed: false },
          { ...event, source: "https://example.com" },
          { ...event, end: "2099-02-31" },
          { ...event, end: "2099-05-01" },
        ],
      }),
    ).toEqual([]);
    const confirmed = parseGreetingCalendar({ events: [event] });
    expect(greetingFor(new Date("2099-04-02T08:00:00Z"), confirmed).title).toBe("Eid Mubarak");
    expect(greetingFor(new Date("2099-04-04T08:00:00Z"), confirmed).title).toBe(
      "Welcome to SkalaUp.",
    );
    expect(greetingFor(new Date("2099-04-02T08:00:00Z")).title).toBe("Welcome to SkalaUp.");
  });
});
