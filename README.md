<div align="center">

<img src="public/assets/aistudio/file_00000000e92c8210b4b6028ba4841ded_58b02909.png" alt="Vaibhav Verma — AI & ML Portfolio Japanese Landscape Banner" width="100%" />

<br />

# Vaibhav Verma — AI &amp; ML Portfolio

**The Scroll of Exploration** — *Exploring intelligence, one question at a time.*

<p>
  <img src="https://img.shields.io/badge/React-19-101010?style=for-the-badge&logo=react&logoColor=FF7926" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-101010?style=for-the-badge&logo=typescript&logoColor=FF7926" alt="TypeScript 7" />
  <img src="https://img.shields.io/badge/Vite-8-101010?style=for-the-badge&logo=vite&logoColor=FF7926" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-101010?style=for-the-badge&logo=tailwindcss&logoColor=FF7926" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/GSAP-3.15-101010?style=for-the-badge&logo=greensock&logoColor=FF7926" alt="GSAP" />
  <img src="https://img.shields.io/badge/Three.js-0.187-101010?style=for-the-badge&logo=threedotjs&logoColor=FF7926" alt="Three.js" />
  <img src="https://img.shields.io/badge/Express-4.21-101010?style=for-the-badge&logo=express&logoColor=FF7926" alt="Express" />
  <img src="https://img.shields.io/badge/Gemini_API-@google%2Fgenai-701F25?style=for-the-badge&logo=googlegemini&logoColor=F5F2EB" alt="Gemini API" />
</p>

<p>
  <a href="https://vaibhavv0808.github.io/vaibhav-verma-aiml-portfolio/"><img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-FF7926?style=flat-square&logo=githubpages&logoColor=101010" alt="Live Demo" /></a>
  <a href="https://github.com/vaibhavv0808"><img src="https://img.shields.io/badge/GitHub-vaibhavv0808-1E1B18?style=flat-square&logo=github&logoColor=FF7926" alt="GitHub" /></a>
  <a href="https://www.linkedin.com/in/vaibhav-verma-v0808"><img src="https://img.shields.io/badge/LinkedIn-vaibhav--verma--v0808-1E1B18?style=flat-square&logo=linkedin&logoColor=FF7926" alt="LinkedIn" /></a>
</p>

<sub><em>Learning. Exploring. Creating.</em></sub>

</div>

---

## 墨 · Introduction

**Vaibhav Verma — AI & ML Portfolio** is a personal portfolio web application designed as an immersive Japanese scroll experience in obsidian black, ember orange, washi cream, and crimson accents. It presents Vaibhav's background, exploration areas, projects, technical foundations, education, catalogued credentials, creative interests, and an interactive Gemini-powered portfolio assistant.

