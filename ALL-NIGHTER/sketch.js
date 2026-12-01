const MIN_PLAYERS = 2;
const MAX_PLAYERS = 4;
const DEFAULT_HOURS = 3;

const PINK = "#d92d8a";
const BG_COLOR = "#ffffff";
const TILE_COLOR = "#ffffff";
const TEXT_COLOR = "#222222";
const LIGHT_THEME = { bg: [255, 255, 255], tile: [255, 255, 255], text: [34, 34, 34] };
const DARK_THEME = { bg: [17, 17, 17], tile: [17, 17, 17], text: [235, 235, 235] };
const THEME_SPEED = 0.08;
const THEME_KEY = "l";
const SUB_TEXT = "#999999";

const TITLE_TEXT = "ALL-NIGHTER";
const TITLE_COLOR = PINK;
const TITLE_Y = 28;
const TITLE_DOT_GAP = 7;
const TITLE_DOT_SIZE = 5;

const TILE_MAX_SIZE = 500;
const TILE_GAP = 24;
const TILE_RADIUS = 0;
const TILE_BORDER = 1;
const TILES_TOP = 170;
const VENN_OVERLAP = 0.25;
const IRIS_DOT_SIZE = 6;
const PENALTY_RING_WIDTH = TILE_BORDER * 4;
const MAX_PENALTY_RINGS = 20;
const SHAKE_AMOUNT = 8;
const SHAKE_SECONDS = 1.5;

const DUEL_MINUTES = 20;
const RESULT_SECONDS = 10;
const DUEL_BONUS = 3;
const MORPH_SPEED = 0.06;
const TEST_TAUNT_KEY = "g";

const INTRO_HOLD_MS = 1000;
const INTRO_MOVE_MS = 1400;
const INTRO_SCALE = 2.2;
const COUNT_HOLD_SECONDS = 0.8;
const COUNT_CHANGE_SECONDS = 1.5;
const SWIPE_DISTANCE = 0.25;
const SWIPE_WINDOW_MS = 500;
const SWIPE_COOLDOWN_MS = 1200;
const HOURS_MIN = 0.5;
const HOURS_MAX = 5;
const HOURS_STEP = 0.5;
const STUDY_FADE_MS = 700;
const VICTORY_SECONDS = 5;
const PALM_HOLD_SECONDS = 1;
const END_FADE_MS = 1500;
const RESULT_FADE_MS = 800;
const RECORD_KEY = "r";
const TEST_END_KEY = "e";
const DRAW_MESSAGE = "수고 했다 ~";
const DRAW_CLIP_GAP_MS = 600;

const SLEEP_SECONDS = 5;
const DISTRACT_SECONDS = 10;
const YAWN_SECONDS = 3;
const EYE_CLOSED_THRESHOLD = 0.5;
const YAWN_THRESHOLD = 0.6;
const HAND_HOLD_SECONDS = 1;
const TEST_FRIEND_KEY = "f";

const SPEECH_THRESHOLD = 0.02;
const TALK_START_SECONDS = 3;
const FREE_TALK_SECONDS = 15;
const CHAT_LIMIT_SECONDS = 60;
const CHAT_LOCK_MINUTES = 10;
const CONVO_GAP_SECONDS = 5;
const DELAY_CHOICES = [2, 3, 4, 5];
const MONITOR_KEY = "m";

const ROOM_NAME = "OURNIGHT";
const PEER_PREFIX = "allnighter-";
const START_SIGN_SECONDS = 1;
const SEND_INTERVAL_MS = 150;

const MEDIAPIPE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const FACE_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const HAND_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const DOT_FONT = {
  "A": [".###.", "#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  "N": ["#...#", "##..#", "##..#", "#.#.#", "#.#.#", "#..##", "#..##", "#...#"],
  "I": [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "G": [".####", "#....", "#....", "#....", "#....", "#..##", "#...#", ".####"],
  "H": ["#...#", "#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "E": ["#####", "#....", "#....", "#....", "#####", "#....", "#....", "#####"],
  "R": ["####.", "#...#", "#...#", "####.", "##...", "#.#..", "#..#.", "#...#"],
  "-": [".....", ".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", ".....", "....."]
};

let phase = "intro";
let players = [];
let durationMs = 0;
let startTime = 0;
let camVideo = null;
let stats = [];

let faceLandmarker = null;
let lastVideoTime = -1;
let eyesClosedSince = null;
let sleepCounted = false;
let mouthOpenSince = null;
let yawnCounted = false;

let handLandmarker = null;
let faceTopY = null;
let myHandUpSince = null;
let handsUp = [];
let onBreak = false;
let breakStart = 0;
let pausedTotal = 0;
let toggleLatch = false;

let timerStarted = false;
let startSigns = [];
let mySignSince = null;

let audioCtx = null;
let analyser = null;
let micBuffer = null;
let sendGain = null;
let delayNode = null;
let monitorGain = null;
let outgoingStream = null;
let monitorOn = false;

let chatState = "idle";
let myLastLoudAt = -99999;
let lastLoudAt = -99999;
let mySpeaking = false;
let wasMySpeaking = false;
let wasAnySpeaking = false;
let speechStart = 0;
let convoStart = 0;
let lockUntil = 0;
let currentDelay = 0;

let shakeUntil = [0, 0, 0, 0];

let myIris = null;
let faceLostSince = null;
let myEyesClosed = false;
let friendIris = null;
let friendEyesClosed = false;

let duelActive = false;
let duelBy = null;
let duelStart = 0;
let duelBase = [];
let duelResult = "";
let resultUntil = 0;
let duelWinners = [];
let prevSigns = [];
let shapeT = [0, 0, 0, 0];

let peer = null;
let mySlot = null;
let dataConn = null;
let localStream = null;
let remoteVideo = null;
let connected = false;
let netStatus = "";
let friendSpeaking = false;
let clockSync = null;
let lastSendAt = 0;

let pipWin = null;
let pipCanvas = null;
let miniBtn = null;

let introStart = 0;
let playerCount = 0;
let countCandidate = 0;
let countSince = 0;
let swipeHistory = [];
let lastSwipeAt = -99999;
let setupLastVideoTime = -1;
let myName = "";
let remoteName = "";
let hoursValue = HOURS_MIN;
let nameInput = null;
let minusBtn = null;
let plusBtn = null;
let recognizer = null;
let studyFadeStart = -99999;

let micStream = null;
let mediaRecorder = null;
let recChunks = [];
let recState = "idle";
let recStart = 0;
let palmSince = null;
let palmLatch = false;
let myVictory = null;
let friendVictory = null;
let victorySent = false;
let previewAudio = null;

let gameOver = false;
let endStart = 0;
let finalWinners = [];
let finalSnapshot = [];
let victoryPlayed = false;
let playingClip = null;

let darkMode = false;
let themeT = 0;
let bgCol = BG_COLOR;
let tileCol = TILE_COLOR;
let textCol = TEXT_COLOR;
let commandRecognizer = null;
let speechError = "";

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Pretendard, Helvetica Neue, Arial, sans-serif");
  initFaceDetection();
  startMedia();
  introStart = millis();
  document.addEventListener("pointerdown", unlockAudio);
  document.addEventListener("keydown", unlockAudio);
}

function unlockAudio() {
  if (phase === "names" && !recognizer) startListening();
  if (audioCtx && audioCtx.state !== "running") audioCtx.resume();
  if (remoteVideo && remoteVideo.paused) remoteVideo.play().catch(() => {});
}

async function initFaceDetection() {
  const mod = await import(MEDIAPIPE_URL);
  const vision = mod.FaceLandmarker ? mod : mod.default;
  const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_URL + "/wasm");
  faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: "GPU" },
    outputFaceBlendshapes: true,
    runningMode: "VIDEO",
    numFaces: 1
  });

  handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: "GPU" },
    runningMode: "VIDEO",
    numHands: 2
  });

  const warmUp = document.createElement("canvas");
  warmUp.width = 640;
  warmUp.height = 480;
  faceLandmarker.detectForVideo(warmUp, performance.now());
  handLandmarker.detectForVideo(warmUp, performance.now());
}

