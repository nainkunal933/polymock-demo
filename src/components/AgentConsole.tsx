import { AnimatePresence, motion } from "motion/react";
import { isNow, MESSAGES, reached, TOOL_STEPS, EXEC_ROW_MS, type Message, type Pos } from "../timeline";
import { replay, RECORD_COUNT, TABLES } from "../data";
import { Check, Typewriter, useAfter, useTicker } from "./ui";

/** The agent session: prompts on one side, Polymock's outputs as they arrive. */
export function AgentConsole({ pos }: { pos: Pos }) {
  const visible = MESSAGES.filter((m) => reached(pos, m.at));
  const posKey = `${pos.stage}.${pos.beat}`;
  return (
    <motion.aside
      className="panel console"
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 200, damping: 28 }}
    >
      <div className="console-head">
        <span className="lights"><i /><i /><i /></span>
        <span>AI agent</span>
        <span className="chip" style={{ marginLeft: "auto", fontSize: 13, padding: "4px 10px" }}>
          <span className="dot" style={{ color: "var(--green)" }} /> polymock MCP · stdio
        </span>
      </div>
      <div className="console-body">
        <div className="console-scroll">
          <AnimatePresence initial={false}>
            {visible.map((m) => {
              const i = MESSAGES.indexOf(m);
              const fresh = isNow(pos, m.at);
              return <Delayed key={i} ms={fresh ? m.ms ?? 0 : 0} resetKey={posKey}><Bubble m={m} pos={pos} fresh={fresh} /></Delayed>;
            })}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}

function Delayed({ ms, resetKey, children }: { ms: number; resetKey: string; children: React.ReactNode }) {
  const show = useAfter(ms, resetKey);
  if (!show) return null;
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Bubble({ m, pos, fresh }: { m: Message; pos: Pos; fresh: boolean }) {
  switch (m.kind) {
    case "user":
      return <div className="msg-user">{fresh ? <Typewriter text={m.text} speed={32} /> : m.text}</div>;
    case "agent":
      return (
        <div className="msg-agent">
          <div className="who">Agent</div>
          {fresh ? <Typewriter text={m.text} speed={16} caret={false} /> : m.text}
        </div>
      );
    case "tool":
      return <ToolCall m={m} pos={pos} fresh={fresh} />;
    case "elicit":
      return (
        <div className="msg-elicit">
          <span className="q">{m.question}</span>
          <span className="a">{m.answer}</span>
        </div>
      );
    case "result":
      return <div className="msg-result">↳ {m.text}</div>;
    case "output":
      return m.view === "schema" ? <SchemaOut /> : m.view === "csv" ? <CsvOut /> : <ExecOut animate={fresh} />;
  }
}

function ToolCall({ m, pos, fresh }: { m: Extract<Message, { kind: "tool" }>; pos: Pos; fresh: boolean }) {
  const step = TOOL_STEPS.find((t) => t.name === m.name)!;
  const finishedLater = useAfter(step.doneMs - (m.ms ?? 0), `${pos.stage}.${pos.beat}`);
  const done = !fresh || finishedLater;
  return (
    <div className="msg-tool">
      <div className="tool-line">
        {done ? <Check /> : <span className="spinner" />}
        <span>polymock · <span className="tool-name">{m.name}</span></span>
      </div>
      {fresh && (
        <div className="args">
          {m.args.map(([k, v]) => <div key={k}>{k}: <b>{v}</b></div>)}
        </div>
      )}
    </div>
  );
}

/* ---------------- Tool outputs ---------------- */

function SchemaOut() {
  const files = replay.inventory.length;
  const eligible = replay.inventory.filter((f) => f.eligible).length;
  return (
    <div className="msg-out">
      <div className="out-head"><span className="mono">.polymock/schema.md</span><span>{files} files · {eligible} schema sources</span></div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {TABLES.map((t, i) => (
          <motion.span key={t} className="chip hot mono" style={{ fontSize: 13.5 }}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.1 }}>
            {t}
          </motion.span>
        ))}
      </div>
      <div className="out-foot">relational · SQL Server · 4 create procedures</div>
    </div>
  );
}

function CsvOut() {
  const d = replay.csv.User;
  const cols = [0, 1, 2];
  return (
    <div className="msg-out">
      <div className="out-head"><span className="mono">User_Create.csv</span><span>{RECORD_COUNT} rows</span></div>
      <table className="grid-table">
        <thead><tr>{cols.map((c) => <th key={c} style={{ fontSize: 12, padding: "6px 8px" }}>{d.header[c]}</th>)}</tr></thead>
        <tbody>
          {d.rows.slice(0, 3).map((r, i) => (
            <motion.tr key={r[0]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.15 }}>
              {cols.map((c) => <td key={c} style={{ fontSize: 12, padding: "6px 8px" }}>{r[c]}</td>)}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExecOut({ animate }: { animate: boolean }) {
  return (
    <div className="msg-out">
      <div className="out-head"><span className="mono">docker exec · sqlcmd -d Blog</span><span>FK order</span></div>
      <div style={{ display: "grid", gap: 7 }}>
        {TABLES.map((t, i) => <ExecRow key={t} table={t} index={i} animate={animate} />)}
      </div>
    </div>
  );
}

function ExecRow({ table, index, animate }: { table: string; index: number; animate: boolean }) {
  const ticked = useTicker(RECORD_COUNT, EXEC_ROW_MS / RECORD_COUNT, index * EXEC_ROW_MS, animate);
  const n = animate ? ticked : RECORD_COUNT;
  const done = n >= RECORD_COUNT;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5 }}>
      <span className="mono" style={{ width: 92, color: done ? "var(--text)" : "var(--muted)" }}>{table}</span>
      <div style={{ flex: 1, height: 6, borderRadius: 6, background: "var(--bg)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(n / RECORD_COUNT) * 100}%`, background: done ? "var(--green)" : "linear-gradient(90deg,#6366F1,#F472B6)" }} />
      </div>
      <span className="mono" style={{ width: 44, textAlign: "right" }}>{n}</span>
      <span style={{ width: 18 }}>{done && <Check />}</span>
    </div>
  );
}
