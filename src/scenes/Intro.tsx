import { AnimatePresence, motion } from "motion/react";
import { DbCard } from "../components/DbCard";
import { asset, fadeUp } from "../components/ui";

const EMPTY = { User: 0, Post: 0, Comment: 0, Interaction: 0 };

export function Intro({ beat }: { beat: number }) {
  return (
    <AnimatePresence mode="wait">
      {beat === 0 ? (
        <motion.div key="hero" {...fadeUp} style={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center" }}>
          <div>
            <motion.img
              src={asset("polymock.svg")}
              alt=""
              width={170}
              initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14 }}
              style={{ filter: "drop-shadow(0 30px 60px rgba(99,102,241,.45))" }}
            />
            <motion.h1
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}
              style={{ fontSize: 112, margin: "26px 0 0", letterSpacing: -4, fontWeight: 800, lineHeight: 1 }}
            >
              Polymock
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              style={{ fontSize: 30, color: "var(--muted)", margin: "22px 0 34px" }}
            >
              Sandbox data, generated and populated by your AI agent.
            </motion.p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              {["Local MCP server", "Works in Claude Code & Codex", "SQL Server · Docker"].map((c, i) => (
                <motion.span
                  key={c} className="chip hot" style={{ fontSize: 18, padding: "9px 16px" }}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 + i * 0.12 }}
                >
                  {c}
                </motion.span>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div key="problem" {...fadeUp} style={{ height: "100%", display: "flex", alignItems: "center", gap: 90, padding: "0 70px" }}>
          <div style={{ flex: 1 }}>
            <div className="eyebrow">The problem</div>
            <h2 className="h1" style={{ fontSize: 64 }}>Every sandbox<br />starts empty.</h2>
            <div style={{ display: "grid", gap: 18, marginTop: 40 }}>
              {[
                "Hand-written seed scripts drift from the schema",
                "Foreign keys break when tables load out of order",
                "Copying production data leaks real people's details",
              ].map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.35 }}
                  style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 25, color: "var(--muted)" }}
                >
                  <span style={{ color: "var(--pink)", fontSize: 22 }}>✕</span>{t}
                </motion.div>
              ))}
            </div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 160, damping: 20 }}>
            <DbCard counts={EMPTY} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
