const SETTINGS = {
  easy:   { min: 1, max: 50, tries: 10 },
  medium: { min: 1, max: 100, tries: 7 },
  hard:   { min: 1, max: 500, tries: 8 }
};

const $ = (id) => document.getElementById(id);
const difficulty = $("difficulty");
const guessInput = $("guessInput");
const guessForm = $("guessForm");
const feedback = $("feedback");
const feedbackText = $("feedbackText");
const attemptText = $("attemptText");
const attemptBar = $("attemptBar");
const rangeText = $("rangeText");
const guessCount = $("guessCount");
const modal = $("resultModal");
const confettiCanvas = $("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");

let secretNumber;
let attemptsLeft;
let guessesMade;
let round = 1;
let streak = 0;
let gameOver = false;
let soundEnabled = true;
let audioContext;
let confettiPieces = [];
let confettiFrame;

function currentSettings() { return SETTINGS[difficulty.value]; }

function startGame() {
  const settings = currentSettings();
  secretNumber = Math.floor(Math.random() * (settings.max - settings.min + 1)) + settings.min;
  attemptsLeft = settings.tries;
  guessesMade = 0;
  gameOver = false;
  guessInput.min = settings.min;
  guessInput.max = settings.max;
  guessInput.value = "";
  guessInput.disabled = false;
  $("guessForm").querySelector("button").disabled = false;
  rangeText.textContent = `${settings.min} — ${settings.max}`;
  $("roundBadge").textContent = `ROUND ${String(round).padStart(2, "0")}`;
  feedback.className = "feedback";
  $("feedback").querySelector(".feedback-symbol").textContent = "◎";
  feedbackText.textContent = "Your first guess is waiting.";
  updateStats();
  modal.hidden = true;
  guessInput.focus();
}

function updateStats() {
  const total = currentSettings().tries;
  attemptText.textContent = `${attemptsLeft} / ${total}`;
  attemptBar.style.width = `${(attemptsLeft / total) * 100}%`;
  guessCount.textContent = `${guessesMade} ${guessesMade === 1 ? "guess" : "guesses"} made`;
  $("streakValue").innerHTML = `${streak} <span>✦</span>`;
}

function playTone(frequency = 440, duration = 0.12, type = "sine") {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.02);
  } catch (error) {
    // Sound is optional; the game remains playable if audio is unavailable.
  }
}

function setFeedback(message, kind = "") {
  feedback.className = `feedback ${kind}`;
  feedback.querySelector(".feedback-symbol").textContent = kind === "good" ? "✦" : kind === "bad" ? "↗" : "◎";
  feedbackText.textContent = message;
}

function handleGuess(event) {
  event.preventDefault();
  if (gameOver) return;
  const guess = Number(guessInput.value);
  const settings = currentSettings();

  if (!Number.isInteger(guess) || guess < settings.min || guess > settings.max) {
    setFeedback(`Enter a whole number from ${settings.min} to ${settings.max}.`, "bad");
    playTone(180, 0.12, "square");
    guessInput.focus();
    return;
  }

  guessesMade++;
  attemptsLeft--;
  if (guess === secretNumber) {
    gameOver = true;
    streak++;
    updateStats();
    setFeedback("Bullseye! You found the hidden number.", "good");
    playTone(660, 0.12);
    setTimeout(() => playTone(880, 0.18), 110);
    launchConfetti();
    showResult(true);
  } else if (attemptsLeft <= 0) {
    gameOver = true;
    streak = 0;
    updateStats();
    setFeedback(`Out of tries! The number was ${secretNumber}.`, "bad");
    playTone(160, 0.35, "triangle");
    showResult(false);
  } else {
    const direction = guess < secretNumber ? "Too low" : "Too high";
    const distance = Math.abs(secretNumber - guess);
    const hint = distance <= 5 ? "You're very close!" : distance <= 15 ? "Getting warmer." : "Keep adjusting.";
    setFeedback(`${direction}. ${hint}`, "bad");
    playTone(guess < secretNumber ? 300 : 240, 0.1, "triangle");
    updateStats();
  }
  guessInput.value = "";
  if (!gameOver) guessInput.focus();
}

