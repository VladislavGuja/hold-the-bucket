"use strict";

const $ = id => document.getElementById(id);
const ctx = $("scene").getContext("2d");
const ground = 562;
const balanceKeys = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
const held = new Set();
const touches = new Map();
const touchDevice = matchMedia("(any-pointer:coarse)");
const compactPlayfield = matchMedia("(any-pointer:coarse) and (orientation:portrait)");
let state = "menu";
let run = new Run(LEVELS[0]);
const menuRunner = new Run(LEVELS[0]);
let levelIndex = 0;
let previewIndex = 0;
const progressKey = "tine-galeata-progress-v1";
const records = loadRecords();
let particles = [];
let sprayCredit = 0;
let spraySide = 0;
let dust = [];
let audio;
const settingsKey = "tine-galeata-settings-v1";
const preferences = loadPreferences();
const t = (key, values) => translate(key, preferences.language, values);
const localizedLevel = index => translateLevel(LEVELS[index], index, preferences.language);
const quipCounts = new Map();
const finishCounts = new Map();
let settingsDialog = null;

function showSettingsQuip(group, heading, trigger, confirmation = false) {
  const index = quipCounts.get(group) ?? 0;
  quipCounts.set(group, index + 1);
  settingsDialog = { trigger, confirmation };
  $("gauge-dialog-title").textContent = t(heading);
  $("gauge-joke").textContent = settingsQuip(group, index, preferences.language);
  const dialog = $("gauge-dialog");
  const accept = $("gauge-accept");
  const decline = $("gauge-decline");
  dialog.returnValue = "";
  accept.value = confirmation ? "enable" : "ok";
  decline.hidden = !confirmation;
  dialog.showModal();
  (confirmation ? decline : accept).focus({ preventScroll: true });
}

let animation = 0;
const music = $("music");
music.volume = .22;

function syncMusic() {
  if (preferences.muted || document.hidden) {
    music.pause();
  } else if (music.paused) {
    music.play().catch(() => {});
  }
}

// Browsers may require a user gesture before allowing audible playback.
document.addEventListener("click", syncMusic, { once: true });
document.addEventListener("keydown", syncMusic, { once: true });

function sound(freq, duration, volume = .04, type = "triangle", end = freq) {
  if (preferences.muted || !audio || audio.state !== "running") return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, start);
  oscillator.frequency.exponentialRampToValueAtTime(end, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function unlockAudio() {
  if (preferences.muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
}

function loadPreferences() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(settingsKey));
  } catch {
    // A restricted browser can still keep settings for this session.
  }
  return {
    language: LANGUAGES.includes(saved?.language) ? saved.language : "en",
    muted: saved?.muted === true,
    gauge: saved?.gaugeOptIn === true,
    difficulty: Object.hasOwn(DIFFICULTIES, saved?.difficulty) ? saved.difficulty : "normal",
  };
}

function savePreferences() {
  try {
    const { language, muted, gauge, difficulty } = preferences;
    localStorage.setItem(settingsKey, JSON.stringify({ language, muted, gaugeOptIn: gauge, difficulty }));
  } catch {
    // Keep the in-memory selection when storage is unavailable.
  }
}

function syncSettings() {
  document.documentElement.lang = preferences.language;
  document.title = t("gameTitle");
  $("stage").setAttribute("aria-label", t("gameTitle"));
  const labels = {
    "language-label": "language", "gauge-label": "gauge",
    "gauge-accept": "acceptGauge", "gauge-decline": "declineGauge",
    "difficulty-label": "difficulty", "difficulty-easy": "easy",
    "difficulty-normal": "normal", "difficulty-hard": "hard",
    "balance-label": "balance", "duck-label": "duck", "water-label": "water",
    "mute-label": preferences.muted ? "muted" : "sound",
    "option-ro": "languageRo", "option-ru": "languageRu",
    "option-en": "languageEn", "option-es": "languageEs",
  };
  for (const [id, key] of Object.entries(labels)) $(id).textContent = t(key);
  $("keys").setAttribute("aria-label", t("controls"));
  $("touch-controls").setAttribute("aria-label", t("controls"));
  for (const item of $("touch-controls").children) {
    const code = item.dataset.touch;
    item.setAttribute("aria-label", t(code === "KeyS" ? "duck" : code === "KeyA" ? "leftControl" : "rightControl"));
  }
  $("touch-duck").textContent = t("duck");
  $("pause").setAttribute("aria-label", t("pause"));
  $("pause").title = t("pause") + " · Esc";
  $("balance").setAttribute("aria-label", t("gauge"));
  $("language").value = preferences.language;
  $("difficulty").value = preferences.difficulty;
  for (const language of LANGUAGES) {
    const option = $("option-" + language);
    option.hidden = language === preferences.language;
    option.disabled = option.hidden;
  }
  const soundToggle = $("sound-toggle");
  soundToggle.setAttribute("aria-label", t("sound"));
  soundToggle.setAttribute("aria-pressed", String(!preferences.muted));
  soundToggle.title = t(preferences.muted ? "muted" : "sound");
  $("gauge-setting").checked = preferences.gauge;
  $("target").hidden = !preferences.gauge;
  $("balance").hidden = !preferences.gauge || !["play", "pause"].includes(state);
}

