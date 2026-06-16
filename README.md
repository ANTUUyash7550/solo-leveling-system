# ⚔️ Solo Leveling System

A Solo Leveling–themed personal fitness & goal tracker built with React + Vite.

Track your workouts, daily quests, goals with streaks, and level up your real-life hunter rank.

---

## Features

- 🧍 **Sung Jin-Woo figure** that evolves from E-Rank → S-Rank (Shadow Monarch)
- ⚔️ **Daily Quests** — repeating tasks that auto-reset every day
- 🎯 **Goals** — commitment tracker with per-goal streak counter
- ⏰ **Clock-bound reminders** — browser notifications at quest start time
- 💪 **Workout logger** — push-ups, pull-ups, squats, steps with XP rewards
- 📊 **Stats window** — STR / END / AGI / PER / INT driven by real workout data
- 💾 **Persistent** — all data saved to localStorage, survives page refresh

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm run dev

# 3. Open http://localhost:5173/solo-leveling-system/
```

---

## Deploy to GitHub Pages

### One-time setup

**Step 1 — Create a GitHub repo**

Go to github.com → New repository → name it `solo-leveling-system`

**Step 2 — Push your code**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/solo-leveling-system.git
git push -u origin main
```

**Step 3 — Deploy**

```bash
npm run deploy
```

This builds the app and pushes the `dist/` folder to the `gh-pages` branch automatically.

**Step 4 — Enable GitHub Pages**

- Go to your repo → Settings → Pages
- Source: **Deploy from a branch**
- Branch: **gh-pages** / `/ (root)`
- Save

Your app will be live at:

```
https://YOUR_USERNAME.github.io/solo-leveling-system/
```

---

## If your repo name is different

Edit `vite.config.js` line 5:

```js
base: '/your-actual-repo-name/',
```

---

## Re-deploying updates

```bash
# Make changes, then:
npm run deploy
```

Changes go live in ~30 seconds.

---

## Project Structure

```
solo-leveling-system/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    └── SoloLevelingSystem.jsx   ← all logic lives here
```

---

## XP System

| Exercise | XP per unit |
| -------- | ----------- |
| Push-Ups | 2 XP / rep  |
| Pull-Ups | 5 XP / rep  |
| Squats   | 2 XP / rep  |
| Steps    | 1 XP / 100  |

## Rank Thresholds

| Rank | Min Level |
| ---- | --------- |
| E    | 1         |
| D    | 10        |
| C    | 25        |
| B    | 50        |
| A    | 100       |
| S    | 200       |