> **Live Portfolio:** [vaibhavv0808.github.io/vaibhav-verma-aiml-portfolio](https://vaibhavv0808.github.io/vaibhav-verma-aiml-portfolio/) *(Deployed statically via GitHub Pages; The Scroll Keeper uses its built-in verified portfolio archive fallback when hosted without a Node/Gemini backend.)*

---

## 人 · About the Developer

- **Name:** Vaibhav Verma
- **Identity:** AI & ML Student · Aspiring AI Researcher
- **Location:** Bhopal, Madhya Pradesh
- **Education:** B.Tech in Computer Science and Engineering (AI & ML)
  - **Institution:** Sagar Institute of Science Technology and Research, Bhopal (`SISTec-R`)
  - **Affiliation:** RGPV
  - **Current Stage:** 3rd Semester · Expected Graduation: `2029`
- **Current Focus:** Learning the fundamentals of Artificial Intelligence, Machine Learning, Generative AI, and Web Development through experimentation and practical projects.
- **Beyond Code:** Art & Sketching (`墨`) and Poetry (`詩`).

---

## 道 · Project Vision

> *"To become an AI researcher and explore the development of intelligent systems."*

Rather than presenting a conventional static resume page, this portfolio frames a student's learning journey as an evolving scroll: quiet, focused, and honest about what is live, what is a demonstration prototype, and what is still in development.

---

## 巻 · Core Features

### 1. Cinematic Naruto-Inspired Opening Experience

<div align="center">
  <img src="public/assets/aistudio/file_0000000006b88210b096cb8e0e2c6113_7116fa55.png" alt="Naruto-inspired black and orange leather ninja scroll opening backdrop" width="88%" />
</div>

- Multi-stage opening animation implemented in `src/components/IntroExperience.tsx` using **GSAP** timelines and extracted layered RGBA assets (`naruto-clean-bg.jpg`, `scroll-full.png`, `scroll-body.png`, `scroll-strap.png`, `scroll-buckle.png`).
- Coordinates with drifting autumn maple leaves (`src/components/MapleLeaves.tsx`) and locks body scroll while the opening sequence runs.
- Remembers completion per session via `sessionStorage` (`vaibhav_scroll_intro_seen_v2`), supports `?autostart=1` to bypass directly to the portfolio, respects `prefers-reduced-motion`, and can be replayed anytime from the footer.

### 2. Interactive Scroll Architecture & 3D Scroll Rig

- **Layered GSAP Unroll Sequence:** Scales and centers the horizontal scroll using viewport-aware aspect metrics (`computeMetrics`), rotates into a vertical pose, releases the strap/buckle layers, and expands into the fullscreen Japanese landscape.
- **Procedural Three.js Scroll Model:** Includes `src/components/NinjaScrollModel.ts` (`buildNinjaScrollRig`), a physically based 3D black-and-orange leather ninja scroll rig with metallic end caps, stitched seams, a multi-part buckle frame with pivoting prong pin, animated strap wings, and curved paper geometry driven by `src/utils/scrollMath.ts` and procedural textures from `src/utils/sumieArtwork.ts`.

### 3. Japanese Landscape Design System

Anchored by the supplied full-bleed Mount Fuji, ember moon, pagoda, and maple-leaf artwork (`src/components/LandscapeEnvironment.tsx`), styled in `src/index.css`:

| Token | Hex | Role |
| --- | --- | --- |
| Obsidian | `#101010` | Primary dark canvas |
| Ink | `#161513` | Subtle layered surfaces |
| Charcoal | `#1E1B18` | Elevated containers |
| Bronze | `#382A20` | Hairline borders & dividers |
| Ember | `#FF7926` | Primary accent & active indicators |
| Washi | `#F5F2EB` | Primary warm off-white typography |
| Crimson | `#701F25` | Credential archive scroll seals |

- **Typography:** `Cormorant Garamond` (editorial serif headings), `Manrope` (UI and body copy), and `JetBrains Mono` (labels and metadata).

### 4. Responsive Mobile & Desktop Layouts

- Adapts the opening scroll frame across **landscape/desktop** (`cover` scaling for full-bleed framing) and **portrait phones/tablets** (`contain` scaling so the full scroll silhouette stays unclipped).
- Responsive header navigation (`PortfolioNavigation.tsx`) transitions from an inline horizontal bar on `lg+` screens to an accessible mobile drawer with `Escape`-key handling.
- Credential grid scales across `1` column (mobile), `2` columns (tablet), and `4` columns (desktop `2×4`).
- Respects `prefers-reduced-motion` across intro animations, credential overlays, and smooth scroll navigation.

### 5. Interactive Certificate Scrolls (`The Credential Archives`)

Implemented across `src/components/CredentialsGallery.tsx`, `src/components/CredentialScrollCard.tsx`, and `src/components/CredentialScrollViewer.tsx`:

- **Sealed Crimson Scrolls:** Displays 8 catalogued credentials in a `2×4` desktop grid.
- **Horizontal Unroll Overlay:** Clicking any scroll opens a portal modal with a GSAP-driven sequence — metallic buckle unlocks, leather strap drops away, and the cylindrical roller unrolls vertically to reveal the record. Closing reverses the sequence.
- **Viewer Controls:** Supports zoom in/out, reset, fullscreen toggle, previous/next navigation, verification links (where available), and reduced-motion skip.

**Catalogued Records:**
- *Top 100 — Shinchan Online Hackathon 2026* (Devengers · Certificate of Achievement)
- *AI Foundations* (OpenAI Academy · Certificate ID `y8npvf2nys`)
- *Introduction to AI* (Google through Coursera)
- *Gemini Certified Student — University* (Google for Education)
- *GEN AI NASSCOM* (SFJ · NASSCOM)
- *Codeverse 2.0* (Metaversity, VIT Bhopal University)
- *AI Quiz Off 2026* (Devengers)
- *SISTec Innovation Hackathon* (SISTec · physical copy catalogued, digital copy unavailable)

### 6. The Scroll Keeper — Gemini-Powered AI Assistant

<p align="center">
  <img src="public/assets/assistant/chibi-scroll.png" alt="The Scroll Keeper assistant mascot" width="140" />
</p>

Implemented in `src/components/ScrollKeeperAssistant.tsx`, `src/utils/scrollKeeper.ts`, and `server.ts`:

- **Lazy-Loaded Companion:** Mounts only after the opening scroll completes or is skipped so initial load stays focused.
- **Streaming Server Endpoint (`POST /api/scroll-keeper`):** Powered by `@google/genai` (`ai.interactions.create`, model `gemini-helium`, `stream: true`, `store: false` for zero server-side prompt retention).
- **Safety & Reliability:**
  - Per-IP in-memory rate limiting (`18` requests per `60s` window).
  - Input sanitization, `500`-character message limit, and `12`-turn history cap.
  - Prompt-injection guardrails that refuse off-scope overrides without spending API quota.
  - `18s` request timeout and abort handling on client disconnect.
  - Deterministic built-in fallback answers when `GEMINI_API_KEY` is not configured or the upstream service is unavailable.
  - Safe Markdown rendering (`src/components/SafeMarkdown.tsx`) and quick-suggestion chips.
- **Health Endpoint (`GET /api/health`):** Reports server status and whether a valid Gemini API key is configured.

### 7. Intelligent Portfolio Navigation

- **Active-Section Scroll Spy:** Uses `IntersectionObserver` (`src/App.tsx`) to keep a subtle ember-orange underline synced to the visible section (`Home`, `About`, `Exploration`, `Projects`, `Skills`, `Education`, `Credentials`, `Beyond Code`, `Contact`).
- **Assistant-Driven Navigation:** Parses and validates `[[NAV:...]]` / `[[PROJECT:...]]` / `[[CONTACT:...]]` tags emitted by The Scroll Keeper (`validateAction`), smoothly scrolling to the requested section and temporarily highlighting matching project cards in the DOM.
- **Accessibility:** Includes a keyboard skip-to-content link, semantic landmarks, `aria-label` / `aria-hidden` state handling, and visible `#FF7926` focus outlines.

---

## 技 · Featured Project Previews

Actual project screenshots bundled inside `public/assets/projects/`:

### 01 · Sandip C++ Studio
*Personal Project · Live* — [sandip-cpp-studio.vercel.app](https://sandip-cpp-studio.vercel.app/)

A browser-based C (`GCC / GNU17`) and C++ (`G++ / GNU++20`) practice platform with one-click snippets, Zen Mode, light/dark themes, file download, and resizable editor/console panels.

<img src="public/assets/projects/sandip-cpp-studio.png" alt="Sandip C++ Studio live web editor and output console" width="100%" />

### 02 · NETRA — MP SmartLight AI
*Team Project · Live Demo (Simulated Data)* — [netra-ai-dashboard-cyan.vercel.app](https://netra-ai-dashboard-cyan.vercel.app/)

A demonstration dashboard exploring intelligent streetlight monitoring across Madhya Pradesh with 10 simulated monitoring zones, OpenStreetMap/Leaflet visualization, fault management, energy analytics, event timeline, and ESP32/MQTT prototype status. *(Demonstration prototype only — not officially deployed by any government body.)*

<img src="public/assets/projects/netra-smartlight.png" alt="NETRA — MP SmartLight AI statewide demonstration dashboard" width="100%" />

### 03 · Yojana Setu (योजना सेतु)
*Personal Project · In Development* — Details and previews will be added once the project reaches a reviewable milestone.

---

## 器 · Technology Stack

Exact dependencies from `package.json`:

| Layer | Technologies |
| --- | --- |
| **Frontend** | React `19`, TypeScript `7`, Vite `8`, Tailwind CSS `4` (`@tailwindcss/vite`) |
| **Animation & 3D** | GSAP `3.15`, Three.js `0.187` (`@types/three`), CSS keyframes |
| **Icons & Fonts** | Lucide React `0.546`, Google Fonts (`Cormorant Garamond`, `Manrope`, `JetBrains Mono`) |
| **Backend & AI** | Express `4.21`, `@google/genai` `2.4` (`gemini-helium`), `dotenv` `17.2`, Server-Sent Events (SSE) |
| **Tooling** | `tsx`, `esbuild`, `autoprefixer`, TypeScript compiler (`tsc --noEmit`) |

---

## 構 · Project Folder Structure

```text
.
├── public/
│   ├── assets/
│   │   ├── aistudio/          # Landscape banner, intro backdrop, portrait & certificate images
│   │   ├── assistant/         # The Scroll Keeper chibi mascot artwork
│   │   ├── intro/             # Extracted layered RGBA ninja scroll opening assets
│   │   └── projects/          # Actual project screenshots (Sandip C++ Studio, NETRA)
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/images/         # Source artwork backups
│   ├── components/
│   │   ├── AboutSection.tsx
│   │   ├── ContactSection.tsx
│   │   ├── CreativeSection.tsx
│   │   ├── CredentialScrollCard.tsx
│   │   ├── CredentialScrollViewer.tsx
│   │   ├── CredentialsGallery.tsx
│   │   ├── EducationTimeline.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── IntroExperience.tsx
│   │   ├── LandscapeEnvironment.tsx
│   │   ├── MapleLeaves.tsx
│   │   ├── NinjaScrollModel.ts
│   │   ├── PortfolioNavigation.tsx
│   │   ├── ProjectShowcase.tsx
│   │   ├── ResearchSection.tsx
│   │   ├── RevealBlock.tsx
│   │   ├── SafeMarkdown.tsx
│   │   ├── ScrollKeeperAssistant.tsx
│   │   └── SkillsSection.tsx
│   ├── data/
│   │   └── portfolioData.ts   # Single source of truth for portfolio content
│   ├── utils/
│   │   ├── contactLinks.ts
│   │   ├── scrollKeeper.ts    # Prompt builder, guards, action validator & fallback logic
│   │   ├── scrollMath.ts      # Scroll geometry & animation math
│   │   ├── sumieArtwork.ts    # Procedural canvas textures for the 3D scroll rig
│   │   └── *.test.ts          # Unit tests (contactLinks, portfolioValidation, scrollKeeper, scrollMath)
│   ├── App.tsx
│   ├── index.css              # Theme tokens, typography & animations
│   └── main.tsx
├── .env.example               # Placeholder environment variable template
├── .gitignore
├── index.html                 # Metadata, Open Graph tags, JSON-LD & fonts
├── metadata.json
├── package.json
├── server.ts                  # Express server, SSE AI endpoint & Vite middleware
├── tsconfig.json
└── vite.config.ts
```

---

## 始 · Local Installation

### Prerequisites

- **Node.js** `>=20.19.0` (or `>=22.12.0` recommended for Vite 8)
- **npm** (or Bun, as `bun.lock` is included)

### Setup Steps

```bash
# 1. Clone the repository
git clone https://github.com/vaibhavv0808/vaibhav-verma-aiml-portfolio.git
cd vaibhav-verma-aiml-portfolio

# 2. Install dependencies
npm install
# Note: If npm reports an optional peer conflict between esbuild@0.25 and vite@8:
# npm install --legacy-peer-deps

# 3. Create your local environment file
cp .env.example .env
# (Windows PowerShell: Copy-Item .env.example .env)
```

---

## 鍵 · Environment Variable Configuration

Edit `.env` with your own local values. Never commit `.env` or real API keys.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Optional* | — | Server-side API key used by `/api/scroll-keeper` for live Gemini responses. \*Without it, The Scroll Keeper gracefully uses built-in fallback answers. |
| `PORT` | Optional | `3000` | Port for the Express + Vite server. |
| `NODE_ENV` | Optional | `development` | Set to `production` to serve the built `dist/` folder via Express. |
| `DISABLE_HMR` | Optional | `false` | Disables Vite HMR and file watching when set to `"true"`. |

---

## 走 · Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Starts `server.ts` via `tsx` with Vite middleware on `http://localhost:3000` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run build` | Builds the production frontend bundle into `dist/` (and copies `src/assets`) |
| `npm run preview` | Previews the built `dist/` bundle with Vite's static preview server |
| `npm run start` | Runs `node server.ts` (requires a Node version with native TypeScript execution, or `npx tsx server.ts` with `NODE_ENV=production`) |
| `npm run clean` | Removes `dist` and `server.js` |

> **Windows Note:** If the local folder name contains an `&` character, run `node .\node_modules\tsx\dist\cli.mjs server.ts` instead of `npm run dev` so `cmd.exe` does not split the path.

---

## 縁 · Connect

- **GitHub:** [github.com/vaibhavv0808](https://github.com/vaibhavv0808)
- **LinkedIn:** [linkedin.com/in/vaibhav-verma-v0808](https://www.linkedin.com/in/vaibhav-verma-v0808)

---

<div align="center">

<sub>Built with curiosity by <strong>Vaibhav Verma</strong> · <em>Exploring intelligence, one question at a time.</em></sub>

</div>
