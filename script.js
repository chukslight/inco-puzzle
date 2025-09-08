console.log("script.js loaded");

// --- Content: role name ↔ description pairs (with emojis on name cards) ---
const PAIRS = [
  { id: "viber",     emoji: "💬✨", name: "viber",     desc: "you’ve shown you’re more than just a \"gm\"; you’re sharing your vibe and making new friends in the main chat" },
  { id: "gigabrain", emoji: "🧠⚡", name: "gigabrain", desc: "you’re top 5 for a month in the quizzes" },
  { id: "incoder",   emoji: "💻🕹️", name: "incoder",   desc: "you created a playable game for incommunity" },
  { id: "inmemer",   emoji: "😂🎯", name: "inmemer",   desc: "your memes and jokes make the whole server laugh" },
  { id: "inartist",  emoji: "🎨🖌️", name: "inartist",  desc: "your arts for Inco should be in the Louvre" },
  { id: "invideo",   emoji: "🎬📹", name: "invideo",   desc: "your videos show our vision" },
  { id: "incos",     emoji: "💜🛡️", name: "incos",     desc: "long-time supporter, true believer" },
  { id: "incos-og",  emoji: "👑🛡️", name: "incos-OG",  desc: "evolved incos. like a community team" }
];

// --- State ---
let deck = [];
let flipped = [];           // indices of currently flipped cards (max 2)
let matches = 0;
let moves = 0;
let timer = null;
let seconds = 0;
let inputLocked = false;

// --- Elements ---
const boardEl    = document.getElementById("board");
const timeEl     = document.getElementById("time");
const movesEl    = document.getElementById("moves");
const restartBtn = document.getElementById("restart");
const winModal   = document.getElementById("winModal");
const finalStats = document.getElementById("finalStats");
const playAgain  = document.getElementById("playAgain");
const confettiEl = document.getElementById("confetti");

// --- Helpers ---
const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

function buildDeck(){
  const cards = [];
  for(const p of PAIRS){
    cards.push({ kind: "title", id: p.id, label: p.name, emoji: p.emoji });
    cards.push({ kind: "desc",  id: p.id, label: p.desc, emoji: "📜"    });
  }
  return shuffle(cards);
}

function startTimer(){
  if(timer) return;
  timer = setInterval(() => {
    seconds++;
    timeEl.textContent = `Time: ${formatTime(seconds)}`;
  }, 1000);
}
function stopTimer(){ clearInterval(timer); timer = null; }

function renderBoard(){
  boardEl.innerHTML = "";
  deck.forEach((card, idx) => {
    const cell = document.createElement("div");
    cell.className = "card";
    cell.dataset.index = idx;

    const btn = document.createElement("button");
    btn.setAttribute("aria-label", "Memory card");

    const back = document.createElement("div");
    back.className = "face back";
    back.innerHTML = `<div class="mark">❓</div><div>Flip</div>`;

    const front = document.createElement("div");
    front.className = "face front";
    front.innerHTML = card.kind === "title"
      ? `<div class="emoji">${card.emoji}</div><div class="title">${card.label}</div>`
      : `<div class="emoji">📜</div><div class="desc">${card.label}</div>`;

    btn.append(back, front);
    cell.appendChild(btn);
    boardEl.appendChild(cell);
  });
}

function flip(idx){
  if(inputLocked) return;
  const cell = boardEl.children[idx];
  if(!cell || cell.classList.contains("matched") || cell.classList.contains("flipped")) return;

  startTimer();
  cell.classList.add("flipped");
  flipped.push(idx);

  if(flipped.length === 2){
    inputLocked = true;
    moves++; movesEl.textContent = `Moves: ${moves}`;

    const [a, b] = flipped;
    const c1 = deck[a], c2 = deck[b];
    const isMatch = c1.id === c2.id && c1.kind !== c2.kind;

    setTimeout(() => {
      if(isMatch){
        boardEl.children[a].classList.remove("flipped");
        boardEl.children[b].classList.remove("flipped");
        boardEl.children[a].classList.add("matched");
        boardEl.children[b].classList.add("matched");
        matches++;

        if(matches === PAIRS.length){
          stopTimer();
          celebrate();
          const accuracy = Math.round((matches / moves) * 100) || 0;
          finalStats.textContent = `Time: ${formatTime(seconds)} • Moves: ${moves} • Accuracy: ${accuracy}%`;
          winModal.hidden = false;
        }
      }else{
        boardEl.children[a].classList.add("shake");
        boardEl.children[b].classList.add("shake");
        setTimeout(() => {
          boardEl.children[a].classList.remove("shake","flipped");
          boardEl.children[b].classList.remove("shake","flipped");
        }, 350);
      }
      flipped = [];
      inputLocked = false;
    }, 650);
  }
}

function celebrate(){
  for(let i=0;i<120;i++){
    const p = document.createElement("i");
    p.style.left = Math.random()*100 + "vw";
    p.style.setProperty("--h", Math.floor(Math.random()*360));
    p.style.setProperty("--r", (Math.random()*360) + "deg");
    p.style.animationDuration = (1.4 + Math.random()*0.8) + "s";
    confettiEl.appendChild(p);
    setTimeout(() => p.remove(), 2500);
  }
}

function resetGame(){
  deck = buildDeck();
  matches = 0; moves = 0; seconds = 0; flipped = []; inputLocked = false;
  timeEl.textContent = `Time: ${formatTime(0)}`;
  movesEl.textContent = `Moves: 0`;
  stopTimer();
  renderBoard();
}

// Clicks: both delegation (safe) and per-button (not strictly needed but fine)
boardEl.addEventListener("click", (e) => {
  const cardEl = e.target.closest(".card");
  if(!cardEl || !boardEl.contains(cardEl)) return;
  const idx = Number(cardEl.dataset.index);
  if(Number.isFinite(idx)) flip(idx);
});

restartBtn.addEventListener("click", () => { winModal.hidden = true; resetGame(); });
playAgain.addEventListener("click", () => { winModal.hidden = true; resetGame(); });

// Init
resetGame();
