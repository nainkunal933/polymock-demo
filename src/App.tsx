import { useCallback, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AgentConsole } from "./components/AgentConsole";
import { asset } from "./components/ui";
import { beatNumber, STAGES, totalBeats, type Pos } from "./timeline";
import { Intro } from "./scenes/Intro";
import { Demo } from "./scenes/Demo";
import { Benefit } from "./scenes/Benefit";
import { TryIt } from "./scenes/TryIt";

const SCENES: Record<string, (p: { beat: number }) => ReactNode> = {
  intro: Intro,
  benefit: Benefit,
  demo: Demo,
  tryit: TryIt,
};

const W = 1600;
const H = 900;

/** Position lives in the URL hash (#stage.beat) so a refresh keeps your place. */
function readHash(): Pos {
  const m = window.location.hash.match(/^#(\d+)\.(\d+)$/);
  if (!m) return { stage: 0, beat: 0 };
  const stage = Math.min(+m[1], STAGES.length - 1);
  return { stage, beat: Math.min(+m[2], STAGES[stage].beats - 1) };
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

export default function App() {
  const [pos, setPos] = useState<Pos>(readHash);
  const [auto, setAuto] = useState(false);
  const [scale, setScale] = useState(1);
  const [runId, setRunId] = useState(0);

  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    history.replaceState(null, "", `#${pos.stage}.${pos.beat}`);
  }, [pos]);

  const next = useCallback(() => {
    setPos((p) => {
      if (p.beat < STAGES[p.stage].beats - 1) return { ...p, beat: p.beat + 1 };
      if (p.stage < STAGES.length - 1) return { stage: p.stage + 1, beat: 0 };
      return p;
    });
  }, []);

  const prev = useCallback(() => {
    setPos((p) => {
      if (p.beat > 0) return { ...p, beat: p.beat - 1 };
      if (p.stage > 0) return { stage: p.stage - 1, beat: STAGES[p.stage - 1].beats - 1 };
      return p;
    });
  }, []);

  const restart = useCallback(() => { setPos({ stage: 0, beat: 0 }); setRunId((n) => n + 1); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (["ArrowRight", " ", "PageDown", "Enter", "ArrowDown"].includes(k)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "r" || k === "Home") restart();
      else if (k === "a") setAuto((a) => !a);
      else if (k === "f") toggleFullscreen();
      else if (/^[1-9]$/.test(k) && +k <= STAGES.length) setPos({ stage: +k - 1, beat: 0 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, restart]);

  // Autoplay: hold each beat for its configured time, then loop.
  useEffect(() => {
    if (!auto) return;
    const atEnd = pos.stage === STAGES.length - 1 && pos.beat === STAGES[pos.stage].beats - 1;
    const t = window.setTimeout(atEnd ? restart : next, STAGES[pos.stage].hold[pos.beat] ?? 6000);
    return () => window.clearTimeout(t);
  }, [auto, pos, next, restart]);

  const stage = STAGES[pos.stage];
  const Scene = SCENES[stage.id];
  const progress = (beatNumber(pos) + 1) / totalBeats;

  return (
    <div className="viewport" onClick={next}>
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div className="grid-bg" />
        <header className="top">
          <div className="brand">
            <img src={asset("polymock.svg")} alt="" />
            Polymock
          </div>
          <nav className="stepper">
            {STAGES.map((s, i) => (
              <div
                key={s.id}
                className={`step ${i < pos.stage ? "done" : ""} ${i === pos.stage ? "active" : ""}`}
                onClick={(e) => { e.stopPropagation(); setPos({ stage: i, beat: 0 }); }}
              >
                {i === pos.stage && <motion.div layoutId="step-pill" className="step-pill" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="num">{i < pos.stage ? "✓" : i + 1}</span>
                {s.label}
              </div>
            ))}
          </nav>
        </header>

        <main className="body" key={runId}>
          <AnimatePresence>{stage.console && <AgentConsole key="console" pos={pos} />}</AnimatePresence>
          <section className="canvas">
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.id}
                className="scene"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <Scene beat={pos.beat} />
              </motion.div>
            </AnimatePresence>
          </section>
        </main>

        {/* Clicks here must not fall through to the click-anywhere "next" handler. */}
        <footer className="bottom" onClick={(e) => e.stopPropagation()}>
          <button className="ctl" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={prev}><kbd>←</kbd> back</button>
          <button className="ctl" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={next}><kbd>→</kbd> next</button>
          <button className="ctl" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => setAuto((a) => !a)}><kbd>A</kbd> <span className={auto ? "auto-on" : ""}>autoplay {auto ? "on" : "off"}</span></button>
          <button className="ctl" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={toggleFullscreen}><kbd>F</kbd> fullscreen</button>
          <button className="ctl" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={restart}><kbd>R</kbd> restart</button>
          <div className="progress"><motion.div animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.5 }} /></div>
          <span className="mono">{beatNumber(pos) + 1}/{totalBeats}</span>
        </footer>
      </div>
    </div>
  );
}
