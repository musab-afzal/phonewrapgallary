/**
 * Small display helpers shared by the daily report and ledger pages.
 * Dates are always handled as local 'YYYY-MM-DD' strings, never through toJSON()
 * (which is UTC and shifts the day for shops east or west of Greenwich).
 */

export function money(value, decimals = 2) {
  const number = Number(value);
  return (isFinite(number) ? number : 0).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function quantity(value) {
  const number = Number(value);
  return (isFinite(number) ? number : 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function pad(number) {
  return (number < 10 ? "0" : "") + number;
}

/** Date object -> 'YYYY-MM-DD' in local time. */
export function ymd(date = new Date()) {
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

/** Date object -> 'HH:mm' in local time. */
export function hm(date = new Date()) {
  return pad(date.getHours()) + ":" + pad(date.getMinutes());
}

/** 'YYYY-MM-DD' -> Date at local midnight (null when the text is not a date). */
export function parseYmd(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function isYmd(text) {
  return parseYmd(text) !== null;
}

/** 'YYYY-MM-DD' moved by a number of days. */
export function addDays(text, days) {
  const date = parseYmd(text) || new Date();
  date.setDate(date.getDate() + days);
  return ymd(date);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 'YYYY-MM-DD' -> '30 Dec 2026' (with weekday: 'Wed, 30 Dec 2026'). */
export function prettyDate(text, withWeekday = false) {
  const date = parseYmd(String(text || "").slice(0, 10));
  if (!date) return text || "";
  const label = pad(date.getDate()) + " " + MONTHS[date.getMonth()] + " " + date.getFullYear();
  return withWeekday ? WEEKDAYS[date.getDay()] + ", " + label : label;
}

/** First error text of a failed request (the axios interceptor rejects with the response body). */
export function firstError(error, fallback) {
  if (error && error.errors) {
    const keys = Object.keys(error.errors);
    if (keys.length && error.errors[keys[0]] && error.errors[keys[0]].length) {
      return error.errors[keys[0]][0];
    }
  }
  if (error && typeof error.message === "string" && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback || "Something went wrong";
}