function mute(value) {
  preferences.muted = value;
  savePreferences();
  syncSettings();
  if (value && audio?.state === "running") audio.suspend().catch(() => {});
  else unlockAudio();
  syncMusic();
}

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    return LEVELS.map((level, index) => {
      const value = saved?.[index];
      return Number.isInteger(value) && value >= level.threshold && value <= 100 ? value : null;
    });
  } catch {
    return LEVELS.map(() => null);
  }
}

function saveRecord() {
  const delivered = Math.floor(run.water);
  records[levelIndex] = Math.max(records[levelIndex] ?? 0, delivered);
  try {
    localStorage.setItem(progressKey, JSON.stringify(records));
  } catch {
    // Session progress still works when storage is unavailable.
  }
}

function firstUnfinished() {
  const index = records.indexOf(null);
  return index < 0 ? 0 : index;
}

function button(label, action, secondary = false) {
  const item = document.createElement("button");
  item.type = "button";
  item.textContent = label;
  if (secondary) item.className = "secondary";
  item.addEventListener("click", action);
  $("actions").append(item);
}

function levelMenu() {
  const list = $("levels");
  list.replaceChildren();
  for (const index of LEVELS.keys()) {
    const level = localizedLevel(index);
    const item = document.createElement("button");
    const name = document.createElement("span");
    const rank = document.createElement("span");
    const status = document.createElement("span");
    const unlocked = index === 0 || records[index - 1] !== null;
    item.type = "button";
    item.className = "level-card";
    item.disabled = !unlocked;
    rank.className = "level-number";
    rank.textContent = String(index + 1).padStart(2, "0");
    name.textContent = level.title;
    status.className = "level-status";
    status.textContent = records[index] !== null ? records[index] + "% · " + t("water").toLocaleLowerCase(preferences.language) : unlocked ? t("ready") : t("locked");
    item.append(rank, name, status);
    item.addEventListener("focus", () => {
      previewIndex = index;
      $("message").textContent = level.lesson;
    });
    item.addEventListener("click", () => start(index));
    list.append(item);
  }
}

function syncHud() {
  const water = Math.floor(run.water);
  const progress = Math.floor((run.x - 95) / (run.level.length - 95) * 100);
  $("water").value = run.water;
  $("amount").textContent = water + "%";
  $("route").value = progress;
  $("distance").textContent = progress + "%";
  if (preferences.gauge) updateBalance();
}

