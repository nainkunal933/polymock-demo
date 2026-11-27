# Polymock live demo

A presenter-paced, animated walkthrough of [Polymock](https://github.com/nainkunal933/polymock).
It replays analyze → generate → populate on the `examples/blog` database. Nothing
connects to Docker, so it runs offline on any laptop.

The data on screen is real Polymock output. The file inventory, Faker CSV rows and
population SQL were captured by running Polymock's core functions on the blog example
(`src/data/replay.json`).

## Run it

Requires Node.js 20.19 or newer.

```sh
npm install
npm run dev        # opens http://localhost:5173
```

For the talk, run the production build. It's smoother, and it also works offline
after the build:

```sh
npm run build
npm run preview    # http://localhost:4173/demo/
```

## Deploy to polymock.dev/demo

The site is a static-assets-only Cloudflare Worker (`wrangler.jsonc`). It only
answers `polymock.dev/demo` and `polymock.dev/demo/*`, so anything else on the
domain is left alone.

```sh
npx wrangler login   # once, opens the browser to sign in to Cloudflare
npm run deploy       # builds, then uploads dist/ with wrangler deploy
```

Routes only receive traffic when `polymock.dev` has a **proxied** (orange-cloud)
DNS record. If the apex has no record yet, add one in the Cloudflare dashboard,
for example `AAAA @ 100::` with the proxy on.

The production build uses the `/demo/` base and lands in `dist/demo/`, which is
what puts the files at that path. Reference files in `public/` with
`asset("name.png")` from `src/components/ui.tsx` so they work under `/demo/`.

## Presenter controls

| Key | Action |
| --- | --- |
| `→` `Space` `PageDown` or click | Next beat |
| `←` `PageUp` | Previous beat |
| `1`–`4` | Jump to a stage |
| `F` | Fullscreen |
| `A` | Autoplay (loops; good for screen recordings) |
| `R` | Restart |

Clicker remotes send PageUp and PageDown, so they work out of the box. Your position
is kept in the URL (`#stage.beat`), so refreshing doesn't lose your place. The stage
is designed at 1600×900 and scales to any 16:9 screen.

## Where things live

```
src/
  timeline.ts            stages, beats, autoplay timings, and the agent chat script
  data/                  replay data from a real Polymock run; benefit.ts holds the ccusage numbers
  scenes/                one component per stage (Intro, Benefit, Demo, TryIt)
  components/
    AgentConsole.tsx     the agent panel on the left: prompts, elicitation answers, tool outputs
    DbCard.tsx           the Blog database card with animated row counts
    ui.tsx               Counter, Typewriter, timing hooks, shared animation presets
  index.css              theme colors and shared styles
```

- **Change the pacing or the story:** edit `STAGES`, `TOOL_STEPS` and `MESSAGES` in `src/timeline.ts`.
  The Demo slide runs one tool per beat; each message's `ms` sets when it appears within that beat.
- **Add a beat to a stage:** bump its `beats` count, then render the new beat in that
  stage's scene file (each scene receives `beat`).
- **Add animations:** scenes use [Motion](https://motion.dev) (`motion/react`). The
  `fadeUp` preset and the `useAfter` and `useTicker` hooks in `components/ui.tsx`
  cover most timed reveals.
- **Refresh the replay data:** re-run Polymock's `create_file_inventory`,
  `generate_csv_files` and `create_population_sql` on `examples/blog`, then regenerate
  `src/data/replay.json`.