function detectFace() {
  if (!faceLandmarker || !camVideo || camVideo.readyState < 2) return;
  if (camVideo.currentTime === lastVideoTime) return;
  lastVideoTime = camVideo.currentTime;

  const result = faceLandmarker.detectForVideo(camVideo, performance.now());
  detectHands();

  if (!result.faceBlendshapes || result.faceBlendshapes.length === 0) {
    myIris = null;
    faceTopY = null;
    updateDistracted(true);
    eyesClosedSince = null;
    sleepCounted = false;
    mouthOpenSince = null;
    yawnCounted = false;
    return;
  }

  const lm = result.faceLandmarks[0];
  faceTopY = lm[10].y;
  updateDistracted(false);

  const scores = {};
  for (const c of result.faceBlendshapes[0].categories) {
    scores[c.categoryName] = c.score;
  }

  const eyes = (scores.eyeBlinkLeft + scores.eyeBlinkRight) / 2;
  myEyesClosed = eyes > EYE_CLOSED_THRESHOLD;
  myIris = lm.length > 473 ? [{ x: lm[468].x, y: lm[468].y }, { x: lm[473].x, y: lm[473].y }] : null;

  if (onBreak || !timerStarted) {
    eyesClosedSince = null;
    sleepCounted = false;
    mouthOpenSince = null;
    yawnCounted = false;
    return;
  }

  const jaw = scores.jawOpen;
  const now = millis();

  if (eyes > EYE_CLOSED_THRESHOLD) {
    if (eyesClosedSince === null) eyesClosedSince = now;
    if (!sleepCounted && now - eyesClosedSince >= SLEEP_SECONDS * 1000) {
      stats[0].sleep++;
      sleepCounted = true;
      shakeUntil[0] = millis() + SHAKE_SECONDS * 1000;
    }
  } else {
    eyesClosedSince = null;
    sleepCounted = false;
  }

  if (jaw > YAWN_THRESHOLD) {
    if (mouthOpenSince === null) mouthOpenSince = now;
    if (!yawnCounted && now - mouthOpenSince >= YAWN_SECONDS * 1000) {
      stats[0].yawn++;
      yawnCounted = true;
      shakeUntil[0] = millis() + SHAKE_SECONDS * 1000;
    }
  } else {
    mouthOpenSince = null;
    yawnCounted = false;
  }
}

function updateDistracted(lost) {
  if (!lost || !timerStarted || onBreak) {
    faceLostSince = null;
    return;
  }

  const now = millis();
  if (faceLostSince === null) faceLostSince = now;

  if (now - faceLostSince >= DISTRACT_SECONDS * 1000) {
    stats[0].distracted++;
    shakeUntil[0] = now + SHAKE_SECONDS * 1000;
    faceLostSince = now;
  }
}

function detectHands() {
  if (!handLandmarker) return;

  const result = handLandmarker.detectForVideo(camVideo, performance.now());
  const limit = faceTopY !== null ? faceTopY : 0.25;

  let raised = false;
  let sign = false;
  for (const hand of result.landmarks) {
    if (hand[0].y < limit) raised = true;
    if (isMiddleFinger(hand)) sign = true;
  }

  const now = millis();
  if (sign) {
    if (mySignSince === null) mySignSince = now;
    startSigns[0] = now - mySignSince >= START_SIGN_SECONDS * 1000;
  } else {
    mySignSince = null;
    startSigns[0] = false;
  }

  if (raised) {
    if (myHandUpSince === null) myHandUpSince = now;
    handsUp[0] = now - myHandUpSince >= HAND_HOLD_SECONDS * 1000;
  } else {
    myHandUpSince = null;
    handsUp[0] = false;
  }
}

function isMiddleFinger(hand) {
  const d = (a, b) => dist(hand[a].x * 4 / 3, hand[a].y, hand[b].x * 4 / 3, hand[b].y);
  const extended = (tip, pip) => d(0, tip) > d(0, pip) * 1.15;
  const folded = (tip, pip) => d(0, tip) < d(0, pip);

  return extended(12, 10) && folded(8, 6) && folded(16, 14) && folded(20, 18);
}

function updateStart() {
  if (timerStarted) return;

  if (!connected) {
    for (let i = 1; i < players.length; i++) {
      startSigns[i] = keyIsPressed && key === TEST_FRIEND_KEY;
    }
  }

  if (mySlot === 1 && connected) return;

  if (startSigns.length > 0 && startSigns.every((s) => s)) {
    timerStarted = true;
    startTime = millis();
    pausedTotal = 0;
    prevSigns = startSigns.slice();
  }
}

function updateDuel() {
  if (!timerStarted) return;

  if (!connected) {
    for (let i = 1; i < players.length; i++) {
      startSigns[i] = keyIsPressed && key === TEST_TAUNT_KEY;
    }
  }

  if (mySlot === 1 && connected) return;

  if (duelActive) {
    if (millis() - duelStart >= DUEL_MINUTES * 60 * 1000) endDuel();
    prevSigns = startSigns.slice();
    return;
  }

  if (!onBreak) {
    for (let i = 0; i < startSigns.length; i++) {
      if (startSigns[i] && !prevSigns[i]) {
        beginDuel(i);
        break;
      }
    }
  }
  prevSigns = startSigns.slice();
}

function beginDuel(i) {
  duelActive = true;
  duelBy = i;
  duelStart = millis();
  duelBase = stats.map((s) => ({ ...s }));
  duelResult = "";
}

function endDuel() {
  pausedTotal += millis() - duelStart;
  duelActive = false;
  duelBy = null;
  showDuelResult();
}

function duelCounts(i) {
  const s = stats[i];
  const b = duelBase[i] || { sleep: 0, yawn: 0, distracted: 0 };
  return {
    sleep: s.sleep - b.sleep,
    yawn: s.yawn - b.yawn,
    distracted: s.distracted - b.distracted
  };
}

function showDuelResult(winners) {
  if (!winners) {
    const lost = [0, 1].map((i) => {
      const c = duelCounts(i);
      return c.sleep + c.yawn + c.distracted;
    });
    if (lost[0] < lost[1]) winners = [0];
    else if (lost[1] < lost[0]) winners = [1];
    else winners = [0, 1];
  }

  duelWinners = winners;
  if (winners.includes(0)) stats[0].bonus += DUEL_BONUS;

  if (winners.length === 2) duelResult = "Duel draw! Both get +" + DUEL_BONUS;
  else duelResult = players[winners[0]] + " wins the duel! +" + DUEL_BONUS;
  resultUntil = millis() + RESULT_SECONDS * 1000;
}

function statLine(i) {
  const s = stats[i];
  const c = duelActive ? duelCounts(i) : s;
  return (duelActive ? "Duel  " : "") + "Sleep " + c.sleep + "   Yawn " + c.yawn + "   Distracted " + c.distracted;
}

function bonusLine(i) {
  return stats[i].bonus ? "   Bonus +" + stats[i].bonus : "";
}

function drawStatBox(i, boxX, boxY, alignRight) {
  const main = statLine(i);
  const bonus = bonusLine(i);
  const pad = 8;
  const statH = 24;

  textSize(12);
  const mainW = textWidth(main);
  const bonusW = textWidth(bonus);
  const statW = mainW + bonusW + pad * 2;
  const x = alignRight ? boxX - statW : boxX;

  noStroke();
  fill(bgCol);
  rect(x, boxY, statW, statH);

  textAlign(LEFT, CENTER);
  fill(duelActive ? PINK : textCol);
  text(main, x + pad, boxY + statH / 2);
  fill(PINK);
  text(bonus, x + pad + mainW, boxY + statH / 2);
}

function finalTotal(s) {
  return s.sleep + s.yawn + s.distracted - s.bonus;
}

function checkGameEnd(force = false) {
  if (!timerStarted || onBreak || duelActive || gameOver) return;
  if (!force && getClock().remaining > 0) return;
  if (mySlot === 1 && connected) return;

  const t0 = finalTotal(stats[0]);
  const t1 = stats[1] ? finalTotal(stats[1]) : Infinity;
  let winners = [0, 1];
  if (t0 < t1) winners = [0];
  else if (t1 < t0) winners = [1];
  finishGame(winners);
}

function finishGame(winners) {
  gameOver = true;
  finalWinners = winners;
  finalSnapshot = stats.map((s) => ({ ...s }));
  endStart = millis();
  victoryPlayed = false;

  chatState = "idle";
  setDelay(0);
  setSending(true);
}

function playVictory() {
  victoryPlayed = true;

  if (finalWinners.length === 2) {
    playDrawLoop();
    return;
  }

  const clips = finalWinners.map((i) => (i === 0 ? myVictory : friendVictory)).filter((c) => c);

  const playNext = (k) => {
    if (k >= clips.length) {
      playingClip = null;
      return;
    }
    const audio = new Audio(clips[k].url);
    playingClip = { audio: audio, peaks: clips[k].peaks };
    audio.onended = () => playNext(k + 1);
    audio.play().catch(() => playNext(k + 1));
  };
  playNext(0);
}

