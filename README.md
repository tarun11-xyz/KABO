<div align="center">

<img src="./docs/kabo-banner.svg" alt="KABO : Let's Show Banner" width="100%" />

<br />

![Players](https://img.shields.io/badge/Players-2--5-c40000?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=111)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![WebSockets](https://img.shields.io/badge/Realtime-WebSockets-f59e0b?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-6-7c3aed?style=for-the-badge&logo=vite&logoColor=white)
![Mobile](https://img.shields.io/badge/Responsive-Portrait%20%26%20Landscape-10b981?style=for-the-badge)

**A fast-paced, cheerful 2.5D anime-cartoon memory & bluffing card game built for 2–5 players with private room codes, smart AI bots, live themes, and custom character avatars!**

[Features](#-features) • [How to Play](#-how-to-play) • [Card Powers](#-card-values--powers) • [Avatars](#-player-avatars) • [Run Locally](#-run-locally) • [Deploy](#-deploy-to-render)

</div>

---

## ✨ Features

- **🎲 True 2.5D Perspective Tabletop** — Tilted angled table slab with grounded floor shadows, thick 4-layer stacked **Draw Pile**, glossy 3D flip cards, and crisp cel-shaded outlines.
- **🔐 Private Room Codes (2–5 Players)** — Create a 4-character room code and play live with friends over WebSockets, or add friendly **AI Bots** (`Mina`, `Kaito`, `Sora`, `Hana`, `Ren`, `Yuki`) anytime.
- **🎨 4 Cheerful Live Themes** — Switch themes instantly in the Lobby **or mid-match** from the top-right palette button (saved automatically in `localStorage`):
  | Theme | Vibe |
  | :---: | :--- |
  | ☀️ **Sunny Meadow** | Sky blue, sunshine yellow, honey wood, emerald-teal felt |
  | 🌸 **Sakura Cafe** | Cherry-blossom pink/peach sky, rosewood rim, cheerful purple felt |
  | 🏖️ **Beach Party** | Tropical aqua sky, warm sand rim, turquoise lagoon felt |
  | 🍬 **Candy Arcade** | Pastel lavender sky, hot-pink rim, vibrant violet-indigo felt |
- **📱 Zero-Overflow Mobile & Desktop UI** — Built specifically for **mobile portrait**, **mobile landscape (horizontal)**, tablets, and full-screen desktop with `Fredoka` cartoon typography.
- **🔊 Synthesized Web Audio SFX** — Crisp card draws, flips, swaps, power chimes, **KABO!** fanfare, and victory sparkles with a quick mute toggle.
- **🃏 Custom Red `KABO` Deck Theme** — Bold crimson vector card backs matching the game logo with chibi court art for **Jack (`J`)**, **Queen (`Q`)**, and **King (`K`)**.

---

## 🎭 Player Avatars

Pick from **8 expressive cartoon avatars** in the Lobby before starting your match:

<div align="center">

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./public/avatars/kitsune.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/shiba.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/neko.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/bunny.jpg" width="84" style="border-radius: 50%;" /> |
| <img src="./public/avatars/panda.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/frog.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/bear.jpg" width="84" style="border-radius: 50%;" /> | <img src="./public/avatars/tanuki.jpg" width="84" style="border-radius: 50%;" /> |

</div>

---

## 🎮 How to Play

1. **Setup**: Each of the **2–5 players** is dealt **6 face-down cards** in a fixed **3 columns × 2 rows** grid.
2. **Initial Peek**: Everyone secretly peeks at their **bottom 3 cards**, memorizes them, and taps **`Got It! Ready`**.
3. **Your Turn**:
   - **Draw from the Draw Pile** *(players cannot take cards from the Discard Pile)* — the drawn card stays hidden from everyone else until thrown on the table.
   - Choose what to do with it:
     - **Swap** it with one of your face-down cards.
     - **Discard** it onto the table.
     - **Throw Match** *(if it matches 1 or 2 cards in your hand)* — throw them **all together** to shrink your hand!
     - **Use Power** *(for `7`, `8`, `9`, `10`, `Q`, `K`)*.
   - **Or Call `KABO!`** instead of drawing if you think you have the **lowest total score**.
4. **Match Throw (Anytime!)**:
   - Whenever a card is on top of the discard pile, tap **`THROW`** on **1 or 2 matching cards** from your hand.
   - **Correct match**: Those slots become empty **`NO CARD`** placeholders (other cards never shift positions!).
   - **Wrong throw**: You keep the card(s) and receive a red **`PENALTY`** card from the Draw Pile at the top of your hand.
5. **Final Round & Reveal**:
   - Calling **`KABO!`** gives every other player **one final turn** before all hands flip face-up.
   - The caller wins if they have (or tie for) the **lowest score** — otherwise, the caller loses and the lowest-scoring player takes the crown!

---

## ⚡ Card Values & Powers

| Card | Points | Power | Effect |
| :---: | :---: | :---: | :--- |
| **`J`** | **`-1 pt`** | — | **Keep it!** Reduces your total score by 1 |
| **`A`** | `1 pt` | — | Low value card |
| **`2 – 6`** | Face | — | Standard face value |
| **`7 – 8`** | Face | 🔵 **`PEEK`** | Secretly look at **1 of your own** cards |
| **`9 – 10`** | Face | 🟣 **`SPY`** | Secretly peek at **1 opponent's** card |
| **`Q`** | `12 pts` | 💗 **`LOW SWAP`** | Blindly swap **1 of your LOWER row** cards with an opponent's **LOWER row** card |
| **`K`** | `13 pts` | 🟠 **`TOP SWAP`** | Blindly swap **1 of your UPPER row** cards with an opponent's **UPPER row** card |

---

## 📂 Project Structure

```text
KABO/
├── docs/
│   └── kabo-banner.svg        # Theme-matching README banner
├── public/
│   └── avatars/               # 8 custom player profile pictures
├── server/
│   └── index.js               # Authoritative Node.js HTTP + WebSocket server & AI bots
├── shared/
│   ├── types.ts               # Shared TypeScript interfaces & WS message contracts
│   └── gameRules.ts           # Deck builder, card values, power zones & theme metadata
├── src/
│   ├── components/
│   │   ├── AvatarBadge.tsx    # Circular avatar frames with host/bot/KABO badges
│   │   ├── GameBoard.tsx      # 2.5D tabletop arena, fixed-slot hands & controls
│   │   ├── KaboLogo.tsx       # Vector logo matching the red KABO card back
│   │   ├── LobbyScreen.tsx    # Wide 2-column showcase lobby & waiting room
│   │   ├── PlayingCard.tsx    # Glossy 3D flip cards, chibi J/Q/K art & red SVG back
│   │   ├── RulesModal.tsx     # Illustrated "How to Play" modal
│   │   └── ThemePicker.tsx    # Live 4-theme switcher popover
│   ├── utils/
│   │   └── sound.ts           # Web Audio synthesized SFX engine
│   ├── App.tsx                # WebSocket client state & routing
│   ├── index.css              # 2.5D table, 4 themes, responsive portrait & landscape CSS
│   └── main.tsx               # App entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 💻 Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Quick Start (Single Terminal)
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd KABO
npm install
npm run build && node server/index.js
```
Open **http://localhost:3001** in your browser!

> On Windows Command Prompt: `npm start` runs both the build and the server automatically.

### Development Mode (Auto-Reload)
Run two terminals:
```bash
# Terminal 1 — WebSocket server (port 3001)
npm run server

# Terminal 2 — Vite frontend (port 5173)
npm run dev
```
Open **http://localhost:5173**.

---

## 🚀 Deploy to Render

Because **KABO** uses a persistent WebSocket server (`server/index.js`), static-only hosts (like Netlify alone) cannot create or join rooms. Deploy it as a single **Web Service** on [Render](https://render.com/):

1. Push this repository to GitHub *(do **not** commit `node_modules`)*.
2. Create a new **Web Service** on Render connected to your GitHub repo.
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node server/index.js`
4. **Environment Variables:** None required! Render sets `PORT` automatically and serves both the built frontend and `/ws` WebSockets from one URL.

---

<div align="center">

Made with ❤️, crisp cards, and friendly chaos — **KABO : Let's Show!**

</div>
