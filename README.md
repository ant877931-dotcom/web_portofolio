# AI & IoT Engineer Portfolio

A minimalist, high-performance, single-page portfolio website for an **AI & IoT Engineer based in Bangka Belitung, Indonesia**, educated at Politeknik Manufaktur Bangka Belitung.

Built with **React**, **Vite**, **Tailwind CSS**, and modern web animation principles supporting both a refined **Light Theme** and a developer-centric **Night / IDE Dark Theme**, featuring a native browser **Gate Opening theme transition**.

## Design Identity & Palettes

### Light Theme Tokens
- **Primary Background:** `#FFFFFF`
- **Secondary Background:** `#F5F8FC`
- **Primary Navy:** `#123B70`
- **Electric Blue Accent:** `#2563EB`
- **Light Blue Surface:** `#EAF2FF`
- **Border Color:** `#DCE5F0`
- **Primary Text:** `#102A43`
- **Secondary Text:** `#62748A`

### Dark Theme Tokens (Night / IDE Theme)
- **Primary Background:** `#0B1120` (Deep navy)
- **Surface / Card:** `#1E293B` (Elevated slate)
- **Elevated Surface:** `#263449`
- **Subtle Surface:** `#111C30`
- **Primary Text:** `#F8FAFC` (Crisp white)
- **Secondary Text:** `#94A3B8` (Muted slate)
- **Border Color:** `#334155`
- **Accent:** `#3B82F6` (Electric blue)
- **Accent Hover:** `#60A5FA`
- **Accent Active:** `#2563EB`

## Theme Architecture & Cinematic Gate Transition (3.5 Seconds)

- **Single Source of Truth (`GATE_TRANSITION_DURATION = 3500`):** Defined in `src/constants/transition.js` and bridged to CSS via the root custom property `--gate-transition-duration: 3500ms`. Controls all View Transition selectors, spark lifecycles, and cleanup timers consistently.
- **Heavy Shield Gate Parting (3500ms):** Powered by the native browser **View Transitions API** (`document.startViewTransition`). When the user clicks the theme toggle, the outgoing screen splits vertically along the 50% centerline into two opposing mechanical panels that slide outward to reveal the destination theme underneath (`var(--gate-transition-duration, 3500ms)`, `cubic-bezier(0.25, 1, 0.3, 1)`).
- **Three-Stage Cinematic Energy Convergence & Detonation:**
  - **Phase 1 (0–1200ms) — Inward Energy Swarm:** Particles surge inward from all four viewport perimeter edges (Top, Bottom, Left, Right) toward the central vertical seam with electromagnetic curved trajectories and accelerating velocity.
  - **Phase 2 (1200–1500ms) — Central Energy Collapse:** Incoming particles compress into an intense, vibrating central energy core along $x = 0.5$ with brilliant white highlights and electric-blue aura, building massive visual tension.
  - **Phase 3 (1500–3500ms) — Massive Outward Detonation:** At exactly 1500ms, the core detonates into high-speed outward friction spark streams racing toward and past the left and right boundaries with heavy downward gravity.
  - **Strict Particle Budget:** Maximum 120 active particles at any time to guarantee smooth 60fps across desktop and mobile.
  - **Palette:** Exclusively pure white (`#FFFFFF`) and electric blue (`#3B82F6`).
  - Utilizes HTML5 Top Layer (`popover="manual"`) to render over browser View Transition snapshots without blocking pointer events (`pointer-events: none`).
  - Automatically shuts down its `requestAnimationFrame` loop upon animation completion (3500ms) with zero lingering performance overhead.
- **Heavy Industrial Audio Synchronization:**
  - Loads and plays `/sounds/shield.mp3` at volume `1.0` and playback rate `1.0` immediately within the user interaction handler.
  - Features an instant procedural **Web Audio API synthesizer fallback** (massive hydraulic unclamp impact at 68Hz->28Hz, heavy servo glide at 85Hz->175Hz->70Hz with resonant lowpass filter, and contact spark sizzle) if the audio file is missing or blocked by browser autoplay policies.
  - Audio failure never halts or delays the visual theme transition.
- **Accessibility & Reduced Motion:** Instantaneous theme change without audio or particle bursts whenever `prefers-reduced-motion: reduce` is detected.
- **Race Condition & Spam Protection:** Reentrant state and `useRef` locks prevent rapid clicks from corrupting the transition lifecycle.
- **System-Aware:** Automatically detects OS color scheme via `prefers-color-scheme`.
- **Persistent:** User preference saved in `localStorage` (`light`, `dark`, or `system`).
- **Anti-Flash Initialization:** Synchronous inline `<script>` in `<head>` ensures zero theme flash during initial page load.
- **Dynamic Meta Theme Color:** Updates `<meta name="theme-color">` between `#123B70` (light) and `#0B1120` (dark).
- **Accessible Toggle:** Integrated `Sun`/`Moon` button in the navigation bar with `aria-label`, `aria-busy`, and visible focus rings.

## Architecture & Sections

1. **Navigation**: Sticky bar with brand identity, smooth scroll links, GitHub link, and accessible theme toggle.
2. **Hero**: Technical headline, verified Politeknik Manufaktur Bangka Belitung education, primary and secondary CTAs, multi-tier system topology diagram, and a cinematic ambient night sky starfield with diagonal shooting stars.
3. **Technical Expertise**: 4 engineering capability categories:
   - AI & Data
   - Backend & Cloud
   - IoT & Hardware
   - Media Automation
4. **Featured Projects**: 3 detailed case studies with architecture schematics and challenges:
   - 01: AI-Driven Aeroponic System (Computer Vision + Firebase)
   - 02: Automated Video Pipeline (MoviePy + FFmpeg `afftdn` Denoising)
   - 03: Smart Attendance & RFID (RFID Hardware + Supabase)
5. **Other Projects**: 5 additional projects in a responsive 3-column grid (Hydroponik Monitoring, Smart Grid Control, IoT Fuzzy Logic, E-Food, Grip Monitoring).
6. **About**: Engineering philosophy and methodology connecting physical hardware with cloud systems.
7. **Contact**: Direct communication options (verified email `ant877931@gmail.com` and GitHub profile).
8. **Footer**: Dynamic copyright year, educational accreditation, and back-to-top action.

## Development & Build

### Prerequisites
- Node.js >= 18
- npm >= 9

### Install Dependencies
```bash
npm install
```

### Run Local Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```
