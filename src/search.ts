import { norm, type Entry } from "./model.ts";
export type RecordView = Entry & { private: boolean };
export function hostname(p: Pick<Entry, "url">) {
  try {
    return (
      new URL(p.url).hostname.toLowerCase().replace(/^www\./, "") || "Local"
    );
  } catch {
    return "Other";
  }
}
const fields = new Set(
  "folder website tag tags title url date after before layer has is".split(" "),
);
export const locked = "Unlock Private to use this filter.";
export type Clause = {
  field: string;
  value: string;
  negative: boolean;
  raw: string;
};
function parse(input: string, open: boolean) {
  const clauses: Clause[] = [];
  let i = 0;
  while (i < input.length) {
    if (/\s/.test(input[i])) {
      i++;
      continue;
    }
    const start = i,
      negative = input[i] === "-" && !!input[i + 1] && !/\s/.test(input[i + 1]);
    if (negative) i++;
    const match = /^([a-z]+):/i.exec(input.slice(i));
    let field = match?.[1].toLowerCase() || "";
    if (match && fields.has(field)) {
      i += match[0].length;
      if (field === "tags") field = "tag";
    } else if (input[i] === "#" && input[i + 1]) {
      field = "#";
      i++;
    } else field = "";
    let value = "",
      quoted = false;
    while (i < input.length && (quoted || !/\s/.test(input[i]))) {
      const c = input[i++];
      if (c === '"') quoted = !quoted;
      else if (c === "\\" && ['"', "\\"].includes(input[i]))
        value += input[i++];
      else value += c;
    }
    if (quoted) throw Error("Close the quotation marks.");
    value = norm(value);
    if (!value) throw Error("Enter a value for " + (field || "search") + ".");
    if (field === "layer" && value === "2" && !open) throw Error(locked);
    clauses.push({ field, value, negative, raw: input.slice(start, i) });
  }
  return clauses;
}
function day(d: Date) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function range(field: string, value: string, now: Date) {
  const relative: Record<string, number> = {
    today: 0,
    yesterday: 1,
    last7days: 6,
    last30days: 29,
  };
  if (field === "date" && Object.hasOwn(relative, value)) {
    const from = new Date(now);
    from.setDate(now.getDate() - relative[value]);
    return [day(from), value === "yesterday" ? day(from) : day(now)];
  }
  if (
    !/^\d{4}(-\d\d(-\d\d)?)?$/.test(value) ||
    (field !== "date" && value.length !== 10)
  )
    throw Error("Use a valid calendar date.");
  const [y, m = 1, d = 1] = value.split("-").map(Number);
  const check = new Date(0);
  check.setUTCFullYear(y, m - 1, d);
  const n = y * 10000 + m * 100 + d;
  if (
    !y ||
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() + 1 !== m ||
    check.getUTCDate() !== d
  )
    throw Error("Impossible calendar date.");
  return [
    field === "before" ? -Infinity : n,
    field === "after"
      ? Infinity
      : value.length === 4
        ? n + 1130
        : value.length === 7
          ? n + 30
          : n,
  ];
}
// Native titles may themselves contain slashes. Only unescaped separators denote ancestry.
export function segments(p: Entry) {
  if (p.segments) return p.segments;
  if (typeof p.path !== "string") return undefined;
  return p.path ? p.path.split(/\s+\/\s+/) : [];
}
export const escapeSegment = (s: string) => s.replaceAll("/", "\\/");
export function compile(input: string, open: boolean, now = new Date()) {
  const clauses = parse(input, open);
  let lower = -Infinity,
    upper = Infinity;
  const tests = clauses.map(({ field, value, negative }) => {
    let test: (p: RecordView) => boolean | undefined;
    if (["date", "before", "after"].includes(field)) {
      const [a, b] = range(field, value, now);
      if (!negative && field !== "date") {
        lower = Math.max(lower, a);
        upper = Math.min(upper, b);
        if (lower > upper) throw Error("From must not follow Through.");
      }
      test = (p) => {
        if (!Number.isFinite(p.date) || p.date === 8640000000000000) return;
        const n = day(new Date(p.date));
        return n >= a && n <= b;
      };
    } else if (field === "has" || field === "is") {
      if (value === (field === "has" ? "tag" : "untagged"))
        test = (p) => !!p.tags.length === (field === "has");
      else if (value === (field === "has" ? "folder" : "unfiled"))
        test = (p) => {
          const parts = segments(p);
          return parts && !!parts.length === (field === "has");
        };
      else throw Error("Try has:tag, has:folder, is:untagged or is:unfiled.");
    } else if (field === "layer") {
      if (!["1", "2"].includes(value)) throw Error("Invalid layer.");
      test = (p) => p.private === (value === "2");
    } else if (field === "website") {
      if (/[\s/:@?#]/.test(value)) throw Error("Use a hostname only.");
      let domain: string;
      try {
        domain = new URL("https://" + value).hostname.replace(/^www\./, "");
      } catch {
        throw Error("Use a hostname only.");
      }
      test = (p) => hostname(p) === domain;
    } else if (field === "folder") {
      const path = value
        .split(/(?<!\\)\//)
        .map((s) => s.trim().replaceAll("\\/", "/"));
      if (path.some((t) => !t)) throw Error("Enter each folder name.");
      test = (p) => {
        const parts = segments(p)?.map(norm);
        return (
          parts &&
          (path.length === 1
            ? parts.includes(path[0])
            : path.every((s, i) => s === parts[i]))
        );
      };
    } else if (field === "tag")
      test = (p) => p.tags.some((t) => norm(t) === value);
    else if (field === "#")
      test = (p) => p.tags.some((t) => norm(t).includes(value));
    else if (field === "title" || field === "url")
      test = (p) => norm(p[field as "title" | "url"]).includes(value);
    else
      test = (p) =>
        [p.title, p.url, ...p.tags, p.path || "", hostname(p)].some((t) =>
          norm(t).includes(value),
        );
    return (p: RecordView) => test(p) === !negative;
  });
  return {
    clauses,
    matches: (p: RecordView) =>
      (open || !p.private) && tests.every((test) => test(p)),
  };
}
export function queryFor(input: string, open: boolean) {
  try {
    return { ...compile(input, open), error: "" };
  } catch (e) {
    return {
      clauses: [] as Clause[],
      matches: () => false,
      error: (e as Error).message,
    };
  }
}
