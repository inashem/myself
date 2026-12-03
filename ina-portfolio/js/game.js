/* Egg Catcher: catch eggs in the basket. Golden = +5, rotten = lose a life, missing a fresh egg = lose a life. */
(function () {
  "use strict";
  var canvas = document.getElementById("game");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var W = 420, H = 560;
  canvas.width = W; canvas.height = H;

  var elScore = document.getElementById("gScore");
  var elLives = document.getElementById("gLives");
  var elBest = document.getElementById("gBest");
  var elLevel = document.getElementById("gLevel");
  var btnStart = document.getElementById("gStart");
  var btnPause = document.getElementById("gPause");

  var best = 0;
  try { best = parseInt(localStorage.getItem("eggBest") || "0", 10) || 0; } catch (e) {}
  elBest.textContent = best;

  var basket = { x: W / 2 - 40, y: H - 56, w: 80, h: 34 };
  var eggs = [], state = "ready"; // ready | playing | paused | over
  var score = 0, lives = 3, level = 1, spawnIn = 0, last = 0;
  var left = false, right = false;

  function reset() {
    eggs = []; score = 0; lives = 3; level = 1; spawnIn = 0.4;
    basket.x = W / 2 - basket.w / 2;
    hud();
  }
  function hud() {
    elScore.textContent = score; elLives.textContent = lives; elLevel.textContent = level; elBest.textContent = best;
  }
  function start() {
    if (state === "playing") return;
    if (state === "paused") { state = "playing"; last = performance.now(); btnPause.textContent = "Pause"; return; }
    reset(); state = "playing"; last = performance.now(); btnPause.textContent = "Pause";
  }
  function pause() {
    if (state === "playing") { state = "paused"; btnPause.textContent = "Resume"; }
    else if (state === "paused") start();
  }
  function spawn() {
    var r = Math.random(), type = "fresh";
    if (r < 0.08) type = "gold"; else if (r < 0.22) type = "rotten";
    eggs.push({ x: 20 + Math.random() * (W - 40), y: -20, vy: 120 + level * 28 + Math.random() * 40, type: type, rot: Math.random() * 6 });
  }
  function loseLife() {
    lives--; hud();
    if (lives <= 0) {
      state = "over";
      if (score > best) { best = score; try { localStorage.setItem("eggBest", String(best)); } catch (e) {} hud(); }
    }
  }
  function update(dt) {
    var sp = 340;
    if (left) basket.x -= sp * dt;
    if (right) basket.x += sp * dt;
    basket.x = Math.max(0, Math.min(W - basket.w, basket.x));

    spawnIn -= dt;
    if (spawnIn <= 0) { spawn(); spawnIn = Math.max(0.35, 1.0 - level * 0.07) * (0.7 + Math.random() * 0.6); }

    for (var i = eggs.length - 1; i >= 0; i--) {
      var g = eggs[i];
      g.y += g.vy * dt; g.rot += dt * 2;
      var caught = g.y > basket.y && g.y < basket.y + basket.h && g.x > basket.x && g.x < basket.x + basket.w;
      if (caught) {
        eggs.splice(i, 1);
        if (g.type === "rotten") { loseLife(); }
        else {
          score += g.type === "gold" ? 5 : 1;
          var nl = 1 + Math.floor(score / 12);
          if (nl !== level) level = nl;
          hud();
        }
      } else if (g.y > H + 20) {
        eggs.splice(i, 1);
        if (g.type === "fresh") loseLife();
      }
      if (state === "over") break;
    }
  }
  function drawEgg(g) {
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(Math.sin(g.rot) * 0.25);
    var fill = g.type === "gold" ? "#f2c230" : g.type === "rotten" ? "#7c8a5a" : "#f6efe0";
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = g.type === "gold" ? "#b8860b" : g.type === "rotten" ? "#3f4a2a" : "#c9bfa6"; ctx.stroke();
    if (g.type === "rotten") { ctx.fillStyle = "#3f4a2a"; ctx.fillRect(-5, -3, 3, 3); ctx.fillRect(3, -3, 3, 3); ctx.fillRect(-4, 4, 8, 2); }
    ctx.restore();
  }
  function text(t, y, size, color) {
    ctx.fillStyle = color || "#e7efe9"; ctx.font = "700 " + size + "px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.fillText(t, W / 2, y);
  }
  function draw() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#10261a"); bg.addColorStop(1, "#1d4a2f");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2c6b3f"; ctx.fillRect(0, H - 18, W, 18);
    // basket
    ctx.fillStyle = "#b5793a"; ctx.beginPath();
    ctx.moveTo(basket.x, basket.y); ctx.lineTo(basket.x + basket.w, basket.y);
    ctx.lineTo(basket.x + basket.w - 10, basket.y + basket.h); ctx.lineTo(basket.x + 10, basket.y + basket.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a5a28"; ctx.lineWidth = 2;
    for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(basket.x + k * basket.w / 4, basket.y); ctx.lineTo(basket.x + k * basket.w / 4, basket.y + basket.h); ctx.stroke(); }
    eggs.forEach(drawEgg);
    if (state === "ready") { text("Egg Catcher", H / 2 - 20, 34); text("Press Start or Space", H / 2 + 18, 18, "#9bd9b4"); }
    if (state === "paused") { text("Paused", H / 2, 34); }
    if (state === "over") { text("Game over", H / 2 - 24, 36, "#ff9b92"); text("Score " + score + "   Best " + best, H / 2 + 14, 20); text("Press Start to play again", H / 2 + 46, 16, "#9bd9b4"); }
  }
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === "playing") update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function moveTo(clientX) {
    var r = canvas.getBoundingClientRect();
    basket.x = Math.max(0, Math.min(W - basket.w, (clientX - r.left) * (W / r.width) - basket.w / 2));
  }
  canvas.addEventListener("pointermove", function (e) { if (state === "playing") moveTo(e.clientX); });
  canvas.addEventListener("pointerdown", function (e) { canvas.focus(); if (state === "playing") moveTo(e.clientX); });
  document.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    var typing = /^(input|textarea|select)$/i.test((document.activeElement || {}).tagName || "");
    if (typing) return;
    if (k === "arrowleft" || k === "a") { left = true; if (state === "playing") e.preventDefault(); }
    else if (k === "arrowright" || k === "d") { right = true; if (state === "playing") e.preventDefault(); }
    else if (k === "p" && (state === "playing" || state === "paused")) pause();
    else if (k === " " && document.activeElement === canvas) { e.preventDefault(); if (state === "playing") pause(); else start(); }
  });
  document.addEventListener("keyup", function (e) {
    var k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") left = false;
    if (k === "arrowright" || k === "d") right = false;
  });
  btnStart.addEventListener("click", start);
  btnPause.addEventListener("click", pause);
  // Pause automatically when the tab is hidden
  document.addEventListener("visibilitychange", function () { if (document.hidden && state === "playing") pause(); });

  reset();
  requestAnimationFrame(function (t) { last = t; loop(t); });
})();