function screen(next) {
  state = next;
  syncMusic();
  held.clear();
  touches.clear();
  balance();
  run.input = 0;
  run.duckInput = false;
  const isPlay = state === "play";
  const isRoute = isPlay || state === "pause";
  $("stage").classList.toggle("playing", isPlay);
  $("touch-controls").hidden = !isPlay;
  $("panel").hidden = isPlay;
  $("panel").dataset.screen = state;
  $("hud").hidden = !isRoute;
  $("balance").hidden = !isRoute || !preferences.gauge;
  $("settings").hidden = state !== "menu";
  $("sound-toggle").hidden = state !== "menu";
  $("hint").textContent = "";
  $("levels").hidden = state !== "levels";
  $("actions").replaceChildren();
  if (isPlay) {
    syncHud();
    $("stage").focus({ preventScroll: true });
    return;
  }

  const title = $("title");
  $("message").hidden = false;
  const level = localizedLevel(levelIndex);
  $("eyebrow").textContent = level.title;
  if (state === "menu") {
    previewIndex = firstUnfinished();
    $("eyebrow").textContent = t("delivery");
    const name = t("gameTitle");
    const split = name.lastIndexOf(" ");
    const firstLine = document.createElement("span");
    const lastLine = document.createElement("span");
    firstLine.textContent = name.slice(0, split + 1);
    lastLine.textContent = name.slice(split + 1);
    lastLine.className = "title-last";
    title.replaceChildren(firstLine, lastLine);
    $("message").textContent = t("tagline");
    button(t(previewIndex === 0 ? "play" : "resume"), () => start(firstUnfinished()));
    button(t("choose"), () => screen("levels"), true);
  } else if (state === "levels") {
    $("eyebrow").textContent = t("deliveries", { count: records.filter(record => record !== null).length });
    title.textContent = t("choose");
    $("message").textContent = localizedLevel(previewIndex).lesson;
    levelMenu();
    button(t("menu"), () => screen("menu"), true);
    const current = $("levels").children[firstUnfinished()];
    current.focus({ preventScroll: true });
    current.scrollIntoView({ block: "nearest" });
    return;
  } else if (state === "pause") {
    title.textContent = t("pause");
    $("message").textContent = level.goal;
    button(t("resume"), () => screen("play"));
    button(t("restart"), () => start(levelIndex), true);
    button(t("menu"), () => screen("menu"), true);
  } else {
    if (run.won) saveRecord();
    const outcome = run.fallSide ? "fall" : run.won ? "win" : "low";
    const key = levelIndex + ":" + outcome;
    const attempt = finishCounts.get(key) ?? 0;
    finishCounts.set(key, attempt + 1);
    title.textContent = finishLine(levelIndex, preferences.language, outcome, attempt);
    $("message").textContent = "";
    $("message").hidden = true;
    if (run.won && levelIndex < LEVELS.length - 1) button(t("next"), () => start(levelIndex + 1));
    if (run.won && levelIndex === LEVELS.length - 1) {
      $("message").textContent = t("completed");
      $("message").hidden = false;
      button(t("results"), () => screen("levels"));
    }
    button(t("retry"), () => start(levelIndex), run.won);
    button(t("menu"), () => screen("menu"), true);
    sound(run.won ? 392 : 220, .4, .08, "triangle", run.won ? 784 : 98);
  }
  $("actions").firstElementChild.focus({ preventScroll: true });
}

function start(index) {
  unlockAudio();
  levelIndex = index;
  run = new Run(LEVELS[index], preferences.difficulty);
  particles = [];
  sprayCredit = 0;
  spraySide = 0;
  dust = [];
  $("level-name").textContent = localizedLevel(index).title;
  $("target").style.left = run.level.threshold + "%";
  screen("play");
}

$("stage").tabIndex = -1;
$("pause").addEventListener("click", () => screen("pause"));
$("language").addEventListener("change", event => {
  if (!LANGUAGES.includes(event.target.value) || event.target.value === preferences.language) return;
  preferences.language = event.target.value;
  savePreferences();
  syncSettings();
  screen("menu");
  $("language").focus({ preventScroll: true });
});
$("difficulty").addEventListener("change", event => {
  if (!Object.hasOwn(DIFFICULTIES, event.target.value)) return;
  if (preferences.difficulty === event.target.value) return;
  preferences.difficulty = event.target.value;
  savePreferences();
  showSettingsQuip(preferences.difficulty, preferences.difficulty, "difficulty");
});
$("sound-toggle").addEventListener("click", () => mute(!preferences.muted));
$("gauge-setting").addEventListener("change", event => {
  if (event.target.checked) {
    event.target.checked = false;
    showSettingsQuip("gaugePrompt", "gauge", "gauge-setting", true);
    return;
  }
  preferences.gauge = false;
  savePreferences();
  syncSettings();
  showSettingsQuip("gaugeOff", "gauge", "gauge-setting");
});
$("gauge-dialog").addEventListener("close", event => {
  if (!settingsDialog) return;
  const { trigger, confirmation } = settingsDialog;
  settingsDialog = null;
  if (confirmation && event.target.returnValue === "enable") {
    preferences.gauge = true;
    savePreferences();
    syncSettings();
  }
  $(trigger).focus({ preventScroll: true });
});
document.addEventListener("keydown", event => {
  if ($("gauge-dialog").open || event.ctrlKey || event.altKey || event.metaKey ||
      event.target?.matches?.("input,select")) return;
  const code = event.code;
  if (!(code in balanceKeys) && !["Enter", "Escape", "KeyM", "KeyS", "ArrowDown"].includes(code)) return;
  if (event.target instanceof HTMLButtonElement && code === "Enter") return;
  if (state === "levels" && ["ArrowLeft", "ArrowRight", "ArrowDown"].includes(code)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (code === "KeyM") {
    mute(!preferences.muted);
  } else if (code === "Escape") {
    if (state === "play") screen("pause");
    else if (state === "pause") screen("play");
    else if (state !== "menu") screen("menu");
  } else if (code === "Enter" && state !== "play") {
    if (state === "menu") start(firstUnfinished());
    else if (state === "pause") screen("play");
    else if (state === "end") $("actions").firstElementChild.click();
  } else if (state === "play" && (code in balanceKeys || code === "KeyS" || code === "ArrowDown")) {
    held.add(code);
    balance();
  }
});

function balance() {
  const down = new Set([...held, ...touches.values()]);
  const left = down.has("KeyA") || down.has("ArrowLeft");
  const right = down.has("KeyD") || down.has("ArrowRight");
  run.input = Number(right) - Number(left);
  run.duckInput = down.has("KeyS") || down.has("ArrowDown");
  for (const item of $("touch-controls").children) {
    item.classList.toggle("held", down.has(item.dataset.touch));
  }
}

for (const item of $("touch-controls").children) {
  item.addEventListener("pointerdown", event => {
    if (state !== "play" || event.button !== 0) return;
    event.preventDefault();
    item.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, item.dataset.touch);
    balance();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    item.addEventListener(type, event => {
      if (touches.delete(event.pointerId)) balance();
    });
  }
}

document.addEventListener("keyup", event => {
  if (held.delete(event.code)) balance();
});

window.addEventListener("blur", () => {
  if (state === "play") screen("pause");
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "play") screen("pause");
  syncMusic();
});

