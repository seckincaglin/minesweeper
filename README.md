# 💣 Minesweeper

A classic Minesweeper game built with HTML5, CSS, and Vanilla JavaScript.

## 🎮 Live Demo

**Play now:** [https://minesweeper-five-woad.vercel.app](https://minesweeper-five-woad.vercel.app)

## ✨ Features

- **Three Difficulty Levels:**
  - Beginner: 9×9 grid with 10 mines
  - Intermediate: 16×16 grid with 40 mines
  - Expert: 30×16 grid with 99 mines

- **Classic Gameplay:**
  - Click to reveal cells
  - Numbers show adjacent mine count
  - Right-click or long-press to flag suspected mines
  - First click is always safe (never hits a mine)
  - Automatic cascade reveal for empty cells

- **Features:**
  - Timer starts on first click
  - Mines remaining counter
  - Best times saved per difficulty (localStorage)
  - Clean, modern visual design
  - Fully mobile-responsive with touch support
  - Long-press to flag on mobile devices

- **Win/Lose Conditions:**
  - Win: Reveal all non-mine cells
  - Lose: Click on a mine (reveals all mines)

## 🛠️ Tech Stack

- HTML5
- CSS3 (with CSS Grid)
- Vanilla JavaScript (no frameworks)
- Capacitor (iOS support)
- Vercel (deployment)

## 📱 iOS App

The game is set up with Capacitor for iOS deployment:

```bash
npm install
npx cap open ios
```

## 🎨 Design

- Purple gradient background
- Clean white card interface
- Color-coded numbers (traditional Minesweeper style)
- Hover effects and smooth animations
- Responsive design for all screen sizes

## 🏗️ Project Structure

```
minesweeper/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── game.js            # Game logic and state management
├── www/               # Capacitor web assets
├── ios/               # iOS Capacitor project
├── package.json       # Dependencies
├── capacitor.config.json  # Capacitor configuration
└── vercel.json        # Vercel deployment config
```

## 🚀 Local Development

1. Clone or download the project
2. Open `index.html` in a web browser
3. No build step required!

## 📦 Deployment

Deployed automatically to Vercel:

```bash
vercel --prod --yes
```

## 🎯 Game Controls

- **Left Click / Tap:** Reveal cell
- **Right Click / Long Press:** Flag/unflag cell
- **Difficulty Buttons:** Switch between Beginner, Intermediate, Expert
- **New Game Button:** Restart current difficulty

## 💾 Data Storage

Best times are stored in browser localStorage and persist across sessions.

## 📝 License

MIT

---

Built with ❤️ for classic puzzle gaming