function playDrawLoop() {
  const clips = [myVictory, friendVictory].filter((c) => c);
  if (clips.length === 0) {
    setTimeout(playDrawLoop, 2000);
    return;
  }

  const clip = random(clips);
  const audio = new Audio(clip.url);
  playingClip = { audio: audio, peaks: clip.peaks };
  audio.onended = () => setTimeout(playDrawLoop, DRAW_CLIP_GAP_MS);
  audio.play().catch(() => setTimeout(playDrawLoop, 2000));
}

function drawDraw(shapeA, shapeB, cx, cy, d, alpha) {
  const ctx = drawingContext;
  ctx.save();
  ctx.globalAlpha = alpha;
  fillShape(ctx, shapeA.cx, shapeA.cy, shapeA.R, shapeA.t, PINK);
  fillShape(ctx, shapeB.cx, shapeB.cy, shapeB.R, shapeB.t, PINK);
  ctx.restore();

  noStroke();
  fill(255, 255 * alpha);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(d * 0.16);
  text("Draw", cx, cy - d * 0.05);
  textStyle(NORMAL);
  textSize(d * 0.04);
  text(DRAW_MESSAGE, cx, cy + d * 0.08);

  if (playingClip) {
    const a = playingClip.audio;
    const progress = a.duration ? a.currentTime / a.duration : 0;
    drawWave(playingClip.peaks, cx - d * 0.25, cy + d * 0.2, d * 0.5, d * 0.07, color(255, 255 * alpha), color(255, 90 * alpha), progress);
  }
}

function drawResult(cx, cy, d, alpha) {
  const w = finalWinners.length === 1 ? finalWinners[0] : 0;
  const l = 1 - w;
  const ws = finalSnapshot[w];
  const ls = finalSnapshot[l] || { sleep: 0, yawn: 0, distracted: 0, bonus: 0 };
  const title = finalWinners.length === 1 ? players[w] : "Draw";

  const pinkA = color(217, 45, 138, 255 * alpha);
  const greyA = color(153, 153, 153, 255 * alpha);

  const rows = [
    ["Sleep", ws.sleep, ls.sleep],
    ["Yawn", ws.yawn, ls.yawn],
    ["Distracted", ws.distracted, ls.distracted],
    ["Bonus", ws.bonus ? "−" + ws.bonus : 0, ls.bonus ? "−" + ls.bonus : 0],
    ["=", finalTotal(ws), finalTotal(ls)]
  ];

  const onRight = finalWinners.length === 1 && w === 1;
  const rowH = d * 0.07;
  const startY = cy - rowH * 2.5;
  const nameX = cx + d * (onRight ? -0.22 : -0.38);
  const labelX = cx + d * (onRight ? 0.02 : -0.06);
  const winX = cx + d * (onRight ? 0.28 : 0.22);
  const loseX = cx + d * (onRight ? 0.4 : 0.36);
  const waveX = cx + d * (onRight ? -0.2 : -0.3);
  const waveW = d * (onRight ? 0.55 : 0.6);

  noStroke();
  textStyle(BOLD);
  let nameSize = d * 0.075;
  textSize(nameSize);
  while (textWidth(title) > labelX - nameX - d * 0.03 && nameSize > 10) {
    nameSize -= 1;
    textSize(nameSize);
  }
  fill(pinkA);
  textAlign(LEFT, CENTER);
  text(title, nameX, cy - rowH * 0.5);

  textSize(d * 0.042);
  for (let r = 0; r < rows.length; r++) {
    const ry = startY + r * rowH + (r === rows.length - 1 ? rowH * 0.3 : 0);
    textStyle(r === rows.length - 1 ? BOLD : NORMAL);
    fill(pinkA);
    textAlign(LEFT, CENTER);
    text(rows[r][0], labelX, ry);
    textAlign(RIGHT, CENTER);
    text(String(rows[r][1]), winX, ry);
    fill(greyA);
    text(String(rows[r][2]), loseX, ry);
  }
  textStyle(NORMAL);

  stroke(pinkA);
  strokeWeight(1);
  const lineY = startY + (rows.length - 1) * rowH - rowH * 0.25;
  line(labelX, lineY, loseX, lineY);
  noStroke();

  if (playingClip) {
    const a = playingClip.audio;
    const progress = a.duration ? a.currentTime / a.duration : 0;
    drawWave(playingClip.peaks, waveX, startY + rows.length * rowH + d * 0.06, waveW, d * 0.08, pinkA, color(217, 45, 138, 70 * alpha), progress);
  }
}

function updateShapes() {
  for (let i = 0; i < shapeT.length; i++) {
    const target = duelActive && duelBy === i ? 1 : 0;
    shapeT[i] += (target - shapeT[i]) * MORPH_SPEED;
    if (abs(target - shapeT[i]) < 0.001) shapeT[i] = target;
  }
}

function updateBreak() {
  if (!timerStarted || duelActive) return;

  if (!connected) {
    for (let i = 1; i < players.length; i++) {
      handsUp[i] = keyIsPressed && key === TEST_FRIEND_KEY;
    }
  }

  if (mySlot === 1 && connected) return;

  const allUp = handsUp.length > 0 && handsUp.every((up) => up);

  if (allUp && !toggleLatch) {
    toggleLatch = true;
    if (onBreak) {
      pausedTotal += millis() - breakStart;
      onBreak = false;
    } else {
      breakStart = millis();
      onBreak = true;
    }
  } else if (!allUp) {
    toggleLatch = false;
  }
}

function getClock() {
  const now = millis();

  if (mySlot === 1 && connected && clockSync) {
    if (!clockSync.started) return { remaining: clockSync.remaining, breakNow: 0, duelLeft: 0 };
    const dt = now - clockSync.at;
    const paused = clockSync.onBreak || clockSync.duelActive;
    return {
      remaining: max(0, paused ? clockSync.remaining : clockSync.remaining - dt),
      breakNow: clockSync.onBreak ? clockSync.breakElapsed + dt : 0,
      duelLeft: clockSync.duelActive ? max(0, clockSync.duelLeft - dt) : 0
    };
  }

  if (!timerStarted) return { remaining: durationMs, breakNow: 0, duelLeft: 0 };

  const breakNow = onBreak ? now - breakStart : 0;
  const duelNow = duelActive ? now - duelStart : 0;
  return {
    remaining: max(0, durationMs - (now - startTime - pausedTotal - breakNow - duelNow)),
    breakNow: breakNow,
    duelLeft: duelActive ? max(0, DUEL_MINUTES * 60 * 1000 - duelNow) : 0
  };
}

async function startMedia() {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: { echoCancellation: true, noiseSuppression: true }
    });
  } catch (err) {
    netStatus = "Camera or mic blocked";
    return;
  }

  camVideo = document.createElement("video");
  camVideo.srcObject = new MediaStream(stream.getVideoTracks());
  camVideo.muted = true;
  camVideo.playsInline = true;
  camVideo.play();

  micStream = new MediaStream(stream.getAudioTracks());
  initMic(micStream);

  localStream = new MediaStream([
    ...stream.getVideoTracks(),
    ...outgoingStream.getAudioTracks()
  ]);

  connectRoom();
}

function initMic(stream) {
  audioCtx = new AudioContext();
  audioCtx.resume();
  const source = audioCtx.createMediaStreamSource(stream);

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 1024;
  micBuffer = new Float32Array(analyser.fftSize);
  source.connect(analyser);

  sendGain = audioCtx.createGain();
  delayNode = audioCtx.createDelay(6);
  const destination = audioCtx.createMediaStreamDestination();
  source.connect(sendGain);
  sendGain.connect(delayNode);
  delayNode.connect(destination);
  outgoingStream = destination.stream;

  monitorGain = audioCtx.createGain();
  monitorGain.gain.value = 0;
  delayNode.connect(monitorGain);
  monitorGain.connect(audioCtx.destination);
}

function connectRoom() {
  tryPeer(0);
}

