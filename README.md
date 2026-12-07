<p align="center">
  <img src="./public/logo.png" alt="StoryNest" width="360" />
</p>

<p align="center">
  <strong>A cozy nest for magical stories.</strong><br />
  <em>Read, listen, and dream together.</em>
</p>

StoryNest is an interactive children's storybook web application built with React, TypeScript, and Framer Motion. Designed for curious young readers and parent-child read-aloud time, it pairs original illustrated tales with tappable scene interactions, synthesized sound effects, and read-aloud narration in a calm, distraction-free reading environment.

Created by **Thehsina Ibrahim**.

---

## Features

- **12 Original Illustrated Stories** — Curated tales across five themes: **Bedtime**, **Adventure**, **Nature**, **Space**, and **Friendship**.
- **Full-Screen Storybook Reader** — Immersive reading space with custom ambient gradients tailored to each story's mood.
- **Tactile Interactive Scenes** — Tappable hotspots on story illustrations trigger Framer Motion animations (`glow`, `twinkle`, `bounce`, `float`, `ripple`, and more), floating particle bursts, and sound cues.
- **Web Audio Sound Synthesizer** — Procedural bell chimes, swooshes, and playful effects generated in real time via the Web Audio API (`AudioContext`) with mute support.
- **Read-Aloud Narration** — Integrated play/pause, mute, and progress controls supporting per-page audio tracks with automatic fallback to a curated Web Speech API storyteller voice engine.
- **Adaptive Desktop & Mobile Reading** — Animated horizontal page turns with keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `Space`, `Escape`, `M`) and touch swipe on desktop, plus vertical scroll-snap reading tracked via `IntersectionObserver` on mobile.
- **Local Favorites & Reading Progress** — Saved favorites (`storynest:favorites`) and page progress (`storynest:reading-progress`) persist privately in `localStorage` with no account required.

---

## Story Collection

| Story | Subtitle |
| --- | --- |
| **The Little Moon** | A bedtime glow in the night sky |
| **The Lost Bear** | Finding home with a friend |
| **Mia Goes to Space** | A cardboard rocket and a big dream |
| **Oliver and the Ocean** | Shells, secrets, and the tide |
| **The Tiny Seed** | Patience in a patch of soil |
| **The Cloud That Couldn't Sleep** | A lullaby for the sky |
| **The Little Door in the Tree** | A tiny world hidden inside an old oak |
| **The Whale Who Lost His Song** | Searching the deep blue sea for a lost melody |
| **The Balloon That Flew Away** | A red balloon's journey across the sky |
| **The Garden at Night** | Moonlight, fireflies, and night blooms |
| **The Little Train's Journey** | Mountains, bridges, and a golden sunset |
| **The Star That Fell Into the Garden** | A gentle bedtime adventure with a lost star |

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations:** Framer Motion
- **Routing:** React Router v7
- **Icons:** Lucide React
- **Audio & Narration:** HTML5 Audio, Web Audio API (`AudioContext`), Web Speech API (`speechSynthesis`)

---

## Project Structure

```text
storynest/
├── public/
│   ├── audio/               # Story narration audio assets
│   ├── logo.png             # Brand wordmark & icons
│   └── ...
├── src/
│   ├── components/
│   │   ├── common/          # Shared UI states (e.g. EmptyState)
│   │   ├── home/            # Home page sections
│   │   ├── layout/          # AppLayout, Navbar, Footer, PageContainer
│   │   ├── reader/          # ReaderHeader, NarrationControl, InteractiveObject, etc.
│   │   ├── story/           # StoryCard, StoryIllustration, FavoriteButton, ProgressBar
│   │   └── ui/              # Reusable UI primitives (Button)
│   ├── data/
│   │   ├── categories.ts    # Story themes (Bedtime, Adventure, Nature, Space, Friendship)
│   │   └── stories/         # Individual story definitions & interactive scene data
│   ├── hooks/               # useFavorites, useContinueReading, useStory
│   ├── pages/               # HomePage, StoriesPage, ReaderPage, FavoritesPage
│   ├── routes/              # AppRouter configuration
│   ├── types/               # TypeScript definitions for stories, categories, and reading state
│   └── utils/               # Web Audio soundEffects & Web Speech textToSpeech helpers
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation & Development

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server with HMR |
| `npm run build` | Type-checks with `tsc -b` and builds the production bundle |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across the repository |

---

## Routes

- `/` — Home page with hero and story grid
- `/stories` — Full story catalog
- `/stories/:storyId` — Redirects directly to `/reader/:storyId`
- `/reader/:storyId` — Full-screen interactive storybook reader
- `/favorites` — Locally saved favorite stories
