import { useState } from "react";
import { motion } from "motion/react";
import { asset } from "../components/ui";

/**
 * Install commands from the Polymock README.
 * Logos live in public/logos/ (claude-code.svg, codex.svg).
 */
const INSTALLS = [
  {
    tool: "Claude Code",
    logo: "claude-code",
    where: "In a Claude Code session",
    commands: ["/plugin install polymock --marketplace nainkunal933/polymock"],
  },
  {
    tool: "Codex",
    logo: "codex",
    where: "In your terminal",
    commands: ["codex plugin marketplace add nainkunal933/polymock", "codex plugin add polymock@polymock-marketplace"],
  },
];

export function TryIt() {
  return (
    <div style={{ height: "100%", display: "flex", alignItems: "center", padding: "0 30px" }}>
     <div style={{ display: "flex", gap: 56, alignItems: "stretch", width: "100%" }}>
      {/* Left: headline + big QR */}
      <div style={{ width: 470, flex: "none" }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="eyebrow">Get the repo</div>
          <h2 className="h1" style={{ fontSize: 54 }}>
            One prompt.
            <br />
            <span style={{ background: "linear-gradient(90deg,#A5B4FC,#F472B6)", WebkitBackgroundClip: "text", color: "transparent" }}>
              Less tokens.
            </span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 180, damping: 20 }}
          className="panel"
          style={{ marginTop: 30, padding: 24, borderRadius: 24, textAlign: "center" }}
        >
          <img
            src={asset("repo-qr.png")} alt="QR code to the Polymock GitHub repo"
            width={340} height={340}
            style={{ borderRadius: 16, background: "white", display: "block", margin: "0 auto" }}
          />
          <div className="mono" style={{ fontSize: 19, color: "var(--indigo-3)", marginTop: 18, fontWeight: 600 }}>
            github.com/nainkunal933/polymock
          </div>
        </motion.div>
      </div>

      {/* Right: install commands */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="eyebrow">
          Install Polymock
        </motion.div>
        {INSTALLS.map((x, i) => (
          <motion.div
            key={x.tool}
            className="panel"
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 + i * 0.2, type: "spring", stiffness: 180, damping: 22 }}
            style={{ padding: "26px 30px", borderRadius: 22, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Logo name={x.logo} label={x.tool} />
              <div>
                <div style={{ fontSize: 32, fontWeight: 750, letterSpacing: -0.6 }}>{x.tool}</div>
                <div style={{ fontSize: 16, color: "var(--muted)", marginTop: 2 }}>{x.where}</div>
              </div>
            </div>
            <div
              className="mono"
              style={{ marginTop: 20, padding: "18px 22px", borderRadius: 14, background: "var(--bg)", border: "1px solid var(--border)", display: "grid", gap: 10 }}
            >
              {x.commands.map((c) => (
                <div key={c} style={{ fontSize: 21, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  <span style={{ color: "var(--green)", marginRight: 12 }}>{c.startsWith("/") ? "›" : "$"}</span>{c}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
     </div>
    </div>
  );
}

/** Shows public/logos/<name>.svg (or .png); falls back to a neutral tile. */
function Logo({ name, label }: { name: string; label: string }) {
  const sources = [asset(`logos/${name}.svg`), asset(`logos/${name}.png`)];
  const [idx, setIdx] = useState(0);
  const size = 64;
  if (idx >= sources.length) {
    return (
      <div
        title={`Add public/logos/${name}.svg`}
        style={{
          width: size, height: size, borderRadius: 16, flex: "none",
          display: "grid", placeItems: "center",
          border: "1.5px dashed var(--border)", background: "var(--panel-2)",
          color: "var(--muted)", fontSize: 13, fontWeight: 700, textAlign: "center", lineHeight: 1.1,
        }}
      >
        {label.split(" ")[0]}
      </div>
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: 16, flex: "none", display: "grid", placeItems: "center", background: "var(--panel-2)", border: "1px solid var(--border)" }}>
      <img
        src={sources[idx]} alt={`${label} logo`} width={38} height={38}
        onError={() => setIdx((n) => n + 1)}
        style={{ objectFit: "contain" }}
      />
    </div>
  );
}