function tryPeer(slot) {
  const id = PEER_PREFIX + ROOM_NAME + "-" + slot;
  peer = new Peer(id);
  netStatus = "Connecting...";

  peer.on("open", () => {
    mySlot = slot;
    if (slot === 0) {
      netStatus = "Waiting for friend";
    } else {
      callHost();
    }
  });

  peer.on("error", (err) => {
    if (err.type === "unavailable-id" && slot === 0) {
      peer.destroy();
      tryPeer(1);
    } else if (err.type === "unavailable-id") {
      netStatus = "Room is full";
    } else if (err.type === "peer-unavailable") {
      netStatus = "Reconnecting...";
      retryAsHost();
    } else {
      netStatus = "Connection error";
    }
  });

  peer.on("connection", (conn) => setupData(conn));

  peer.on("call", (call) => {
    call.answer(localStream);
    handleCall(call);
  });
}

function retryAsHost() {
  if (peer) peer.destroy();
  peer = null;
  mySlot = null;
  setTimeout(() => tryPeer(0), 3000);
}

function callHost() {
  const hostId = PEER_PREFIX + ROOM_NAME + "-0";
  setupData(peer.connect(hostId, { reliable: true }));
  handleCall(peer.call(hostId, localStream));
}

function setupData(conn) {
  dataConn = conn;

  conn.on("open", () => {
    connected = true;
    netStatus = "Connected";
    victorySent = false;
  });

  conn.on("data", onData);

  conn.on("close", () => {
    connected = false;
    netStatus = "Friend left";
    handsUp[1] = false;
    startSigns[1] = false;
    friendSpeaking = false;
    if (remoteVideo) {
      remoteVideo.srcObject = null;
      remoteVideo = null;
    }
    if (mySlot === 1) retryAsHost();
  });
}

function handleCall(call) {
  call.on("stream", (stream) => {
    remoteVideo = document.createElement("video");
    remoteVideo.srcObject = stream;
    remoteVideo.playsInline = true;
    remoteVideo.play().catch(() => {});
  });
}

function onData(d) {
  if (d.type === "victory") {
    const blob = new Blob([d.audio]);
    friendVictory = { blob: blob, url: URL.createObjectURL(blob), peaks: d.peaks || [] };
    return;
  }

  if (d.type === "status") {
    remoteName = d.name;
    if (phase === "study") players[1] = d.name;
    handsUp[1] = d.handUp;
    startSigns[1] = d.startSign;
    if (stats[1] && (d.sleep > stats[1].sleep || d.yawn > stats[1].yawn || d.distracted > stats[1].distracted)) {
      shakeUntil[1] = millis() + SHAKE_SECONDS * 1000;
    }
    stats[1] = { sleep: d.sleep, yawn: d.yawn, distracted: d.distracted || 0, bonus: d.bonus || 0 };
    friendSpeaking = d.speaking;
    friendIris = d.iris || null;
    friendEyesClosed = !!d.eyesClosed;
  } else if (d.type === "clock" && mySlot === 1) {
    clockSync = {
      remaining: d.remaining,
      onBreak: d.onBreak,
      breakElapsed: d.breakElapsed,
      started: d.started,
      duelActive: d.duelActive,
      duelLeft: d.duelLeft,
      at: millis()
    };
    onBreak = d.onBreak;
    timerStarted = d.started;

    const wasDuel = duelActive;
    duelActive = d.duelActive;
    duelBy = d.duelBy == null ? null : 1 - d.duelBy;
    if (!wasDuel && duelActive) {
      duelBase = stats.map((s) => ({ ...s }));
      duelResult = "";
    }
    if (wasDuel && !duelActive) {
      const winners = d.duelWinners ? d.duelWinners.map((w) => 1 - w) : null;
      showDuelResult(winners);
    }

    if (d.gameOver && !gameOver && d.finalWinners) {
      finishGame(d.finalWinners.map((w) => 1 - w));
    }
  }
}

function sendUpdates() {
  if (!connected || !dataConn || !dataConn.open) return;

  if (myVictory && !victorySent) {
    dataConn.send({ type: "victory", audio: myVictory.buffer, peaks: myVictory.peaks });
    victorySent = true;
  }

  if (millis() - lastSendAt < SEND_INTERVAL_MS) return;
  lastSendAt = millis();

  dataConn.send({
    type: "status",
    name: players[0],
    handUp: handsUp[0],
    startSign: startSigns[0],
    sleep: stats[0].sleep,
    yawn: stats[0].yawn,
    distracted: stats[0].distracted,
    bonus: stats[0].bonus,
    speaking: mySpeaking,
    iris: myIris,
    eyesClosed: myEyesClosed
  });

  if (mySlot === 0) {
    const clock = getClock();
    dataConn.send({
      type: "clock",
      remaining: clock.remaining,
      onBreak: onBreak,
      breakElapsed: clock.breakNow,
      started: timerStarted,
      duelActive: duelActive,
      duelBy: duelBy,
      duelLeft: clock.duelLeft,
      duelWinners: duelWinners,
      gameOver: gameOver,
      finalWinners: finalWinners
    });
  }
}

function getMicLevel() {
  if (!analyser) return 0;
  analyser.getFloatTimeDomainData(micBuffer);
  let sum = 0;
  for (const v of micBuffer) sum += v * v;
  return Math.sqrt(sum / micBuffer.length);
}

function setDelay(seconds) {
  currentDelay = seconds;
  if (delayNode) delayNode.delayTime.setValueAtTime(seconds, audioCtx.currentTime);
}

function setSending(on) {
  if (sendGain) sendGain.gain.setValueAtTime(on ? 1 : 0, audioCtx.currentTime);
}

function updateChat() {
  if (!analyser) return;

  const now = millis();
  if (getMicLevel() > SPEECH_THRESHOLD) myLastLoudAt = now;
  mySpeaking = now - myLastLoudAt < 600;

  if (mySpeaking && !wasMySpeaking && chatState === "delayed") {
    setDelay(random(DELAY_CHOICES));
  }
  wasMySpeaking = mySpeaking;

  const speaking = mySpeaking || (connected && friendSpeaking);
  if (speaking) lastLoudAt = now;
  if (speaking && !wasAnySpeaking) speechStart = now;
  wasAnySpeaking = speaking;

  if (chatState === "locked") {
    if (now >= lockUntil) {
      chatState = "idle";
      setSending(true);
    }
    return;
  }

  if (onBreak || !timerStarted) {
    if (chatState !== "idle") {
      chatState = "idle";
      setDelay(0);
    }
    return;
  }

  if (chatState === "idle") {
    if (speaking && now - speechStart >= TALK_START_SECONDS * 1000) {
      chatState = "talking";
      convoStart = speechStart;
    }
    return;
  }

  if (now - lastLoudAt > CONVO_GAP_SECONDS * 1000) {
    chatState = "idle";
    setDelay(0);
    return;
  }

  const elapsed = now - convoStart;

  if (elapsed >= CHAT_LIMIT_SECONDS * 1000) {
    chatState = "locked";
    lockUntil = now + CHAT_LOCK_MINUTES * 60 * 1000;
    setSending(false);
    setDelay(0);
  } else if (chatState === "talking" && elapsed >= FREE_TALK_SECONDS * 1000) {
    chatState = "delayed";
    setDelay(random(DELAY_CHOICES));
  }
}

function drawChatStatus() {
  const y = TITLE_Y + TITLE_DOT_GAP * 8 + 18 + 52;
  let message = "";
  let col = SUB_TEXT;

  if (chatState === "talking") {
    message = "Chat " + formatShort(millis() - convoStart);
  } else if (chatState === "delayed") {
    message = "Chat " + formatShort(millis() - convoStart) + "  ·  Voice delayed " + currentDelay + "s";
    col = PINK;
  } else if (chatState === "locked") {
    message = "Chat locked  ·  " + formatShort(lockUntil - millis());
    col = PINK;
  }

  noStroke();
  textAlign(CENTER, TOP);
  textSize(12);
  fill(col);
  if (message) text(message, width / 2, y);

  if (gameOver) {
    fill(PINK);
    text(finalWinners.length === 1 ? players[finalWinners[0]] + " wins!" : "It's a draw!", width / 2, y);
  } else if (!timerStarted) {
    fill(PINK);
    text("Flip the Bird!!!!!!", width / 2, y);
  } else if (!message && duelActive) {
    fill(PINK);
    text(players[duelBy] + " flipped the bird! Who focuses better?", width / 2, y);
  } else if (!message && millis() < resultUntil) {
    fill(PINK);
    text(duelResult, width / 2, y);
  }

  fill(SUB_TEXT);
  textAlign(LEFT, BOTTOM);
  text(netStatus, 16, height - 12);

  if (monitorOn) {
    textAlign(RIGHT, BOTTOM);
    text("Monitor on (M)", width - 16, height - 12);
  }
}