function showResult(won) {
  $("resultIcon").textContent = won ? "✦" : "↻";
  $("resultKicker").textContent = won ? "CHALLENGE CLEARED" : "ROUND OVER";
  $("resultTitle").textContent = won ? "You nailed it!" : "Not this time.";
  $("resultCopy").textContent = won
    ? `The number was ${secretNumber}. You solved it in ${guessesMade} ${guessesMade === 1 ? "guess" : "guesses"} on ${difficulty.value} mode.`
    : `The hidden number was ${secretNumber}. Give it another shot and beat your score.`;
  $("scoreEntry").hidden = !won;
  $("playerName").value = "";
  $("playAgainButton").textContent = won ? "NEXT ROUND ↗" : "TRY AGAIN ↗";
  modal.hidden = false;
  if (won) $("playerName").focus();
  else $("playAgainButton").focus();
}

function getScores() {
  try { return JSON.parse(localStorage.getItem("neonGuessScores") || "[]"); }
  catch { return []; }
}

function saveScore() {
  const name = $("playerName").value.trim().slice(0, 14) || "Player";
  const settings = currentSettings();
  const points = Math.max(10, (settings.tries - guessesMade + 1) * 100 + Math.round((settings.max / settings.tries)));
  const scores = getScores();
  scores.push({ name, points, guesses: guessesMade, difficulty: difficulty.value, date: new Date().toISOString() });
  scores.sort((a, b) => b.points - a.points || a.guesses - b.guesses || a.date.localeCompare(b.date));
  try {
    localStorage.setItem("neonGuessScores", JSON.stringify(scores.slice(0, 10)));
  } catch (error) {
    setFeedback("Could not save scores in this browser.", "bad");
  }
  renderLeaderboard();
  $("scoreEntry").hidden = true;
  $("resultCopy").textContent += ` ${name}, your score of ${points} has been added to this device's leaderboard.`;
  playTone(740, 0.14);
}

function renderLeaderboard() {
  const list = $("leaderboardList");
  const scores = getScores();
  list.innerHTML = "";
  if (!scores.length) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Win a round to claim your spot.";
    list.appendChild(empty);
    return;
  }
  scores.slice(0, 5).forEach((score, index) => {
    const item = document.createElement("li");
    const rank = document.createElement("span");
    rank.className = "rank";
    rank.textContent = `0${index + 1}`;
    const nameWrap = document.createElement("span");
    nameWrap.className = "score-name";
    const name = document.createElement("strong");
    name.textContent = score.name;
    const detail = document.createElement("span");
    detail.className = "score-detail";
    detail.textContent = ` · ${score.difficulty} · ${score.guesses} guesses`;
    nameWrap.append(name, detail);
    const points = document.createElement("span");
    points.className = "score-points";
    points.textContent = score.points;
    item.append(rank, nameWrap, points);
    list.appendChild(item);
  });
}

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = Math.floor(window.innerWidth * ratio);
  confettiCanvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function launchConfetti() {
  resizeCanvas();
  const colors = ["#5eeaff", "#9a7cff", "#ff6bcf", "#6dffbd", "#ffd779"];
  confettiPieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.5,
    size: 4 + Math.random() * 6,
    speed: 2 + Math.random() * 4,
    drift: (Math.random() - 0.5) * 2.5,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.15,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  cancelAnimationFrame(confettiFrame);
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confettiPieces.forEach(piece => {
    piece.y += piece.speed;
    piece.x += piece.drift;
    piece.rotation += piece.spin;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.65);
    ctx.restore();
  });
  confettiPieces = confettiPieces.filter(piece => piece.y < window.innerHeight + 20);
  if (confettiPieces.length) confettiFrame = requestAnimationFrame(animateConfetti);
  else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

guessForm.addEventListener("submit", handleGuess);
$("newGameButton").addEventListener("click", () => { round++; startGame(); playTone(520, 0.08); });
$("playAgainButton").addEventListener("click", () => { round++; startGame(); playTone(520, 0.08); });
difficulty.addEventListener("change", () => { round++; startGame(); });
$("saveScoreButton").addEventListener("click", saveScore);
$("playerName").addEventListener("keydown", event => { if (event.key === "Enter") saveScore(); });
$("soundToggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundIcon").textContent = soundEnabled ? "♫" : "♪";
  $("soundLabel").textContent = soundEnabled ? "Sound on" : "Sound off";
  $("soundToggle").setAttribute("aria-pressed", String(soundEnabled));
  if (soundEnabled) playTone(600, 0.1);
});
$("clearScoresButton").addEventListener("click", () => {
  if (confirm("Clear the leaderboard saved on this device?")) {
    localStorage.removeItem("neonGuessScores");
    renderLeaderboard();
  }
});
window.addEventListener("resize", resizeCanvas);

renderLeaderboard();
startGame();
