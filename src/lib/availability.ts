/**
 * "Available from 1 March 2027", read off the listing and onto the photo.
 *
 * A house that is let until March still sits in the grid looking free today,
 * and the one line that says otherwise is buried in a description nobody reads
 * from a thumbnail. There is no availability column to read — the owner's own
 * wording in the description is the whole record — so it is parsed here, once,
 * on the server, and rides along with the listing the way `amenities` does.
 * Only a date still ahead of us is kept; everything else is simply absent.
 */

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_PATTERN =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";

/**
 * `available [again] [from] [early|mid|late] [13] December [2026]`.
 *
 * The lookbehinds throw out "not available 24 December", "was available May
 * to October" and "no longer available"; every other past date falls out
 * later, when the result is checked against today.
 */
const AVAILABLE = new RegExp(
  String.raw`(?<!not\s)(?<!was\s)(?<!were\s)(?<!longer\s)(?<!un)\bavailable\s+(?:again\s+)?(?:from\s+|on\s+)?` +
    String.raw`(?:(early|mid|late)[\s-]+)?` +
    String.raw`(?:(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?)?` +
    String.raw`(${MONTH_PATTERN})\b\.?` +
    String.raw`(?:\s+(\d{4}))?`,
  "i",
);

/** How far ahead a year-less date may be rolled into next year. */
const ROLL_FORWARD_MONTHS = 4;

export type Availability = {
  /** ISO date, so the card can compare it against today. */
  date: string;
  /** How it reads on the photo: "13 Dec", "Mid-Dec", "Mar". */
  label: string;
};

const monthIndex = (word: string) =>
  SHORT_MONTHS.findIndex(
    (m) => m.toLowerCase() === word.slice(0, 3).toLowerCase(),
  );

/**
 * The availability date a listing's description names, if it is still ahead.
 *
 * `now` is an argument rather than a call so the result is deterministic —
 * these pages are prerendered, and a value that changed between two renders of
 * the same build would be a hydration mismatch waiting to happen.
 */
export function parseAvailability(
  description: string | null | undefined,
  now: Date = new Date(),
): Availability | null {
  if (!description) return null;
  // A listing that says it is free today is free today, whatever windows it
  // lists further down. A short-term calendar ("available now until 18
  // December, available 18 January to 6 February") would otherwise be stamped
  // with a date months out while the keys are on the desk.
  if (/\bavailable\s+now\b/i.test(description)) return null;
  const m = AVAILABLE.exec(description);
  if (!m) return null;

  const [, qualifier, dayStr, monthWord, yearStr] = m;
  const month = monthIndex(monthWord);
  if (month < 0) return null;
  // "May" is also an ordinary verb ("availability may be extended"), so a bare
  // one is only believed when a day or a year stands next to it.
  if (month === 4 && !dayStr && !yearStr && !qualifier) return null;

  const q = qualifier?.toLowerCase();
  const day = dayStr
    ? Number(dayStr)
    : q === "mid"
      ? 15
      : q === "late"
        ? 25
        : 1;
  if (day < 1 || day > 31) return null;

  const short = SHORT_MONTHS[month];
  const label = dayStr
    ? `${Number(dayStr)} ${short}`
    : q
      ? `${q[0].toUpperCase()}${q.slice(1)}-${short}`
      : short;

  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const at = (year: number) => new Date(Date.UTC(year, month, day));

  let when = at(yearStr ? Number(yearStr) : today.getUTCFullYear());
  if (!yearStr && when <= today) {
    // No year written. "Available from January", read in December, means the
    // January a few weeks away — but "available 16 October", read after that
    // October, is last season's wording, not a booking ten months out.
    const next = at(today.getUTCFullYear() + 1);
    const monthsAhead =
      (next.getUTCFullYear() - today.getUTCFullYear()) * 12 +
      (next.getUTCMonth() - today.getUTCMonth());
    if (monthsAhead > ROLL_FORWARD_MONTHS) return null;
    when = next;
  }
  if (when <= today) return null;

  return { date: when.toISOString().slice(0, 10), label };
}
