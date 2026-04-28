const vscode = require("vscode");

function activate(context) {
  const disposable = vscode.commands.registerCommand("vscode2048.play", () => {
    const panel = vscode.window.createWebviewPanel(
      "2048 Game",
      "2048 Game",
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );

    panel.webview.html = getWebviewHTML();
  });

  context.subscriptions.push(disposable);
}

function deactivate() { }

function getWebviewHTML() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>2048</title>
<style>
  :root {
    --bg: #0f111a;
    --panel: #171a26;
    --empty: rgba(255,255,255,0.08);
    --text: #ffffff;
    --muted: #b4b8c6;
    --radius: 14px;
    --gap: 10px;
  }

  * { box-sizing: border-box; }

  body {
    margin: 0;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(180deg, #141826 0%, var(--bg) 100%);
    color: var(--text);
    font-family: Arial, sans-serif;
    overflow: hidden;
  }

  .app {
    width: min(92vw, 460px);
    background: rgba(23, 26, 38, 0.92);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 22px;
    padding: 20px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.45);
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;
  }

  h1 {
    margin: 0;
    font-size: 42px;
    line-height: 1;
  }

  .subtitle {
    margin-top: 8px;
    color: var(--muted);
    font-size: 14px;
  }

  .stats {
    display: flex;
    gap: 10px;
  }

  .stat {
    min-width: 82px;
    text-align: center;
    padding: 10px 12px;
    border-radius: 14px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.08);
  }

  .stat .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
  }

  .stat .value {
    margin-top: 4px;
    font-size: 18px;
    font-weight: 700;
  }

  .board-wrap {
    position: relative;
  }

  .board {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1;
    background: rgba(255,255,255,0.04);
    padding: var(--gap);
    border-radius: 20px;
    overflow: hidden;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--gap);
    width: 100%;
    height: 100%;
  }

  .cell {
    border-radius: var(--radius);
    background: var(--empty);
  }

  .tile-layer {
    position: absolute;
    inset: var(--gap);
    pointer-events: none;
  }

  .tile {
    position: absolute;
    transition: transform 150ms cubic-bezier(0.22, 0.61, 0.36, 1);
    will-change: transform;
  }

  .tile-face {
    width: 100%;
    height: 100%;
    border-radius: var(--radius);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: clamp(20px, 5vw, 34px);
    user-select: none;
    box-shadow: inset 0 -2px 0 rgba(0,0,0,0.12);
  }

  .tile-face.spawn {
    animation: tileSpawn 160ms ease-out;
  }

  .tile-face.merge {
    animation: tileMerge 160ms ease-out;
  }

  .tile-face.dead {
    animation: tileFadeOut 160ms ease-out forwards;
  }

  @keyframes tileSpawn {
    0% { transform: scale(0.2); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
  }

  @keyframes tileMerge {
    0% { transform: scale(1); }
    50% { transform: scale(1.14); }
    100% { transform: scale(1); }
  }

  @keyframes tileFadeOut {
    0% { transform: scale(1); opacity: 1; }
    100% { transform: scale(0.2); opacity: 0; }
  }

  .tile-face[data-v="2"]    { background: #eee4da; color: #111827; }
  .tile-face[data-v="4"]    { background: #ede0c8; color: #111827; }
  .tile-face[data-v="8"]    { background: #f2b179; color: white; }
  .tile-face[data-v="16"]   { background: #f59563; color: white; }
  .tile-face[data-v="32"]   { background: #f67c5f; color: white; }
  .tile-face[data-v="64"]   { background: #f65e3b; color: white; }
  .tile-face[data-v="128"]  { background: #edcf72; color: white; font-size: clamp(18px, 4.4vw, 30px); }
  .tile-face[data-v="256"]  { background: #edcc61; color: white; font-size: clamp(18px, 4.4vw, 30px); }
  .tile-face[data-v="512"]  { background: #edc850; color: white; font-size: clamp(18px, 4.4vw, 30px); }
  .tile-face[data-v="1024"] { background: #edc53f; color: white; font-size: clamp(16px, 4vw, 26px); }
  .tile-face[data-v="2048"] { background: #edc22e; color: white; font-size: clamp(16px, 4vw, 26px); }

  .overlay {
    position: absolute;
    inset: var(--gap);
    border-radius: 20px;
    background: rgba(15, 17, 26, 0.78);
    display: none;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 14px;
    text-align: center;
    padding: 20px;
  }

  .overlay.show {
    display: flex;
  }

  .overlay h2 {
    margin: 0;
    font-size: 34px;
  }

  .overlay button,
  .restart {
    border: none;
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    color: white;
    padding: 12px 18px;
    border-radius: 999px;
    font-weight: 700;
    cursor: pointer;
  }

  .hint {
    margin-top: 14px;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.5;
  }

  .hint kbd {
    background: rgba(255,255,255,0.09);
    border: 1px solid rgba(255,255,255,0.12);
    border-bottom-width: 2px;
    padding: 2px 7px;
    border-radius: 8px;
    font-size: 12px;
    color: var(--text);
  }
</style>
</head>
<body>
  <div class="app">
    <div class="header">
      <div>
        <h1>2048</h1>
        <div class="subtitle">Use arrow keys to play. Press R to restart.</div>
      </div>

      <div class="stats">
        <div class="stat">
          <div class="label">Score</div>
          <div class="value" id="score">0</div>
        </div>
        <div class="stat">
          <div class="label">Best</div>
          <div class="value" id="best">0</div>
        </div>
      </div>
    </div>

    <div class="board-wrap">
      <div id="board" class="board">
        <div id="grid" class="grid"></div>
        <div id="tileLayer" class="tile-layer"></div>
      </div>
      <div id="overlay" class="overlay">
        <h2 id="overlayTitle">Game Over</h2>
        <button id="restartBtn">Play Again</button>
      </div>
    </div>

    <div class="hint">
      Move with <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>
      and restart with <kbd>R</kbd>.
    </div>
  </div>

<script>
  const SIZE = 4;
  const ANIM_MS = 160;

  let board = createBoard();
  let tiles = [];
  let nextId = 1;
  let score = 0;
  let best = Number(localStorage.getItem("vscode2048-best") || "0");
  let won = false;
  let gameOver = false;
  let animLock = false;

  const boardEl = document.getElementById("board");
  const gridEl = document.getElementById("grid");
  const tileLayer = document.getElementById("tileLayer");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const overlayEl = document.getElementById("overlay");
  const overlayTitleEl = document.getElementById("overlayTitle");
  const restartBtn = document.getElementById("restartBtn");

  const tileElements = new Map();

  bestEl.textContent = String(best);

  gridEl.innerHTML = Array.from({ length: SIZE * SIZE }, () => '<div class="cell"></div>').join("");

  function createBoard() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }

  function cloneIdBoard(b) {
    return b.map(row => row.map(tile => (tile ? tile.id : 0)));
  }

  function boardsEqual(a, b) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  }

  function emptyCells(b) {
    const cells = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (b[r][c] === null) cells.push([r, c]);
      }
    }
    return cells;
  }

  function createTile(value, row, col, spawn = false) {
    return {
      id: nextId++,
      value,
      row,
      col,
      spawn,
      merged: false,
      dead: false
    };
  }

  function spawnTile() {
    const empties = emptyCells(board);
    if (empties.length === 0) return false;

    const [r, c] = empties[Math.floor(Math.random() * empties.length)];
    const tile = createTile(Math.random() < 0.9 ? 2 : 4, r, c, true);
    tiles.push(tile);
    board[r][c] = tile;
    return true;
  }

  function init() {
    board = createBoard();
    tiles = [];
    nextId = 1;
    score = 0;
    won = false;
    gameOver = false;
    animLock = false;
    overlayEl.classList.remove("show");

    spawnTile();
    spawnTile();
    render();
  }

  function render() {
    scoreEl.textContent = String(score);

    if (score > best) {
      best = score;
      localStorage.setItem("vscode2048-best", String(best));
    }
    bestEl.textContent = String(best);

    const size = tileLayer.clientWidth;
    const gap = 10;
    const cellSize = (size - (SIZE - 1) * gap) / SIZE;
    const step = cellSize + gap;

    const liveIds = new Set();

    for (const tile of tiles) {
      liveIds.add(tile.id);

      let el = tileElements.get(tile.id);
      if (!el) {
        el = document.createElement("div");
        el.className = "tile";

        const face = document.createElement("div");
        face.className = "tile-face";
        el.appendChild(face);

        tileLayer.appendChild(el);
        tileElements.set(tile.id, el);
      }

      el.style.width = \`\${cellSize}px\`;
      el.style.height = \`\${cellSize}px\`;
      el.style.transform = \`translate(\${tile.col * step}px, \${tile.row * step}px)\`;

      const face = el.firstElementChild;
      face.textContent = String(tile.value);
      face.dataset.v = String(tile.value);
      face.className = "tile-face";

      if (tile.spawn) face.classList.add("spawn");
      if (tile.merged) face.classList.add("merge");
      if (tile.dead) face.classList.add("dead");
    }

    for (const [id, el] of tileElements.entries()) {
      if (!liveIds.has(id)) {
        el.remove();
        tileElements.delete(id);
      }
    }
  }

  function slideLine(line) {
    const tilesInLine = line.filter(Boolean);
    const output = [];
    let gained = 0;

    for (let i = 0; i < tilesInLine.length; i++) {
      const current = tilesInLine[i];
      const next = tilesInLine[i + 1];

      if (next && next.value === current.value) {
        current.value *= 2;
        current.merged = true;
        next.dead = true;
        output.push(current);
        gained += current.value;
        i++;
      } else {
        output.push(current);
      }
    }

    while (output.length < SIZE) output.push(null);
    return { line: output, gained };
  }

  function getCoords(dir, index) {
    if (dir === "left") {
      return Array.from({ length: SIZE }, (_, c) => [index, c]);
    }
    if (dir === "right") {
      return Array.from({ length: SIZE }, (_, c) => [index, SIZE - 1 - c]);
    }
    if (dir === "up") {
      return Array.from({ length: SIZE }, (_, r) => [r, index]);
    }
    if (dir === "down") {
      return Array.from({ length: SIZE }, (_, r) => [SIZE - 1 - r, index]);
    }
    return [];
  }

  function canMove(b) {
    if (emptyCells(b).length > 0) return true;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (r + 1 < SIZE && b[r][c] && b[r + 1][c] && b[r][c].value === b[r + 1][c].value) return true;
        if (c + 1 < SIZE && b[r][c] && b[r][c + 1] && b[r][c].value === b[r][c + 1].value) return true;
      }
    }

    return false;
  }

  function has2048(b) {
    return b.some(row => row.some(tile => tile && tile.value >= 2048));
  }

  function showOverlay(title) {
    overlayTitleEl.textContent = title;
    overlayEl.classList.add("show");
  }

  function move(dir) {
    if (animLock || gameOver) return;

    const before = cloneIdBoard(board);
    const newBoard = createBoard();
    let gainedTotal = 0;

    for (let index = 0; index < SIZE; index++) {
      const coords = getCoords(dir, index);
      const lineTiles = coords.map(([r, c]) => board[r][c]).filter(Boolean);

      const { line, gained } = slideLine(lineTiles);
      gainedTotal += gained;

      for (let i = 0; i < SIZE; i++) {
        const tile = line[i];
        if (!tile) continue;

        const [r, c] = coords[i];
        tile.row = r;
        tile.col = c;
        newBoard[r][c] = tile;
      }
    }

    if (boardsEqual(before, cloneIdBoard(newBoard))) {
      return;
    }

    board = newBoard;
    score += gainedTotal;

    spawnTile();
    render();

    if (has2048(board) && !won) {
      won = true;
      showOverlay("You Win!");
    }

    if (!canMove(board)) {
      gameOver = true;
      showOverlay("Game Over");
    }

    animLock = true;

    setTimeout(() => {
      tiles = tiles.filter(tile => !tile.dead);
      for (const tile of tiles) {
        tile.spawn = false;
        tile.merged = false;
      }
      animLock = false;
      render();
    }, ANIM_MS);
  }

  document.addEventListener("keydown", (e) => {
    const key = e.key;

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) {
      e.preventDefault();
    }

    if (key === "ArrowLeft") move("left");
    else if (key === "ArrowRight") move("right");
    else if (key === "ArrowUp") move("up");
    else if (key === "ArrowDown") move("down");
    else if (key.toLowerCase() === "r") init();
  });

  restartBtn.addEventListener("click", init);
  window.addEventListener("resize", render);

  init();
</script>
</body>
</html>
`;
}

module.exports = {
  activate,
  deactivate,
};