import { useEffect, useState } from "react";
import { animate, motion } from "motion/react";

/** Animated number that counts from its previous value to `value`. */
export function Counter({ value, duration = 1.2, delay = 0 }: { value: number; duration?: number; delay?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const controls = animate(shown, value, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, delay]);
  return <>{shown.toLocaleString()}</>;
}

/** Types text out character by character. */
export function Typewriter({ text, speed = 28, delay = 0, caret = true, onDone }: {
  text: string; speed?: number; delay?: number; caret?: boolean; onDone?: () => void;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    let i = 0;
    let timer: number | undefined;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) {
          window.clearInterval(timer);
          onDone?.();
        }
      }, speed);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed, delay]);
  return (
    <>
      {text.slice(0, n)}
      {caret && n < text.length && <span className="caret" />}
    </>
  );
}

/** Returns true once `ms` milliseconds have passed since mount (or since `key` changed). */
export function useAfter(ms: number, key?: unknown) {
  const [ready, setReady] = useState(ms <= 0);
  useEffect(() => {
    setReady(ms <= 0);
    if (ms <= 0) return;
    const t = window.setTimeout(() => setReady(true), ms);
    return () => window.clearTimeout(t);
  }, [ms, key]);
  return ready;
}

/** Counts 0 → total, one step every `interval` ms, after `delay` ms. */
export function useTicker(total: number, interval: number, delay = 0, active = true) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) { setN(0); return; }
    let i = 0;
    let timer: number | undefined;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= total) window.clearInterval(timer);
      }, interval);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(timer); };
  }, [total, interval, delay, active]);
  return n;
}

export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

export function Check() {
  return (
    <motion.span
      className="check"
      initial={{ scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 22 }}
    >
      ✓
    </motion.span>
  );
}

/** URL for a file in public/, respecting Vite's base path (e.g. /demo/ in production). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