function keyPressed() {
  if (phase === "count" && (key === "2" || key === "4")) playerCount = int(key);
  if (phase === "hours") {
    if (key === "+" || key === "=" || keyCode === UP_ARROW) changeHours(1);
    if (key === "-" || keyCode === DOWN_ARROW) changeHours(-1);
  }
  if (phase === "record" && key === RECORD_KEY) startRecording();
  if ((phase === "count" || phase === "names" || phase === "hours" || phase === "record") && keyCode === ENTER) goNext();

  if (phase === "study" && key === THEME_KEY) darkMode = !darkMode;
  if (phase === "study" && key === TEST_END_KEY && !(mySlot === 1 && connected)) {
    if (duelActive) endDuel();
    else checkGameEnd(true);
  }

  if (phase === "study" && key === MONITOR_KEY && monitorGain) {
    monitorOn = !monitorOn;
    monitorGain.gain.setValueAtTime(monitorOn ? 1 : 0, audioCtx.currentTime);
  }
}

function updateTheme() {
  const target = darkMode ? 1 : 0;
  themeT += (target - themeT) * THEME_SPEED;
  if (abs(target - themeT) < 0.002) themeT = target;

  const mix = (a, b) => "rgb(" + a.map((v, i) => round(v + (b[i] - v) * themeT)).join(",") + ")";
  bgCol = mix(LIGHT_THEME.bg, DARK_THEME.bg);
  tileCol = mix(LIGHT_THEME.tile, DARK_THEME.tile);
  textCol = mix(LIGHT_THEME.text, DARK_THEME.text);
  document.body.classList.toggle("dark", darkMode);
}

function startCommandListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  commandRecognizer = new SR();
  commandRecognizer.lang = "ko-KR";
  commandRecognizer.continuous = true;
  commandRecognizer.interimResults = false;

  commandRecognizer.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const said = e.results[i][0].transcript.replace(/\s/g, "").toLowerCase();
      if (/꺼져|꺼저/.test(said)) darkMode = true;
      else if (/켜져|켜저|커져/.test(said)) darkMode = false;
    }
  };

  commandRecognizer.onend = () => {
    if (phase === "study" && commandRecognizer) {
      try {
        commandRecognizer.start();
      } catch (err) {}
    }
  };

  try {
    commandRecognizer.start();
  } catch (err) {}
}

function runLogic() {
  updateTheme();

  if (gameOver) {
    updateShapes();
    sendUpdates();
    return;
  }

  checkGameEnd();
  detectFace();
  updateStart();
  updateDuel();
  updateBreak();
  updateShapes();
  updateChat();
  sendUpdates();
}

function draw() {
  if (phase === "intro") {
    drawIntro();
    return;
  }

  if (phase === "count" || phase === "names" || phase === "hours" || phase === "record") {
    setupDetect();
    drawSetupPage();
    return;
  }

  background(bgCol);
  drawDotText(TITLE_TEXT, width / 2, TITLE_Y, TITLE_DOT_GAP, TITLE_DOT_SIZE, TITLE_COLOR);

  if (!pipWin) runLogic();
  if (gameOver && !victoryPlayed && millis() - endStart >= END_FADE_MS) playVictory();
  drawTimer();
  drawChatStatus();
  drawTiles();

  const fade = (millis() - studyFadeStart) / STUDY_FADE_MS;
  if (fade < 1) {
    noStroke();
    fill(217, 45, 138, 255 * (1 - fade));
    rect(0, 0, width, height);
  }
}

function easeInOut(p) {
  return p < 0.5 ? 2 * p * p : 1 - pow(-2 * p + 2, 2) / 2;
}

function drawIntro() {
  const p = constrain((millis() - introStart - INTRO_HOLD_MS) / INTRO_MOVE_MS, 0, 1);
  const e = easeInOut(p);

  background(lerpColor(color(BG_COLOR), color(PINK), e));

  const scale = lerp(INTRO_SCALE, 1, e);
  const gap = TITLE_DOT_GAP * scale;
  const startY = height / 2 - (gap * 8) / 2;
  const y = lerp(startY, TITLE_Y, e);

  drawDotText(TITLE_TEXT, width / 2, y, gap, TITLE_DOT_SIZE * scale, lerpColor(color(PINK), color(255), e));

  if (p >= 1) enterPage("count");
}

function enterPage(next) {
  phase = next;
  swipeHistory = [];
  lastSwipeAt = millis();

  if (next === "names") {
    nameInput = createInput(myName).addClass("name-input");
    nameInput.attribute("placeholder", "Type or say your name");
    nameInput.attribute("maxlength", "12");
    nameInput.input(() => (myName = nameInput.value()));
    startListening();
  }

  if (next === "record") {
    for (const el of [minusBtn, plusBtn]) if (el) el.remove();
    minusBtn = plusBtn = null;
  }

  if (next === "hours") {
    stopListening();
    if (nameInput) nameInput.remove();
    nameInput = null;

    minusBtn = createButton("−").addClass("hour-btn hour-minus");
    minusBtn.mousePressed(() => changeHours(-1));
    plusBtn = createButton("+").addClass("hour-btn hour-plus");
    plusBtn.mousePressed(() => changeHours(1));
  }
}

function goNext() {
  if (phase === "count") {
    if (!playerCount) return;
    enterPage("names");
  } else if (phase === "names") {
    myName = nameInput ? nameInput.value().trim() : myName.trim();
    if (!myName) return;
    enterPage("hours");
  } else if (phase === "hours") {
    enterPage("record");
  } else if (phase === "record") {
    if (recState === "recording") return;
    startStudy();
  }
}

function changeHours(dir) {
  hoursValue = constrain(round((hoursValue + dir * HOURS_STEP) * 2) / 2, HOURS_MIN, HOURS_MAX);
}

function formatHours(v) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

function countFingers(hand) {
  const d = (a, b) => dist(hand[a].x * 4 / 3, hand[a].y, hand[b].x * 4 / 3, hand[b].y);
  let n = 0;
  for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) {
    if (d(0, tip) > d(0, pip) * 1.15) n++;
  }
  return n;
}

function isFist(hand) {
  const d = (a, b) => dist(hand[a].x * 4 / 3, hand[a].y, hand[b].x * 4 / 3, hand[b].y);
  for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) {
    if (d(0, tip) >= d(0, pip)) return false;
  }
  return true;
}

function setupDetect() {
  if (!handLandmarker || !camVideo || camVideo.readyState < 2) return;
  if (camVideo.currentTime === setupLastVideoTime) return;
  setupLastVideoTime = camVideo.currentTime;

  const hands = handLandmarker.detectForVideo(camVideo, performance.now()).landmarks;
  const now = millis();
  const fist = hands.find((hand) => isFist(hand));

  if (phase === "record") {
    const palm = hands.some((hand) => countFingers(hand) === 4);
    if (palm && !palmLatch) {
      if (palmSince === null) palmSince = now;
      if (now - palmSince >= PALM_HOLD_SECONDS * 1000) {
        palmLatch = true;
        startRecording();
      }
    } else if (!palm) {
      palmSince = null;
      palmLatch = false;
    }
  }

  if (phase === "count" && !fist) {
    let n = 0;
    for (const hand of hands) n += countFingers(hand);

    if (hands.length > 0 && (n === 2 || n === 4)) {
      const holdMs = (playerCount ? COUNT_CHANGE_SECONDS : COUNT_HOLD_SECONDS) * 1000;
      if (n !== countCandidate) {
        countCandidate = n;
        countSince = now;
      } else if (now - countSince >= holdMs) {
        playerCount = n;
      }
    } else {
      countCandidate = 0;
    }
  } else {
    countCandidate = 0;
  }

  if (!fist) {
    swipeHistory = [];
    return;
  }

  const x = 1 - fist[9].x;
  swipeHistory.push({ x: x, t: now });
  swipeHistory = swipeHistory.filter((p) => now - p.t <= SWIPE_WINDOW_MS);

  if (now - lastSwipeAt > SWIPE_COOLDOWN_MS && swipeHistory.length > 2 && swipeHistory[0].x - x > SWIPE_DISTANCE) {
    lastSwipeAt = now;
    swipeHistory = [];
    goNext();
  }
}

