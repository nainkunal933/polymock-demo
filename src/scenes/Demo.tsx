import { motion } from "motion/react";
import { stageIndex, TOOL_STEPS, type ToolStep } from "../timeline";
import { Check, useAfter } from "../components/ui";

const DEMO = stageIndex("demo");

/**
 * The single demo slide. Beat 0 shows the prompt; beats 1–3 run analyze,
 * generate and populate. The agent console on the left shows the details.
 */
export function Demo({ beat }: { beat: number }) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 6px" }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow">One prompt</div>
        <h2 className="h1">Your agent drives three<br />Polymock tools.</h2>
        <p className="sub" style={{ maxWidth: 760 }}>
          Polymock runs locally over STDIO. It needs no API key, because the host agent handles the model.
        </p>
      </motion.div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 40, marginTop: 44 }}>
        {TOOL_STEPS.map((t, i) => (
          <ToolBox key={t.name} tool={t} index={i} beat={beat} />
        ))}
      </div>
    </div>
  );
}

function ToolBox({ tool, index, beat }: { tool: ToolStep; index: number; beat: number }) {
  const runBeat = tool.at[0] === DEMO ? tool.at[1] : -1;
  const running = beat === runBeat;
  const finishedNow = useAfter(running ? tool.doneMs : 0, beat);
  const done = beat > runBeat || (running && finishedNow);
  const active = running && !done;

  return (
    <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
      <motion.div
        className="panel"
        initial={{ opacity: 0, y: 30 }}
        animate={{
          opacity: beat >= 1 && !running && !done ? 0.55 : 1,
          y: active ? -10 : 0,
          borderColor: active ? "rgba(129,140,248,.9)" : done ? "rgba(52,211,153,.45)" : "rgba(43,42,102,1)",
          boxShadow: active
            ? "0 0 0 6px rgba(99,102,241,.18), 0 30px 80px -20px rgba(99,102,241,.6)"
            : "0 30px 80px -30px rgba(0,0,0,.7)",
        }}
        transition={{ delay: beat === 0 ? 0.3 + index * 0.15 : 0, type: "spring", stiffness: 200, damping: 22 }}
        style={{ padding: "24px 22px", flex: 1, minHeight: 270, position: "relative", display: "flex", flexDirection: "column" }}
      >
        <div style={{ fontSize: 34 }}>{tool.icon}</div>
        <div className="mono" style={{ fontSize: 25, fontWeight: 700, marginTop: 12, color: active ? "var(--indigo-3)" : "var(--text)" }}>
          {tool.name}
        </div>
        <div style={{ fontSize: 16.5, color: "var(--muted)", marginTop: 10, lineHeight: 1.45 }}>{tool.text}</div>

        {done && (
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ marginTop: "auto", paddingTop: 16, display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700, color: "var(--green)" }}
          >
            <Check /> {tool.output}
          </motion.div>
        )}

        {active && (
          <motion.span
            className="chip hot"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            style={{ position: "absolute", top: 18, right: 18, fontSize: 13 }}
          >
            <span className="spinner" style={{ width: 12, height: 12 }} /> running
          </motion.span>
        )}
      </motion.div>
      {index < TOOL_STEPS.length - 1 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + index * 0.15 }}
          style={{ position: "absolute", right: -40, width: 40, textAlign: "center", color: done ? "var(--green)" : "var(--dim)", fontSize: 24 }}
        >
          →
        </motion.div>
      )}
    </div>
  );
}
