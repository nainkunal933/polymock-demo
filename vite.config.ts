import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The production build is served from polymock.dev/demo (see wrangler.jsonc),
// so it uses the /demo/ base and lands in dist/demo/. `npm run dev` stays at /.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/demo/' : '/',
  build: {
    outDir: 'dist/demo',
    emptyOutDir: true,
  },
}))