function startRecording() {
  if (!micStream || recState === "recording" || typeof MediaRecorder === "undefined") return;
  if (previewAudio) previewAudio.pause();

  recChunks = [];
  mediaRecorder = new MediaRecorder(micStream);
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) recChunks.push(e.data);
  };
  mediaRecorder.onstop = async () => {
    const blob = new Blob(recChunks, { type: mediaRecorder.mimeType });
    const buffer = await blob.arrayBuffer();
    const peaks = await computePeaks(buffer.slice(0));
    myVictory = { blob: blob, url: URL.createObjectURL(blob), buffer: buffer, peaks: peaks };
    victorySent = false;
    recState = "done";
    previewAudio = new Audio(myVictory.url);
    previewAudio.play().catch(() => {});
  };

  mediaRecorder.start();
  recState = "recording";
  recStart = millis();
  setTimeout(() => {
    if (mediaRecorder && mediaRecorder.state === "recording") mediaRecorder.stop();
  }, VICTORY_SECONDS * 1000);
}

async function computePeaks(buffer) {
  try {
    const audio = await audioCtx.decodeAudioData(buffer);
    const data = audio.getChannelData(0);
    const bars = 80;
    const block = Math.floor(data.length / bars) || 1;
    const peaks = [];
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      for (let j = 0; j < block; j++) peak = Math.max(peak, Math.abs(data[i * block + j] || 0));
      peaks.push(peak);
    }
    const top = Math.max(...peaks) || 1;
    return peaks.map((p) => p / top);
  } catch (err) {
    return [];
  }
}

function drawWave(peaks, x, y, w, h, col, dimCol, progress) {
  if (!peaks || peaks.length === 0) return;
  const barW = w / peaks.length;
  noStroke();
  for (let i = 0; i < peaks.length; i++) {
    const bh = max(2, peaks[i] * h);
    fill(i / peaks.length <= progress ? col : dimCol);
    rect(x + i * barW + barW * 0.2, y - bh / 2, barW * 0.6, bh);
  }
}

function drawLiveWave(x, y, w, h) {
  if (!analyser) return;
  analyser.getFloatTimeDomainData(micBuffer);
  noFill();
  stroke(255);
  strokeWeight(2);
  beginShape();
  for (let i = 0; i < micBuffer.length; i += 8) {
    vertex(x + (i / micBuffer.length) * w, y + micBuffer[i] * h * 2);
  }
  endShape();
  noStroke();
}

function drawSetupPage() {
  background(PINK);
  drawDotText(TITLE_TEXT, width / 2, TITLE_Y, TITLE_DOT_GAP, TITLE_DOT_SIZE, color(255));

  const cy = height / 2;
  let heading = "";
  let hint = "";

  noStroke();
  textAlign(CENTER, CENTER);

  if (phase === "count") {
    heading = "Number of people";
    textStyle(BOLD);
    textSize(120);
    fill(255, playerCount ? 255 : 90);
    text(playerCount ? String(playerCount) : "?", width / 2, cy + 10);
    textStyle(NORMAL);
    hint = playerCount ? "Make a fist and swipe left" : "Show 2 or 4 fingers";
    if (countCandidate && countCandidate !== playerCount) hint = "Hold it...";
  } else if (phase === "names") {
    heading = "Name of the players";
    hint = recognizer ? "Type or say your name  ·  Fist swipe left to continue" : "Click the screen to use your voice  ·  Fist swipe left to continue";
    if (speechError) hint = "Voice error: " + speechError + "  ·  You can still type";
  } else if (phase === "hours") {
    heading = "For how long?";
    textStyle(BOLD);
    textSize(120);
    fill(255);
    text(formatHours(hoursValue), width / 2, cy + 10);
    textStyle(NORMAL);
    textSize(18);
    text("hours", width / 2, cy + 90);
    hint = "Fist swipe left to continue";
  } else if (phase === "record") {
    heading = "Record your victory line";
    const w = min(width * 0.5, 480);

    if (recState === "recording") {
      drawLiveWave(width / 2 - w / 2, cy + 10, w, 80);
      fill(255);
      textSize(18);
      text("REC  " + max(0, ceil(VICTORY_SECONDS - (millis() - recStart) / 1000)), width / 2, cy + 90);
      hint = "Say what you want everyone to hear when you win";
    } else if (recState === "done" && myVictory) {
      const progress = previewAudio && previewAudio.duration ? previewAudio.currentTime / previewAudio.duration : 0;
      drawWave(myVictory.peaks, width / 2 - w / 2, cy + 10, w, 90, color(255), color(255, 110), progress);
      hint = "Show your palm to record again  ·  Fist swipe left to start";
    } else {
      fill(255, 120);
      textSize(18);
      text("Show your palm for 1 second to record", width / 2, cy + 10);
      hint = "You can skip  ·  Fist swipe left to start";
    }
  }

  fill(255);
  textSize(26);
  text(heading, width / 2, cy - 120);

  fill(255, 190);
  textSize(14);
  text(hint, width / 2, height - 90);

  const steps = ["count", "names", "hours", "record"];
  for (let i = 0; i < steps.length; i++) {
    fill(255, steps[i] === phase ? 255 : 90);
    circle(width / 2 + (i - 1.5) * 18, height - 60, 8);
  }

  if (camVideo && camVideo.readyState >= 2) {
    const size = 140;
    const x = width - size - 30;
    const y = height - size - 30;
    drawVideoCircle(camVideo, x, y, size, true);
    noFill();
    stroke(255);
    strokeWeight(2);
    circle(x + size / 2, y + size / 2, size);
    noStroke();
  }
}

function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  recognizer = new SR();
  recognizer.lang = "en-US";
  recognizer.continuous = true;
  recognizer.interimResults = true;

  recognizer.onerror = (e) => {
    if (e.error === "no-speech" || e.error === "aborted") return;
    speechError = e.error;
    console.log("Speech error:", e.error);
    if (e.error === "not-allowed" || e.error === "service-not-allowed") stopListening();
  };

  recognizer.onstart = () => (speechError = "");

  recognizer.onresult = (e) => {
    const said = cleanName(e.results[e.results.length - 1][0].transcript);
    if (said && nameInput) {
      nameInput.value(said);
      myName = said;
    }
  };

  recognizer.onend = () => {
    if (phase === "names" && recognizer) {
      try {
        recognizer.start();
      } catch (err) {}
    }
  };

  try {
    recognizer.start();
  } catch (err) {}
}

function stopListening() {
  if (!recognizer) return;
  const r = recognizer;
  recognizer = null;
  r.onend = null;
  try {
    r.stop();
  } catch (err) {}
}

