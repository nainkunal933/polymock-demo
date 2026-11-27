/**
 * The demo is a sequence of stages; each stage has a number of "beats".
 * The presenter advances one beat at a time (→ / Space / clicker).
 * Edit this file to change pacing, labels, or the agent conversation.
 */

export interface Pos { stage: number; beat: number }

export interface StageDef {
  id: string;
  label: string;
  beats: number;
  /** Show the agent console on the left for this stage. */
  console: boolean;
  /** Autoplay: milliseconds to hold each beat (index = beat). */
  hold: number[];
}

export const STAGES: StageDef[] = [
  { id: "intro", label: "Problem", beats: 2, console: false, hold: [4000, 6000] },
  { id: "benefit", label: "Benefit", beats: 2, console: false, hold: [8000, 7000] },
  // Beat 0: the prompt. Beats 1–3: analyze, generate, populate.
  { id: "demo", label: "Demo", beats: 4, console: true, hold: [5000, 6500, 8000, 8500] },
  { id: "tryit", label: "Try It", beats: 1, console: false, hold: [12000] },
];

export const reached = (pos: Pos, at: [number, number]) =>
  pos.stage > at[0] || (pos.stage === at[0] && pos.beat >= at[1]);

export const isNow = (pos: Pos, at: [number, number]) => pos.stage === at[0] && pos.beat === at[1];

export const stageIndex = (id: string) => STAGES.findIndex((s) => s.id === id);

export const totalBeats = STAGES.reduce((n, s) => n + s.beats, 0);
export const beatNumber = (pos: Pos) =>
  STAGES.slice(0, pos.stage).reduce((n, s) => n + s.beats, 0) + pos.beat;

/* ------------------------------------------------------------------ */
/* The three Polymock tools, one per demo beat                         */
/* ------------------------------------------------------------------ */

const DEMO = stageIndex("demo");

export interface ToolStep {
  name: "analyze" | "generate" | "populate";
  icon: string;
  text: string;
  /** Beat in which the tool runs. */
  at: [number, number];
  /** Milliseconds into that beat when the tool finishes. */
  doneMs: number;
  /** Shown on the tool's box once it finishes. */
  output: string;
}

export const TOOL_STEPS: ToolStep[] = [
  {
    name: "analyze", icon: "🔍", at: [DEMO, 1], doneMs: 2600, output: "4 tables mapped",
    text: "Inventories project files and maps the schema into .polymock/schema.md.",
  },
  {
    name: "generate", icon: "✨", at: [DEMO, 2], doneMs: 4400, output: "200 rows generated",
    text: "Creates synthetic CSV data from SQL Server create procedures.",
  },
  {
    name: "populate", icon: "🐳", at: [DEMO, 3], doneMs: 5600, output: "200 rows inserted",
    text: "Builds population SQL and runs it in your Docker container.",
  },
];

const tool = (n: ToolStep["name"]) => TOOL_STEPS.find((t) => t.name === n)!;

/* ------------------------------------------------------------------ */
/* Agent conversation shown in the console                             */
/* ------------------------------------------------------------------ */

/** `ms` = delay within the beat before the message appears. */
export type Message = { at: [number, number]; ms?: number } & (
  | { kind: "user"; text: string }
  | { kind: "agent"; text: string }
  | { kind: "tool"; name: ToolStep["name"]; args: [string, string][] }
  | { kind: "elicit"; question: string; answer: string }
  | { kind: "result"; text: string }
  | { kind: "output"; view: "schema" | "csv" | "exec" }
);

export const MESSAGES: Message[] = [
  { kind: "user", at: [DEMO, 0], text: "Populate my Blog sandbox database with 50 realistic records per table." },

  // analyze
  { kind: "agent", at: tool("analyze").at, text: "I'll use Polymock. First I'll map the project's schema." },
  { kind: "tool", at: tool("analyze").at, ms: 500, name: "analyze", args: [["objective", '"Populate Blog sandbox"']] },
  { kind: "output", at: tool("analyze").at, ms: tool("analyze").doneMs, view: "schema" },

  // generate
  {
    kind: "tool", at: tool("generate").at, name: "generate",
    args: [["target_options", '["User","Post","Comment","Interaction"]'], ["engine", '"SQL Server"']],
  },
  { kind: "elicit", at: tool("generate").at, ms: 1000, question: "Choose the table or collection to target.", answer: "User" },
  { kind: "elicit", at: tool("generate").at, ms: 2000, question: "How many records to create?", answer: "50" },
  { kind: "output", at: tool("generate").at, ms: 3000, view: "csv" },
  { kind: "result", at: tool("generate").at, ms: tool("generate").doneMs, text: "Repeated for Post, Comment, Interaction · 200 rows" },

  // populate
  { kind: "tool", at: tool("populate").at, name: "populate", args: [["database", '"Blog"'], ["csv_files", "[4 files]"]] },
  { kind: "elicit", at: tool("populate").at, ms: 900, question: "Which Docker context?", answer: "desktop-linux" },
  { kind: "elicit", at: tool("populate").at, ms: 1700, question: "Which container?", answer: "polymock-blog" },
  { kind: "output", at: tool("populate").at, ms: 2500, view: "exec" },
  { kind: "agent", at: tool("populate").at, ms: tool("populate").doneMs + 300, text: "Done. Blog now has 200 rows across 4 tables." },
];

/** Exec output timing (inside the populate beat). */
export const EXEC_ROW_MS = 700;
