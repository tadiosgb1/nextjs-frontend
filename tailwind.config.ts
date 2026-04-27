// Tailwind CSS v4 — content scanning is automatic (no `content` array needed).
// This file exists for custom theme extensions and plugin configuration.
// See: https://tailwindcss.com/docs/v4-beta#configuration
import type { Config } from 'tailwindcss'

const config: Config = {
  // In Tailwind v4, content detection is automatic via CSS @source directives.
  // The src/ directory is scanned by default when using @import 'tailwindcss'
  // in globals.css. Explicit content globs are only needed for non-standard paths.
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}

export default config