function cleanName(said) {
  const words = said
    .trim()
    .replace(/^(my name is|i am|i'm|it's|it is|name)\s+/i, "")
    .replace(/[^a-zA-Z\s'-]/g, "")
    .trim()
    .split(/\s+/)
    .filter((w) => w)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
  return words.join(" ").slice(0, 12);
}

function startStudy() {
  stopListening();
  for (const el of [nameInput, minusBtn, plusBtn]) if (el) el.remove();
  nameInput = minusBtn = plusBtn = null;

  const count = playerCount || 2;
  players = [myName || "Me"];
  for (let i = 1; i < count; i++) {
    players.push(i === 1 ? remoteName || "Friend" : "Friend " + i);
  }

  stats = players.map(() => ({ sleep: 0, yawn: 0, distracted: 0, bonus: 0 }));
  handsUp = players.map(() => false);
  startSigns = players.map(() => false);
  durationMs = hoursValue * 60 * 60 * 1000;

  if ("documentPictureInPicture" in window) {
    miniBtn = createButton("Mini").addClass("mini-btn");
    miniBtn.mousePressed(openMini);
  }

  startTime = millis();
  studyFadeStart = millis();
  phase = "study";
  startCommandListening();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawDotText(str, centerX, topY, gap, dotSize, col) {
  const charW = 5;
  const spacing = 0.2;
  const totalCols = str.length * (charW + spacing) - spacing;
  const startX = centerX - (totalCols * gap) / 2;

  noStroke();
  fill(col);

  for (let k = 0; k < str.length; k++) {
    const glyph = DOT_FONT[str[k]] || DOT_FONT[" "];
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < charW; c++) {
        if (glyph[r][c] === "#") {
          const x = startX + (k * (charW + spacing) + c) * gap + gap / 2;
          const y = topY + r * gap + gap / 2;
          circle(x, y, dotSize);
        }
      }
    }
  }
}

function drawTimer() {
  const clock = getClock();
  const remaining = clock.remaining;
  const breakNow = clock.breakNow;
  const timerY = TITLE_Y + TITLE_DOT_GAP * 8 + 18;
  const mainText = remaining > 0 ? formatTime(remaining) : "Time's up!";

  noStroke();
  textStyle(BOLD);
  textSize(40);

  if (!onBreak && !duelActive) {
    textAlign(CENTER, TOP);
    fill(remaining > 0 ? textCol : PINK);
    text(mainText, width / 2, timerY);
    textStyle(NORMAL);
    return;
  }

  const breakText = formatTime(onBreak ? breakNow : clock.duelLeft);
  const gap = 40;
  const mainW = textWidth(mainText);
  const breakW = textWidth(breakText);
  const leftX = width / 2 - (mainW + gap + breakW) / 2;

  textAlign(LEFT, TOP);
  fill(SUB_TEXT);
  text(mainText, leftX, timerY);
  fill(PINK);
  text(breakText, leftX + mainW + gap, timerY);

  textStyle(NORMAL);
  textSize(12);
  textAlign(CENTER, BOTTOM);
  text(onBreak ? "Break Time" : "Duel", leftX + mainW + gap + breakW / 2, timerY - 2);
}

function shapePath(ctx, cx, cy, R, t) {
  ctx.beginPath();
  ctx.roundRect(cx - R, cy - R, R * 2, R * 2, R * (1 - t));
}

function fillShape(ctx, cx, cy, R, t, style) {
  ctx.save();
  shapePath(ctx, cx, cy, R, t);
  ctx.fillStyle = style;
  ctx.fill();
  ctx.restore();
}

function strokeShape(ctx, cx, cy, R, t) {
  ctx.save();
  shapePath(ctx, cx, cy, R, t);
  ctx.strokeStyle = PINK;
  ctx.lineWidth = TILE_BORDER;
  ctx.stroke();
  ctx.restore();
}

function drawIris(iris, video, x, y, size, mirror) {
  if (!iris) return;
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;

  const side = min(vw, vh);
  const sx = (vw - side) / 2;
  const sy = (vh - side) / 2;

  noStroke();
  fill(PINK);
  for (const p of iris) {
    const px = ((p.x * vw - sx) / side) * size;
    const py = ((p.y * vh - sy) / side) * size;
    circle(mirror ? x + size - px : x + px, y + py, IRIS_DOT_SIZE);
  }
}

function penaltyCount(i) {
  const s = stats[i];
  return s ? s.sleep + s.yawn + s.distracted : 0;
}

function clipOutside(ctx, shape) {
  ctx.beginPath();
  ctx.rect(-10000, -10000, 20000, 20000);
  ctx.roundRect(shape.cx - shape.R, shape.cy - shape.R, shape.R * 2, shape.R * 2, shape.R * (1 - shape.t));
  ctx.clip("evenodd");
}

function drawPenaltyRing(ctx, shape, other, count) {
  if (count <= 0) return;
  const extra = Math.min(count, MAX_PENALTY_RINGS) * PENALTY_RING_WIDTH;

  ctx.save();
  clipOutside(ctx, shape);
  if (other) clipOutside(ctx, other);
  shapePath(ctx, shape.cx, shape.cy, shape.R, shape.t);
  ctx.strokeStyle = PINK;
  ctx.lineWidth = TILE_BORDER + extra * 2;
  ctx.stroke();
  ctx.restore();
}

function shakeOffset(i) {
  if (millis() > shakeUntil[i]) return { x: 0, y: 0 };
  return { x: random(-SHAKE_AMOUNT, SHAKE_AMOUNT), y: random(-SHAKE_AMOUNT, SHAKE_AMOUNT) };
}

function drawVenn() {
  const labelH = 36;
  const areaW = width * 0.9;
  const areaH = height - TILES_TOP - 40;
  const d = min(areaW / (2 - VENN_OVERLAP), areaH - labelH, TILE_MAX_SIZE);
  const shift = d * (1 - VENN_OVERLAP);
  const leftX = (width - (d + shift)) / 2;
  const rightX = leftX + shift;
  const y = TILES_TOP + (areaH - (d + labelH)) / 2;

  const s0 = shakeOffset(0);
  const s1 = shakeOffset(1);
  const lx = leftX + s0.x;
  const ly = y + s0.y;
  const rx = rightX + s1.x;
  const ry = y + s1.y;

  const meReady = camVideo && camVideo.readyState >= 2;
  const friendReady = remoteVideo && remoteVideo.readyState >= 2;

  const ctx = drawingContext;
  const t0 = shapeT[0];
  const t1 = shapeT[1];

  fillShape(ctx, lx + d / 2, ly + d / 2, d / 2, t0, tileCol);
  fillShape(ctx, rx + d / 2, ry + d / 2, d / 2, t1, tileCol);

  const endT = gameOver ? (millis() - endStart) / END_FADE_MS : 0;
  const faceAlpha = 1 - constrain(endT, 0, 1);

  if (faceAlpha > 0) {
    if (meReady) drawVideoCircle(camVideo, lx, ly, d, true, faceAlpha, t0);
    if (friendReady) drawVideoCircle(remoteVideo, rx, ry, d, false, faceAlpha, t1);

    if (meReady && friendReady) {
      ctx.save();
      shapePath(ctx, rx + d / 2, ry + d / 2, d / 2, t1);
      ctx.clip();
      drawVideoCircle(camVideo, lx, ly, d, true, 0.5 * faceAlpha, t0);
      ctx.restore();
    }
  }

  noStroke();
  fill(SUB_TEXT);
  textAlign(CENTER, CENTER);
  textSize(16);
  if (!meReady && !gameOver) text("Starting camera...", lx + d / 2 - d * 0.12, ly + d / 2);
  if (!friendReady && !gameOver) text("Waiting to connect", rx + d / 2 + d * 0.12, ry + d / 2);

  if (!faceLandmarker) {
    textAlign(CENTER, BOTTOM);
    textSize(12);
    text("Loading face detection...", lx + d / 2, ly + d - 10);
  }

  const shapeA = { cx: lx + d / 2, cy: ly + d / 2, R: d / 2, t: t0 };
  const shapeB = { cx: rx + d / 2, cy: ry + d / 2, R: d / 2, t: t1 };
  drawPenaltyRing(ctx, shapeA, shapeB, penaltyCount(0));
  drawPenaltyRing(ctx, shapeB, shapeA, penaltyCount(1));

  strokeShape(ctx, lx + d / 2, ly + d / 2, d / 2, t0);
  strokeShape(ctx, rx + d / 2, ry + d / 2, d / 2, t1);

  if (!gameOver && meReady && !myEyesClosed) drawIris(myIris, camVideo, lx, ly, d, true);
  if (!gameOver && friendReady && !friendEyesClosed) drawIris(friendIris, remoteVideo, rx, ry, d, false);

  const signals = timerStarted ? handsUp : startSigns;
  if (!gameOver && (signals[0] || signals[1])) {
    ctx.save();
    shapePath(ctx, lx + d / 2, ly + d / 2, d / 2, t0);
    ctx.clip();
    fillShape(ctx, rx + d / 2, ry + d / 2, d / 2, t1, "rgba(217, 45, 138, 0.24)");
    ctx.restore();

    noStroke();
    fill(PINK);
    circle(leftX + d / 2 + shift / 2, y + d / 2, 24);
  }

  if (faceAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = faceAlpha;
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? leftX : rightX;

      const pad = 8;
      if (i === 0) drawStatBox(i, x + pad, y + pad, false);
      else drawStatBox(i, x + d - pad, y + pad, true);

      const label = i === 0 ? players[i] + " (You)" : players[i];
      fill(textCol);
      textAlign(CENTER, BASELINE);
      textSize(17);
      text(label, x + d / 2, y + d + 28);
    }
    ctx.restore();
  }

  if (gameOver && endT >= 1) {
    const alpha = constrain((millis() - endStart - END_FADE_MS) / RESULT_FADE_MS, 0, 1);
    if (finalWinners.length === 2) {
      drawDraw(shapeA, shapeB, leftX + d / 2 + shift / 2, y + d / 2, d, alpha);
    } else {
      const cx = (finalWinners[0] === 0 ? leftX : rightX) + d / 2;
      drawResult(cx, y + d / 2, d, alpha);
    }
  }
}