let grainTexture;

function render() {
  const inMenu = state === "menu" || state === "levels";
  const level = inMenu ? LEVELS[previewIndex] : run.level;
  const portrait = compactPlayfield.matches;
  const view = inMenu ? 0 : Math.max(0, Math.min(level.length - (portrait ? 380 : 810), run.x - (portrait ? 190 : 300)));
  city(view, level.theme);
  if (inMenu) {
    destinationArt(level, 940);
  } else {
    for (const puddle of level.puddles ?? []) {
      const x = puddle.x - view;
      if (x + puddle.w > 0 && x < 1280) obstacleArt(puddle, x);
    }
    for (const obstacle of level.obstacles) {
      const x = obstacle.x - view;
      if (x > -280 && x < 1300) obstacleArt(obstacle, x);
    }
    finishArt(view, level);
    for (const gate of level.gates) gateArt(gate, view);
  }
  grainTexture ??= paperGrain();
  if (grainTexture) box(0, 0, 1280, 720, grainTexture);
  if (inMenu) {
    ctx.save();
    ctx.translate(811, 548);
    ctx.scale(2.28, 2.28);
    menuRunner.time = animation;
    menuRunner.tilt = Math.sin(animation * 1.65) * .045;
    menuRunner.slosh = Math.sin(animation * 2.2) * .19;
    drawRunner(0, 0, menuRunner, "menu");
    ctx.restore();
  } else {
    for (const mote of dust) {
      ctx.save();
      ctx.globalAlpha = mote.life * .75;
      oval(mote.x - view, mote.y, mote.radius, mote.radius * .43, "#dfc39b");
      ctx.restore();
    }
    windArt(view, level.gusts, run.time);
    drawRunner(run.x - view, ground, run, state === "end" ? "end" : "play");
    for (const gate of level.gates) gateArt(gate, view, true);
    for (const particle of particles) {
      ctx.save();
      ctx.translate(particle.x - view, particle.y);
      ctx.rotate(Math.atan2(particle.vy, particle.vx) - Math.PI / 2);
      oval(0, 0, particle.size * .65, particle.size * 1.65, "#8ae5d4");
      ctx.restore();
    }
  }
}

function updateBalance() {
  const gauge = $("balance");
  const needle = Math.max(-1, Math.min(1, run.balance));
  gauge.style.setProperty("--needle", (50 + needle * 50) + "%");
  gauge.style.setProperty("--safe", run.safeBalance * 100 + "%");
  gauge.style.setProperty("--limit-left", (50 - FALL_BALANCE * 50) + "%");
  gauge.style.setProperty("--limit-right", (50 + FALL_BALANCE * 50) + "%");
  gauge.toggleAttribute("data-spill", Math.abs(run.balance) > run.safeBalance && run.water > 0);
  gauge.setAttribute("aria-valuenow", String(Math.round(needle * 100)));
}

