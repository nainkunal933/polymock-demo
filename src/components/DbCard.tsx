import { motion } from "motion/react";
import { TABLES, type TableName } from "../data";
import { Check, Counter } from "./ui";

/** The Blog database with a row count per table. */
export function DbCard({ counts, stagger = 0.35, width = 520, title = "Blog", subtitle = "SQL Server · polymock-blog" }: {
  counts: Record<TableName, number>; stagger?: number; width?: number; title?: string; subtitle?: string;
}) {
  const total = TABLES.reduce((n, t) => n + counts[t], 0);
  return (
    <div className="panel" style={{ width, padding: 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <DbGlyph />
        <div>
          <div style={{ fontSize: 28, fontWeight: 750, letterSpacing: -0.5 }}>{title}</div>
          <div style={{ fontSize: 15, color: "var(--muted)" }} className="mono">{subtitle}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div className="mono" style={{ fontSize: 34, fontWeight: 800, color: total ? "var(--green)" : "var(--amber)" }}>
            <Counter value={total} duration={1.6} delay={stagger * 2} />
          </div>
          <div style={{ fontSize: 13, color: "var(--dim)", fontWeight: 700, letterSpacing: 1.5 }}>ROWS</div>
        </div>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {TABLES.map((t, i) => (
          <motion.div
            key={t}
            className="db-table-row"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
          >
            <span className="mono" style={{ color: "var(--dim)", fontSize: 15 }}>dbo.</span>
            <span className="name">{t}</span>
            <span className="count" style={{ color: counts[t] ? "var(--text)" : "var(--amber)" }}>
              <Counter value={counts[t]} delay={0.3 + i * stagger} />
            </span>
            <span style={{ width: 18, display: "grid", placeItems: "center" }}>
              {counts[t] > 0 ? <DelayedCheck delay={0.3 + i * stagger + 1} /> : <span className="dot" style={{ color: "var(--amber)" }} />}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function DelayedCheck({ delay }: { delay: number }) {
  return (
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>
      <Check />
    </motion.span>
  );
}

export function DbGlyph({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52">
      <defs>
        <linearGradient id="dbg" x1="0" x2="1">
          <stop offset="0" stopColor="#3730A3" /><stop offset=".5" stopColor="#6366F1" /><stop offset="1" stopColor="#3730A3" />
        </linearGradient>
      </defs>
      {[30, 18, 6].map((y) => (
        <g key={y}>
          <path d={`M8 ${y + 4} v8 a18 5 0 0 0 36 0 v-8`} fill="url(#dbg)" />
          <ellipse cx="26" cy={y + 4} rx="18" ry="5" fill="#A5B4FC" />
        </g>
      ))}
    </svg>
  );
}