async function openMini() {
  if (pipWin) return;

  pipWin = await documentPictureInPicture.requestWindow({ width: 260, height: 330 });
  const doc = pipWin.document;
  doc.body.style.margin = "0";
  doc.body.style.background = bgCol;
  doc.body.style.overflow = "hidden";

  pipCanvas = doc.createElement("canvas");
  pipCanvas.style.width = "100%";
  pipCanvas.style.height = "100%";
  pipCanvas.style.display = "block";
  doc.body.append(pipCanvas);

  pipWin.addEventListener("pagehide", () => {
    pipWin = null;
    pipCanvas = null;
  });

  pipWin.requestAnimationFrame(miniLoop);
}

function miniLoop() {
  if (!pipWin || !pipCanvas) return;

  runLogic();
  drawMini();

  pipWin.requestAnimationFrame(miniLoop);
}

function drawMini() {
  const dpr = pipWin.devicePixelRatio || 1;
  const W = pipWin.innerWidth;
  const H = pipWin.innerHeight;

  if (pipCanvas.width !== W * dpr || pipCanvas.height !== H * dpr) {
    pipCanvas.width = W * dpr;
    pipCanvas.height = H * dpr;
  }

  pipWin.document.body.style.background = bgCol;

  const ctx = pipCanvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = bgCol;
  ctx.fillRect(0, 0, W, H);

  const d = Math.max(60, Math.min(W - 40, H - 120));
  const shake = shakeOffset(1);
  const cx = W / 2 + shake.x;
  const cy = 20 + d / 2 + shake.y;
  const r = d / 2;

  const friendReady = remoteVideo && remoteVideo.readyState >= 2;

  ctx.save();
  shapePath(ctx, cx, cy, r, shapeT[1]);
  ctx.clip();
  if (friendReady) {
    const vw = remoteVideo.videoWidth;
    const vh = remoteVideo.videoHeight;
    const side = Math.min(vw, vh);
    ctx.drawImage(remoteVideo, (vw - side) / 2, (vh - side) / 2, side, side, cx - r, cy - r, d, d);
  }

  const signals = timerStarted ? handsUp : startSigns;
  if (signals[0] || signals[1]) {
    ctx.fillStyle = "rgba(217, 45, 138, 0.24)";
    ctx.fillRect(cx - r, cy - r, d, d);
  }
  ctx.restore();

  drawPenaltyRing(ctx, { cx: cx, cy: cy, R: r, t: shapeT[1] }, null, penaltyCount(1));
  strokeShape(ctx, cx, cy, r, shapeT[1]);

  if (signals[0] || signals[1]) {
    ctx.fillStyle = PINK;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!friendReady) {
    ctx.fillStyle = SUB_TEXT;
    ctx.font = "13px Pretendard, Helvetica Neue, Arial, sans-serif";
    ctx.fillText("Waiting to connect", cx, cy);
  }

  const clock = getClock();
  const timeY = 20 + d + 30;
  ctx.font = "bold 26px Pretendard, Helvetica Neue, Arial, sans-serif";

  if (onBreak || duelActive) {
    ctx.fillStyle = PINK;
    ctx.fillText(formatTime(onBreak ? clock.breakNow : clock.duelLeft), W / 2, timeY);
    ctx.font = "11px Pretendard, Helvetica Neue, Arial, sans-serif";
    ctx.fillText(onBreak ? "Break Time" : "Duel", W / 2, timeY - 22);
  } else {
    ctx.fillStyle = clock.remaining > 0 ? textCol : PINK;
    ctx.fillText(clock.remaining > 0 ? formatTime(clock.remaining) : "Time's up!", W / 2, timeY);
  }

  let message = "";
  if (!timerStarted) message = "Flip the Bird!!!!!!";
  else if (chatState === "delayed") message = "Voice delayed " + currentDelay + "s";
  else if (chatState === "locked") message = "Chat locked  ·  " + formatShort(lockUntil - millis());
  else if (duelActive) message = players[duelBy] + " flipped the bird!";
  else if (millis() < resultUntil) message = duelResult;

  if (message) {
    ctx.fillStyle = PINK;
    ctx.font = "12px Pretendard, Helvetica Neue, Arial, sans-serif";
    ctx.fillText(message, W / 2, timeY + 28);
  }
}

function drawTiles() {
  if (players.length === 2) {
    drawVenn();
    return;
  }

  const n = players.length;
  const cols = n <= 4 ? n : ceil(n / 2);
  const rows = ceil(n / cols);

  const labelH = 36;
  const areaW = width * 0.9;
  const areaH = height - TILES_TOP - 40;

  const size = min(
    (areaW - TILE_GAP * (cols - 1)) / cols,
    (areaH - (TILE_GAP + labelH) * rows) / rows,
    TILE_MAX_SIZE
  );

  const totalW = cols * size + TILE_GAP * (cols - 1);
  const totalH = rows * (size + labelH) + TILE_GAP * (rows - 1);
  const startX = (width - totalW) / 2;
  const startY = TILES_TOP + (areaH - totalH) / 2;

  for (let i = 0; i < n; i++) {
    const row = floor(i / cols);
    const inThisRow = min(cols, n - row * cols);
    const rowOffset = ((cols - inThisRow) * (size + TILE_GAP)) / 2;
    const col = i % cols;

    const x = startX + rowOffset + col * (size + TILE_GAP);
    const y = startY + row * (size + labelH + TILE_GAP);

    drawTile(i, x, y, size);
  }
}

function drawTile(index, x, y, size) {
  noStroke();
  fill(tileCol);
  rect(x, y, size, size, TILE_RADIUS);

  if (index === 0) {
    if (camVideo && camVideo.readyState >= 2) {
      drawVideoSquare(camVideo, x, y, size, TILE_RADIUS, true);
    } else {
      drawCenterText("Starting camera...", x, y, size);
    }
    if (!faceLandmarker) {
      noStroke();
      fill(SUB_TEXT);
      textAlign(CENTER, BOTTOM);
      textSize(12);
      text("Loading face detection...", x + size / 2, y + size - 10);
    }
  } else if (index === 1 && remoteVideo && remoteVideo.readyState >= 2) {
    drawVideoSquare(remoteVideo, x, y, size, TILE_RADIUS, false);
  } else {
    drawCenterText("Waiting to connect", x, y, size);
  }

  noFill();
  stroke(PINK);
  strokeWeight(TILE_BORDER);
  rect(x, y, size, size, TILE_RADIUS);

  const signal = timerStarted ? handsUp[index] : startSigns[index];
  if (signal) {
    noStroke();
    fill(PINK);
    circle(x + size / 2, y - 14, 12);
  }

  drawStatBox(index, x + size - 8, y + 8, true);

  const label = index === 0 ? players[index] + " (You)" : players[index];
  fill(textCol);
  textAlign(CENTER, BASELINE);
  textSize(17);
  text(label, x + size / 2, y + size + 28);
}

function drawVideoSquare(video, x, y, size, radius, mirror) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;

  const side = min(vw, vh);
  const sx = (vw - side) / 2;
  const sy = (vh - side) / 2;

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(x, y, size, size, radius);
  drawingContext.clip();

  if (mirror) {
    drawingContext.translate(x + size, y);
    drawingContext.scale(-1, 1);
    drawingContext.drawImage(video, sx, sy, side, side, 0, 0, size, size);
  } else {
    drawingContext.drawImage(video, sx, sy, side, side, x, y, size, size);
  }

  drawingContext.restore();
}

function drawVideoCircle(video, x, y, size, mirror, alpha = 1, t = 0) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;

  const side = min(vw, vh);
  const sx = (vw - side) / 2;
  const sy = (vh - side) / 2;

  drawingContext.save();
  shapePath(drawingContext, x + size / 2, y + size / 2, size / 2, t);
  drawingContext.clip();
  drawingContext.globalAlpha = alpha;

  if (mirror) {
    drawingContext.translate(x + size, y);
    drawingContext.scale(-1, 1);
    drawingContext.drawImage(video, sx, sy, side, side, 0, 0, size, size);
  } else {
    drawingContext.drawImage(video, sx, sy, side, side, x, y, size, size);
  }

  drawingContext.restore();
}

function drawCenterText(message, x, y, size) {
  noStroke();
  fill(SUB_TEXT);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(message, x + size / 2, y + size / 2);
}

function formatShort(ms) {
  const total = max(0, ceil(ms / 1000));
  return nf(floor(total / 60), 2) + ":" + nf(total % 60, 2);
}

function formatTime(ms) {
  const total = floor(ms / 1000);
  const h = floor(total / 3600);
  const m = floor((total % 3600) / 60);
  const s = total % 60;
  return nf(h, 2) + ":" + nf(m, 2) + ":" + nf(s, 2);
}