function update(dt) {
  const wasAirborne = run.airborne;
  const previousGate = run.hitGate;
  const wasFalling = Boolean(run.fallSide);
  const previousStride = Math.floor(run.stride / Math.PI);
  const previousFeet = runnerFeet(run);
  run.advance(dt);
  if (run.airborne && !wasAirborne) {
    run.launchFeet = previousFeet;
    run.poseFlightTime = 0;
  } else if (run.airborne) {
    run.poseFlightTime += dt;
  } else if (wasAirborne) {
    run.touchdownFeet = previousFeet;
  }
  if (!wasFalling && run.fallSide) sound(180, .34, .08, "triangle", 48);
  else if (previousGate !== run.hitGate) sound(140, .2, .11, "triangle", 49);
  else if (!wasAirborne && run.airborne && run.vy > 0) sound(160, .22, .065, "sine", 490);
  else if (wasAirborne && !run.airborne) {
    sound(95, .12, .048, "triangle", 42);
    for (let i = 0; i < 7; i++) {
      const direction = i % 2 ? 1 : -1;
      dust.push({ x: run.x + direction * i * 3, y: ground - run.y - 2,
        vx: direction * (23 + i * 9), radius: 1.8 + i * .55, life: .55 + i * .035 });
    }
  }
  else if (Math.floor(run.stride / Math.PI) > previousStride) sound(114, .073, .035, "triangle", 51);
  if (run.spilled > 0) {
    const side = run.spillSide;
    if (side !== spraySide) sprayCredit = 0;
    spraySide = side;
    sprayCredit += run.spilled * 2.3;
    const count = Math.min(21, Math.floor(sprayCredit));
    if (count && particles.length < 145) {
      const [rimX, rimY] = bucketRim(run, side);
      const force = Math.min(1, Math.abs(run.flow) / 30 + run.spilled * .1);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: rimX + side * Math.random() * 2,
          y: rimY + Math.random() * 2,
          vx: run.speed * .65 + side * (36 + Math.random() * (37 + force * 98)),
          vy: -12 - Math.random() * (26 + force * 127) - run.vy * .26,
          size: 1.3 + Math.random() * (1.45 + force * 1.75),
        });
      }
    }
    sprayCredit -= Math.floor(sprayCredit);
    if (run.spilled > 3) sound(310, .21, .07, "triangle", 88);
    run.spilled = 0;
  }
  for (const particle of particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 550 * dt;
  }
  particles = particles.filter(particle => particle.y < ground + 27);
  for (const mote of dust) {
    mote.life -= dt * 2.55;
    mote.x += mote.vx * dt;
    mote.y -= dt * 12;
    mote.radius += dt * 10;
  }
  dust = dust.filter(mote => mote.life > 0);

  if (run.done) screen("end");
}

function showGuidance() {
  const controlHint = key => touchDevice.matches ?
    t(key).replace(/\b[ADS]\b/g, character => ({ A: "←", D: "→", S: "↓" })[character]) : t(key);
  const next = run.level.obstacles[run.jumps];
  const approaching = next && next.x - run.x < 285;
  const nearGate = run.level.gates.find(gate => run.x >= gate.x - 220 && run.x <= gate.x + gate.w + 12);
  const nearWind = run.level.gusts.find(zone => run.x >= zone.x - 200 && run.x <= zone.end);
  const firstSeconds = run.time < 2.4;
  const hint = run.fallSide ? "" :
    run.time - run.gateHitTime < .85 ? t("bump") :
    nearGate ? controlHint("duckHint") :
    preferences.gauge && Math.abs(run.balance) > run.safeBalance ? controlHint(run.balance < 0 ? "leanLeft" : "leanRight") :
    nearWind ? t(nearWind.drift < 0 ? "windLeft" : "windRight") :
    firstSeconds ? (levelIndex === 0 ? controlHint("steerHint") : localizedLevel(levelIndex).goal) :
    approaching && next.platform && levelIndex === 0 ? t("climb") : "";
  if ($("hint").textContent !== hint) $("hint").textContent = hint;
}

let lastTimestamp;
let accumulator = 0;
function frame(timestamp) {
  const elapsed = Math.min(.05, (timestamp - (lastTimestamp ?? timestamp)) / 1000);
  lastTimestamp = timestamp;
  if (state !== "pause") animation += elapsed;
  if (state === "play") {
    accumulator += elapsed;
    while (accumulator >= 1 / 120 && state === "play") {
      update(1 / 120);
      accumulator -= 1 / 120;
    }
  } else accumulator = 0;
  if (state === "play") {
    syncHud();
    showGuidance();
  }
  render();
  requestAnimationFrame(frame);
}

syncSettings();
screen("menu");
requestAnimationFrame(frame);
if (window.isSecureContext && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register("offline.js").catch(() => {
    // The game can still run when the hosting context blocks offline storage.
  });
}

















