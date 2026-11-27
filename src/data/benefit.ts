// Claude Code session usage measured with `bunx ccusage session --id <id>`.
// Same task each time: generate sandbox data for the blog example.

export interface UsageRun {
  id: string;
  label: string;
  note: string;
  tokens: number;
  cost: number;
  entries: number;
  session: string;
}

export const RUNS: UsageRun[] = [
  {
    id: "script",
    label: "Custom Python script",
    note: "Agent writes its own generator",
    tokens: 413_124,
    cost: 0.33,
    entries: 7,
    session: "ba402dbb",
  },
  {
    id: "first",
    label: "Polymock · first run",
    note: "Builds .polymock/schema.md",
    tokens: 584_700,
    cost: 0.48,
    entries: 9,
    session: "215ad022",
  },
  {
    id: "followup",
    label: "Polymock · follow-up run",
    note: "Starts from .polymock/ artifacts",
    tokens: 303_300,
    cost: 0.26,
    entries: 5,
    session: "f47b76a3",
  },
];

export const byId = (id: string) => RUNS.find((r) => r.id === id)!;

/** Percent change from `base` to `value`, rounded (negative = saving). */
export const pct = (value: number, base: number) => Math.round(((value - base) / base) * 100);
