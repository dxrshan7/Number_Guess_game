<!DOCTYPE html>
<html lang="en">
<head>
# 🎮 Neon Number Guess

A fun, interactive number guessing game with a neon-inspired gaming interface. Test your logic, challenge yourself across different difficulty levels, and compete for the highest score!

## ✨ Features

- 🌌 Modern neon-themed user interface
- 🎯 Random number generation
- 🟢 Easy, Medium and Hard difficulty modes
- 💡 Smart hints (Too High / Too Low)
- 🏆 Local leaderboard with top scores
- 🎉 Confetti animation when you win
- 🔊 Interactive sound effects with mute option
- 🔄 New game and replay functionality
- 📱 Responsive design for mobile and desktop

## 🛠️ Technologies Used

- HTML5 – Game structure
- CSS3 – Styling, neon effects and responsive design
- JavaScript – Game logic and interactivity
- LocalStorage – Saving leaderboard scores

## 🎮 How to Play

1. Choose your difficulty level.
2. Enter a number within the given range.
3. Follow the hints to find the hidden number.
4. Guess correctly before running out of attempts.
5. Save your name to the leaderboard when you win!

## 🚀 Run Locally

1. Clone this repository:

   ```bash
   git clone https://github.com/dxrshan7/neon-number-guess.git
   ```

2. Open the project folder.
3. Open `index.html` in your browser.

No additional installation required.

## 🌐 Live Demo

[Play Neon Number Guess](https://dxrshan7.github.io/neon-number-guess/)

## 📂 Project Structure

```text
neon-number-guess/
│
├── index.html
├── styles.css
├── script.js
└── README.md
```

## 👨‍💻 Developer

**Darshan D**

GitHub: [@dxrshan7](https://github.com/dxrshan7)

---

⭐ If you enjoy the game, give this repository a star!

*Built with curiosity, creativity and JavaScript.*/script>
</head>
<body>
  <div class="ambient ambient-one"></div>
  <div class="ambient ambient-two"></div>
  <main class="app-shell">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Neon Number Guess home">
        <span class="brand-icon">✦</span><span>NEON<span class="brand-accent">GUESS</span></span>
      </a>
      <button class="sound-toggle" id="soundToggle" type="button" aria-pressed="true">
        <span id="soundIcon">♫</span><span id="soundLabel">Sound on</span>
      </button>
    </header>

    <section class="hero">
      <div class="eyebrow"><span class="live-dot"></span> SOLO ARCADE MODE</div>
      <h1>Guess the <span>number.</span></h1>
      <p class="subtitle">Trust your instincts. Beat the odds. Own the leaderboard.</p>
    </section>

    <section class="game-layout">
      <article class="game-card panel">
        <div class="card-heading">
          <div>
            <p class="section-kicker">YOUR CHALLENGE</p>
            <h2>Find the hidden number</h2>
          </div>
          <div class="round-badge" id="roundBadge">ROUND 01</div>
        </div>

        <div class="difficulty-wrap">
          <label for="difficulty">DIFFICULTY</label>
          <select id="difficulty">
            <option value="easy">Easy · 1–50 · 10 tries</option>
            <option value="medium" selected>Medium · 1–100 · 7 tries</option>
            <option value="hard">Hard · 1–500 · 8 tries</option>
          </select>
        </div>

        <div class="range-line">
          <span>NUMBER RANGE</span><strong id="rangeText">1 — 100</strong>
        </div>

        <div class="attempt-block">
          <div class="attempt-label"><span>ATTEMPTS LEFT</span><strong id="attemptText">7 / 7</strong></div>
          <div class="progress-track"><div class="progress-fill" id="attemptBar"></div></div>
        </div>

        <form id="guessForm" class="guess-form">
          <label for="guessInput">ENTER YOUR GUESS</label>
          <div class="input-row">
            <input id="guessInput" type="number" inputmode="numeric" min="1" max="100" placeholder="?" autocomplete="off" required>
            <button class="guess-button" type="submit">GUESS <span>↗</span></button>
          </div>
        </form>

        <div class="feedback" id="feedback" role="status" aria-live="polite">
          <span class="feedback-symbol">◎</span><span id="feedbackText">Your first guess is waiting.</span>
        </div>

        <div class="game-footer">
          <span id="guessCount">0 guesses made</span>
          <button class="text-button" id="newGameButton" type="button">↻ New game</button>
        </div>
      </article>

      <aside class="side-column">
        <section class="panel stat-card">
          <p class="section-kicker">CURRENT STREAK</p>
          <div class="stat-value" id="streakValue">0 <span>✦</span></div>
          <p class="muted">Consecutive wins in this session</p>
        </section>
        <section class="panel leaderboard-card">
          <div class="leaderboard-heading">
            <div><p class="section-kicker">THE HALL OF FAME</p><h2>Leaderboard</h2></div>
            <span class="trophy">♛</span>
          </div>
          <p class="leaderboard-note">Your best local scores on this device.</p>
          <ol class="leaderboard-list" id="leaderboardList">
            <li class="empty-state">Win a round to claim your spot.</li>
          </ol>
          <button class="clear-button" id="clearScoresButton" type="button">Clear scores</button>
        </section>
      </aside>
    </section>
    <footer class="page-footer">BUILT TO PLAY <span>•</span> MADE FOR THE CURIOUS</footer>
  </main>

  <div class="modal-backdrop" id="resultModal" hidden>
    <section class="result-modal panel" role="dialog" aria-modal="true" aria-labelledby="resultTitle">
      <div class="result-icon" id="resultIcon">✦</div>
      <p class="section-kicker" id="resultKicker">ROUND COMPLETE</p>
      <h2 id="resultTitle">You got it!</h2>
      <p class="result-copy" id="resultCopy"></p>
      <div class="score-entry" id="scoreEntry" hidden>
        <label for="playerName">ADD YOUR NAME TO THE LEADERBOARD</label>
        <div class="input-row">
          <input id="playerName" maxlength="14" placeholder="Your name" autocomplete="nickname">
          <button class="guess-button" id="saveScoreButton" type="button">SAVE</button>
        </div>
      </div>
      <button class="guess-button play-again" id="playAgainButton" type="button">PLAY AGAIN ↗</button>
    </section>
  </div>

  <canvas id="confettiCanvas" aria-hidden="true"></canvas>
</body>
</html>
