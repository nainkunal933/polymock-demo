import { AnimatePresence, motion } from "motion/react";
import { byId, pct, RUNS, type UsageRun } from "../data/benefit";
import { Counter } from "../components/ui";

const MAX = Math.max(...RUNS.map((r) => r.tokens));

const FILL: Record<string, string> = {
  script: "#4b4d8a",
  first: "#818cf8",
  followup: "linear-gradient(90deg,#6366F1,#F472B6)",
};

export function Benefit({ beat }: { beat: number }) {
  const script = byId("script");
  const first = byId("first");
  const follow = byId("followup");
  const focus = beat >= 1;

  const deltas = [
    { value: pct(follow.tokens, script.tokens), label: "tokens vs custom script" },
    { value: pct(follow.cost, script.cost), label: "cost vs custom script" },
    { value: pct(follow.tokens, first.tokens), label: "tokens vs Polymock's first run" },
  ];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "10px 60px 0" }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow">The benefit</div>
        <h2 className="h1" style={{ fontSize: 56 }}>Cheaper on every run after the first.</h2>
        <p className="sub" style={{ marginTop: 10 }}>
          The same sandbox-data task in Claude Code, measured per session with <span className="mono">ccusage</span>.
        </p>
      </motion.div>

      <div style={{ display: "grid", gap: 30, marginTop: 60 }}>
        {RUNS.map((r, i) => (
          <Row key={r.id} run={r} index={i} dim={focus && r.id !== "followup"} hot={focus && r.id === "followup"} />
        ))}
      </div>

      <div style={{ marginTop: "auto", marginBottom: 26, minHeight: 150, display: "flex", alignItems: "flex-end" }}>
        <AnimatePresence mode="wait">
          {!focus ? (
            <motion.div
              key="note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 2 }}
              style={{ fontSize: 22, color: "var(--muted)", lineHeight: 1.5, maxWidth: 1100 }}
            >
              The first run costs more because Polymock maps the schema once into{" "}
              <span className="mono" style={{ color: "var(--indigo-3)" }}>.polymock/schema.md</span>.
              After that, the agent calls tools instead of writing and debugging a generator.
            </motion.div>
          ) : (
            <motion.div key="deltas" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, width: "100%" }}>
              {deltas.map((d, i) => (
                <motion.div
                  key={d.label}
                  className="panel"
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.2, type: "spring", stiffness: 220, damping: 20 }}
                  style={{ padding: "22px 26px", borderRadius: 18 }}
                >
                  <div className="mono" style={{ fontSize: 54, fontWeight: 800, lineHeight: 1, color: "var(--text)" }}>
                    {d.value < 0 ? "−" : "+"}<Counter value={Math.abs(d.value)} delay={0.5 + i * 0.2} />%
                  </div>
                  <div style={{ fontSize: 18, color: "var(--muted)", marginTop: 10 }}>{d.label}</div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Row({ run, index, dim, hot }: { run: UsageRun; index: number; dim: boolean; hot: boolean }) {
  const width = (run.tokens / MAX) * 100;
  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: dim ? 0.4 : 1, x: 0 }}
      transition={{ delay: dim || hot ? 0 : 0.3 + index * 0.25, duration: 0.5 }}
      style={{ display: "flex", alignItems: "center", gap: 28 }}
    >
      <div style={{ width: 330, flex: "none" }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{run.label}</div>
        <div style={{ fontSize: 15, color: "var(--muted)", marginTop: 4 }}>{run.note}</div>
      </div>

      <div style={{ flex: 1, height: 68, position: "relative" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ delay: 0.5 + index * 0.25, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: "100%", borderRadius: "0 6px 6px 0", background: FILL[run.id],
            boxShadow: hot ? "0 0 0 3px rgba(244,114,182,.35), 0 0 40px rgba(99,102,241,.45)" : "none",
            transition: "box-shadow .4s",
          }}
        />
      </div>

      <div style={{ width: 330, flex: "none", display: "flex", gap: 26, alignItems: "baseline", justifyContent: "flex-end" }}>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ fontSize: 28, fontWeight: 800 }}>
            <Counter value={run.tokens} delay={0.5 + index * 0.25} duration={1.1} />
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.4, color: "var(--dim)" }}>TOKENS</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ fontSize: 28, fontWeight: 800 }}>${run.cost.toFixed(2)}</div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.4, color: "var(--dim)" }}>COST</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ fontSize: 28, fontWeight: 800 }}>{run.entries}</div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.4, color: "var(--dim)" }}>ENTRIES</div>
        </div>
      </div>
    </motion.div>
  );
}
