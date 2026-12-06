import './style.css';
import * as THREE from 'three';
import { createEnvironment } from './sceneSetup.js';
import { createPhysicsWorld, BALL_RADIUS } from './physics.js';
import { createCourseManager, HOLE_RADIUS } from './course.js';
import { LEVELS, MENU_SHOWCASE_LEVEL } from './levels.js';
import { AimController, worldToScreen } from './aiming.js';
import { ParticleSystem } from './particles.js';
import { sound } from './audio.js';

// ============================================================================
// CONSTANTS & STATE
// ============================================================================
const MAX_SHOT_SPEED = 26.0;
const MIN_SHOT_SPEED = 2.4;
const BEST_SCORE_PREFIX = 'twilight_putt_best_hole_';
const LEADERBOARD_PREFIX = 'twilight_putt_lb_hole_';
const CONTROL_MODE_KEY = 'twilight_putt_control_mode';

const GameMode = {
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  LEVEL_DETAIL: 'LEVEL_DETAIL',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  COMPLETE: 'COMPLETE',
};

let currentLevelIndex = 0;
let detailLevelIndex = 0;
let mode = GameMode.MENU;
let shotState = 'AIMING'; // 'AIMING' | 'ROLLING'
let strokes = 0;
let starsCollected = 0;
let holeElapsedSec = 0;
let shadowQuality = 'high';
let isMuted = false;
let sensitivity = 1.0;
let overviewMode = false;
let controlMode =
  localStorage.getItem(CONTROL_MODE_KEY) === 'keyboard' ? 'keyboard' : 'mouse';

// ============================================================================
// DOM ELEMENTS
// ============================================================================
const container = document.getElementById('canvas-container');
const hud = document.getElementById('hud');
const mainMenu = document.getElementById('main-menu');
const levelSelectScreen = document.getElementById('level-select-screen');
const levelDetailScreen = document.getElementById('level-detail-screen');
const pauseMenu = document.getElementById('pause-menu');
const completeMenu = document.getElementById('complete-menu');

const hudLevelTitleEl = document.getElementById('hud-level-title');
const hudStrokesEl = document.getElementById('hud-strokes');
const hudParEl = document.getElementById('hud-par');
const hudStarsEl = document.getElementById('hud-stars');
const hudTimerEl = document.getElementById('hud-timer');
const toastBanner = document.getElementById('toast-banner');
const powerPanel = document.getElementById('power-panel');
const powerFill = document.getElementById('power-fill');
const powerPct = document.getElementById('power-pct');

const btnPlay = document.getElementById('btn-play');
const btnHowToPlay = document.getElementById('btn-how-to-play');
const controlsDrawer = document.getElementById('controls-drawer');
const btnMenuSound = document.getElementById('btn-menu-sound');
const btnMenuShadows = document.getElementById('btn-menu-shadows');

const levelCarousel = document.getElementById('level-carousel');
const btnCarouselBack = document.getElementById('btn-carousel-back');
const btnScrollLeft = document.getElementById('btn-scroll-left');
const btnScrollRight = document.getElementById('btn-scroll-right');

const detailThumb = document.getElementById('detail-thumb');
const detailHoleMeta = document.getElementById('detail-hole-meta');
const detailTitle = document.getElementById('detail-title');
const detailLeaderboard = document.getElementById('detail-leaderboard');
const btnDetailBack = document.getElementById('btn-detail-back');
const btnDetailPlay = document.getElementById('btn-detail-play');

const btnMuteHud = document.getElementById('btn-mute-hud');
const muteIconHud = document.getElementById('mute-icon-hud');
const btnPause = document.getElementById('btn-pause');

const btnResume = document.getElementById('btn-resume');
const btnRestart = document.getElementById('btn-restart');
const btnLevelsFromPause = document.getElementById('btn-levels-from-pause');
const btnMainMenuFromPause = document.getElementById('btn-main-menu-from-pause');
const btnPauseSound = document.getElementById('btn-pause-sound');
const btnPauseShadows = document.getElementById('btn-pause-shadows');
const sliderSensitivity = document.getElementById('slider-sensitivity');
const btnModeMouse = document.getElementById('btn-mode-mouse');
const btnModeKeyboard = document.getElementById('btn-mode-keyboard');

const completeRatingBadge = document.getElementById('complete-rating-badge');
const completeHeadline = document.getElementById('complete-headline');
const finalStrokesEl = document.getElementById('final-strokes');
const finalParEl = document.getElementById('final-par');
const finalTimeEl = document.getElementById('final-time');
const finalBestEl = document.getElementById('final-best');
const finalStarsRow = document.getElementById('final-stars-row');
const completeLbNote = document.getElementById('complete-lb-note');
const btnNextLevel = document.getElementById('btn-next-level');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnLevelsFromComplete = document.getElementById('btn-levels-from-complete');
const btnMainMenuFromComplete = document.getElementById('btn-main-menu-from-complete');

// ============================================================================
// ENGINE INITIALIZATION
// ============================================================================
const env = createEnvironment(container);
const physics = createPhysicsWorld();
const course = createCourseManager(env.scene, physics);
const aimCtrl = new AimController(env.scene);
const particles = new ParticleSystem(env.scene);

const { ballBody, world } = physics;
const { ballMesh, floorBodies, wallBodies, bumperRecords, stars } = course;

// ============================================================================
// THUMBNAIL GENERATION & LEADERBOARD HELPERS
// ============================================================================
const levelThumbnails = [];

function formatTime(totalSec) {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  const secs = Math.floor(rem);
  const tenths = Math.floor((rem - secs) * 10);
  return `${mins}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function getLeaderboard(levelId) {
  try {
    const raw = localStorage.getItem(`${LEADERBOARD_PREFIX}${levelId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordThreeStarRun(levelId, timeSec, runStrokes) {
  const timeMs = Math.round(timeSec * 1000);
  const list = getLeaderboard(levelId);
  list.push({ timeMs, strokes: runStrokes });
  list.sort((a, b) => a.timeMs - b.timeMs || a.strokes - b.strokes);
  const trimmed = list.slice(0, 5);
  localStorage.setItem(`${LEADERBOARD_PREFIX}${levelId}`, JSON.stringify(trimmed));
  const rank = trimmed.findIndex((r) => r.timeMs === timeMs && r.strokes === runStrokes);
  return rank >= 0 ? rank + 1 : null;
}

function captureLevelThumbnails() {
  const thumbW = 480;
  const thumbH = 300;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = thumbW;
  offCanvas.height = thumbH;
  const ctx = offCanvas.getContext('2d');

  // Render thumbnails with the in-game twilight backdrop
  env.setBackdropTheme('twilight');
  const prevAspect = env.camera.aspect;
  env.camera.aspect = thumbW / thumbH;
  env.camera.updateProjectionMatrix();

  for (let idx = 0; idx < LEVELS.length; idx++) {
    const lvl = LEVELS[idx];
    course.loadLevel(lvl);
    env.configureForLevel(lvl);
    course.updateCourse(0.35, 0.016, false);
    resetBallTo(course.teePos);

    env.camera.position.set(...lvl.overview.pos);
    env.camera.lookAt(...lvl.overview.look);
    aimCtrl.setAimGuideVisible(false);
    env.renderer.render(env.scene, env.camera);

    const src = env.renderer.domElement;
    ctx.clearRect(0, 0, thumbW, thumbH);
    ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, thumbW, thumbH);
    levelThumbnails[idx] = offCanvas.toDataURL('image/jpeg', 0.88);
  }

  env.camera.aspect = prevAspect;
  env.camera.updateProjectionMatrix();
}

function enterMenuShowcase() {
  env.setBackdropTheme('space');
  course.loadLevel(MENU_SHOWCASE_LEVEL);
  env.configureForLevel(MENU_SHOWCASE_LEVEL);
  resetBallTo(course.teePos);
}

function buildCarouselCards() {
  levelCarousel.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const card = document.createElement('button');
    card.className = 'level-card';
    card.type = 'button';
    card.setAttribute('role', 'listitem');

    const img = document.createElement('img');
    img.className = 'level-card-thumb';
    img.src = levelThumbnails[idx] || '';
    img.alt = `Hole ${lvl.id}: ${lvl.name}`;

    const body = document.createElement('div');
    body.className = 'level-card-body';

    const num = document.createElement('span');
    num.className = 'level-card-num';
    num.textContent = `Hole ${lvl.id} · Par ${lvl.par}`;

    const name = document.createElement('span');
    name.className = 'level-card-name';
    name.textContent = lvl.name;

    body.append(num, name);
    card.append(img, body);
    card.addEventListener('click', () => {
      sound.playClick();
      blurActiveElement();
      openLevelDetail(idx);
    });
    levelCarousel.appendChild(card);
  });
}

function renderDetailLeaderboard(levelId) {
  const entries = getLeaderboard(levelId);
  detailLeaderboard.innerHTML = '';

  if (entries.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'lb-empty';
    empty.textContent =
      'No 3★ runs recorded yet. Collect all 3 stars on this hole to rank your fastest runs!';
    detailLeaderboard.appendChild(empty);
    return;
  }

  entries.forEach((entry, idx) => {
    const row = document.createElement('div');
    row.className = 'lb-row';

    const rank = document.createElement('span');
    rank.className = 'lb-rank';
    rank.textContent = `#${idx + 1}`;

    const time = document.createElement('span');
    time.className = 'lb-time tabular';
    time.textContent = formatTime(entry.timeMs / 1000);

    const strokesLabel = document.createElement('span');
    strokesLabel.className = 'lb-strokes';
    strokesLabel.textContent = `${entry.strokes} stroke${entry.strokes === 1 ? '' : 's'}`;

    row.append(rank, time, strokesLabel);
    detailLeaderboard.appendChild(row);
  });
}

// ============================================================================
// COLLISION HANDLERS
// ============================================================================
let wallSoundCooldown = 0;
let bumperSoundCooldown = 0;

ballBody.addEventListener('collide', (e) => {
  if (mode !== GameMode.PLAYING) return;
  const other = e.body;
  const relVel = Math.abs(e.contact.getImpactVelocityAlongNormal());

  const bumper = bumperRecords.find((b) => b.body === other);
  if (bumper) {
    bumper.flashTimer = 0.25;
    let dx = ballBody.position.x - bumper.pos.x;
    let dz = ballBody.position.z - bumper.pos.z;
    let len = Math.hypot(dx, dz);
    if (len < 0.08) {
      dx = 0.85;
      dz = -0.52;
      len = 1;
    }
    const kickSpeed = Math.max(9.2, Math.min(14.5, relVel * 1.15 + 5.5));
    ballBody.velocity.x = (dx / len) * kickSpeed;
    ballBody.velocity.z = (dz / len) * kickSpeed;
    if (ballBody.position.y > bumper.pos.y + 0.2) {
      ballBody.velocity.y = Math.max(ballBody.velocity.y, 3.0);
    }

    if (bumperSoundCooldown <= 0) {
      sound.playBumperBoing();
      bumperSoundCooldown = 0.08;
    }
    particles.burst(
      new THREE.Vector3(ballBody.position.x, ballBody.position.y, ballBody.position.z),
      bumper.color,
      14,
      4.5
    );
    return;
  }

  if (wallBodies.has(other) && relVel > 1.2 && wallSoundCooldown <= 0) {
    sound.playWallHit(relVel);
    wallSoundCooldown = 0.06;
    if (relVel > 5.0) {
      particles.burst(
        new THREE.Vector3(ballBody.position.x, ballBody.position.y, ballBody.position.z),
        0xffe08a,
        6,
        2.5,
        8,
        0.35,
        0.65
      );
    }
  }
});

// ============================================================================
// LEVEL & GAMEPLAY HELPERS
// ============================================================================
const lastSafePos = new THREE.Vector3();
let settleTimer = 0;
let cupTimer = 0;
let toastTimer = null;

function activeLevel() {
  return LEVELS[currentLevelIndex];
}

function showToast(text, duration = 1800) {
  toastBanner.textContent = text;
  toastBanner.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBanner.classList.add('hidden');
  }, duration);
}

function updateHudStats() {
  const lvl = activeLevel();
  hudLevelTitleEl.textContent = `Hole ${lvl.id} of ${LEVELS.length} · ${lvl.name}`;
  hudStrokesEl.textContent = String(strokes);
  hudParEl.textContent = String(lvl.par);
  hudStarsEl.textContent = `${starsCollected} / ${stars.length}`;
  hudTimerEl.textContent = formatTime(holeElapsedSec);
}

function resetBallTo(pos) {
  ballBody.position.set(pos.x, pos.y, pos.z);
  ballBody.velocity.set(0, 0, 0);
  ballBody.angularVelocity.set(0, 0, 0);
  ballBody.quaternion.set(0, 0, 0, 1);
  ballMesh.position.copy(ballBody.position);
  ballMesh.quaternion.copy(ballBody.quaternion);
}

function loadSelectedLevel(index) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const lvl = activeLevel();
  course.loadLevel(lvl);
  env.configureForLevel(lvl);
  resetCurrentHoleState();
}

function resetCurrentHoleState() {
  strokes = 0;
  starsCollected = 0;
  holeElapsedSec = 0;
  shotState = 'AIMING';
  settleTimer = 0;
  cupTimer = 0;
  overviewMode = false;

  lastSafePos.copy(course.teePos);
  resetBallTo(course.teePos);
  course.resetEntities();
  particles.clear();
  updateHudStats();
  cancelActiveAim();

  camYaw = 0;
  camPitch = 0.44;
  camDistance = 6.4;
  camLookCurrent.copy(course.teePos);
}

function isBallGrounded() {
  for (let i = 0; i < world.contacts.length; i++) {
    const c = world.contacts[i];
    if (
      (c.bi === ballBody && floorBodies.has(c.bj)) ||
      (c.bj === ballBody && floorBodies.has(c.bi))
    ) {
      return true;
    }
  }
  return false;
}

function fireShot(dirVec, power) {
  if (mode !== GameMode.PLAYING || shotState !== 'AIMING' || power < 0.03) return;

  lastSafePos.set(ballBody.position.x, ballBody.position.y, ballBody.position.z);

  const speed = MIN_SHOT_SPEED + power * (MAX_SHOT_SPEED - MIN_SHOT_SPEED);
  ballBody.velocity.set(dirVec.x * speed, 0, dirVec.z * speed);
  ballBody.angularVelocity.set(
    dirVec.z * (speed / BALL_RADIUS),
    0,
    -dirVec.x * (speed / BALL_RADIUS)
  );

  strokes += 1;
  shotState = 'ROLLING';
  settleTimer = 0;
  cupTimer = 0;
  updateHudStats();

  sound.playPutt(power);
  if (power > 0.35) {
    particles.burst(
      new THREE.Vector3(
        ballBody.position.x,
        ballBody.position.y - BALL_RADIUS + 0.04,
        ballBody.position.z
      ),
      0xbfffe0,
      Math.round(5 + power * 10),
      2.2 + power * 1.8,
      6,
      0.42,
      0.7
    );
  }
  cancelActiveAim();
}

function getScoreLabel(totalStrokes, par) {
  if (totalStrokes === 1) return { badge: 'LEGENDARY!', title: 'Hole-in-One!' };
  const diff = totalStrokes - par;
  if (diff <= -3) return { badge: 'UNREAL!', title: 'Albatross!' };
  if (diff === -2) return { badge: 'SOARING!', title: 'Eagle!' };
  if (diff === -1) return { badge: 'SHARP!', title: 'Birdie!' };
  if (diff === 0) return { badge: 'CLEAN RUN!', title: 'Right on Par!' };
  if (diff === 1) return { badge: 'CLOSE ONE', title: 'Bogey' };
  return { badge: 'HOLE CLEARED', title: 'Finished!' };
}

function completeHole() {
  const lvl = activeLevel();
  mode = GameMode.COMPLETE;
  cancelActiveAim();
  aimCtrl.setAimGuideVisible(false);
  sound.playHoleComplete();
  particles.spawnConfetti(course.holePos);

  const bestKey = `${BEST_SCORE_PREFIX}${lvl.id}`;
  const prevBest = Number(localStorage.getItem(bestKey) || 0);
  const best = prevBest === 0 ? strokes : Math.min(prevBest, strokes);
  localStorage.setItem(bestKey, String(best));

  const label = getScoreLabel(strokes, lvl.par);
  completeRatingBadge.textContent = label.badge;
  completeHeadline.textContent =
    currentLevelIndex === LEVELS.length - 1 ? `Finale Complete!` : label.title;
  finalStrokesEl.textContent = String(strokes);
  finalParEl.textContent = String(lvl.par);
  finalTimeEl.textContent = formatTime(holeElapsedSec);
  finalBestEl.textContent = String(best);

  let starStr = '';
  for (let i = 0; i < stars.length; i++) {
    starStr += i < starsCollected ? '★ ' : '☆ ';
  }
  finalStarsRow.textContent = starStr.trim();

  if (starsCollected === stars.length) {
    const rank = recordThreeStarRun(lvl.id, holeElapsedSec, strokes);
    completeLbNote.textContent = rank
      ? `3★ Speed Run! Ranked #${rank} on Hole ${lvl.id} leaderboard.`
      : `3★ Clear! Faster runs needed for Top 5.`;
  } else {
    completeLbNote.textContent = `Collect all 3 ★ to rank on the speed leaderboard.`;
  }

  const hasNext = currentLevelIndex < LEVELS.length - 1;
  btnNextLevel.classList.toggle('hidden', !hasNext);
  if (hasNext) {
    const nextLvl = LEVELS[currentLevelIndex + 1];
    btnNextLevel.textContent = `Next: Hole ${nextLvl.id} · ${nextLvl.name}`;
  }

  hud.classList.add('hidden');
  completeMenu.classList.remove('hidden');
}

// ============================================================================
// CAMERA & AIM INPUT CONTROLLER
// ============================================================================
let camYaw = 0;
let camPitch = 0.44;
let camDistance = 6.4;
const camLookCurrent = new THREE.Vector3();
const camPosTarget = new THREE.Vector3();

const keysHeld = new Set();
let pointerMode = null;
let activePointerId = null;
let dragStartX = 0;
let dragStartY = 0;
let lastPointerX = 0;
let lastPointerY = 0;
let isCursorOverBall = false;

let dragPower = 0;
const dragAimDir = new THREE.Vector3(0, 0, -1);

let spaceCharging = false;
let spaceChargeVal = 0;
let spaceChargeDir = 1;

function cancelActiveAim() {
  pointerMode = null;
  activePointerId = null;
  dragPower = 0;
  spaceCharging = false;
  spaceChargeVal = 0;
  spaceChargeDir = 1;
  powerPanel.classList.add('hidden');
  powerFill.style.width = '0%';
  powerPct.textContent = '0%';
  env.renderer.domElement.style.cursor = 'default';
}

function updatePowerUI(power) {
  if (power <= 0.01) {
    powerPanel.classList.add('hidden');
    return;
  }
  powerPanel.classList.remove('hidden');
  const pct = Math.round(power * 100);
  powerFill.style.width = `${pct}%`;
  powerPct.textContent = `${pct}%`;
}

function getCameraHorizontalAxes() {
  const fx = -Math.sin(camYaw);
  const fz = -Math.cos(camYaw);
  const rx = Math.cos(camYaw);
  const rz = -Math.sin(camYaw);
  return { fx, fz, rx, rz };
}

function isNearBallScreen(clientX, clientY) {
  const rect = env.renderer.domElement.getBoundingClientRect();
  const ballPos = new THREE.Vector3(
    ballBody.position.x,
    ballBody.position.y,
    ballBody.position.z
  );
  const projected = worldToScreen(ballPos, env.camera, rect.width, rect.height);
  if (!projected.inFront) return false;
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  return Math.hypot(px - projected.x, py - projected.y) <= 115;
}

const canvas = env.renderer.domElement;
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  if (mode !== GameMode.PLAYING || controlMode !== 'mouse') return;
  if (activePointerId !== null) return;

  activePointerId = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (
    e.button === 0 &&
    shotState === 'AIMING' &&
    !overviewMode &&
    isNearBallScreen(e.clientX, e.clientY)
  ) {
    pointerMode = 'SLINGSHOT';
    dragPower = 0;
    canvas.style.cursor = 'grabbing';
  } else {
    pointerMode = 'ORBIT';
    canvas.style.cursor = 'grabbing';
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (mode !== GameMode.PLAYING || controlMode !== 'mouse') return;

  if (pointerMode === null) {
    const hover =
      shotState === 'AIMING' && !overviewMode && isNearBallScreen(e.clientX, e.clientY);
    isCursorOverBall = hover;
    canvas.style.cursor = hover ? 'grab' : 'default';
    return;
  }

  if (e.pointerId !== activePointerId) return;

  if (pointerMode === 'ORBIT') {
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    const rotScale = 0.0055 * sensitivity;
    camYaw -= dx * rotScale;
    camPitch = Math.max(0.2, Math.min(1.28, camPitch + dy * rotScale));
  } else if (pointerMode === 'SLINGSHOT') {
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    const pullPx = Math.hypot(dx, dy);
    const deadzone = 12;
    const maxPull = 145;

    if (pullPx < deadzone) {
      dragPower = 0;
      updatePowerUI(0);
    } else {
      dragPower = Math.min(1, (pullPx - deadzone) / (maxPull - deadzone));
      const { fx, fz, rx, rz } = getCameraHorizontalAxes();
      const ax = -dx * rx + dy * fx;
      const az = -dx * rz + dy * fz;
      const len = Math.hypot(ax, az) || 1;
      dragAimDir.set(ax / len, 0, az / len);
      updatePowerUI(dragPower);
    }
  }
});

function handlePointerEnd(e) {
  if (e.pointerId !== activePointerId) return;
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }

  if (pointerMode === 'SLINGSHOT' && dragPower >= 0.03) {
    fireShot(dragAimDir, dragPower);
  } else {
    pointerMode = null;
    activePointerId = null;
    dragPower = 0;
    powerPanel.classList.add('hidden');
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);

canvas.addEventListener(
  'wheel',
  (e) => {
    if (mode !== GameMode.PLAYING || overviewMode || controlMode !== 'mouse') return;
    e.preventDefault();
    camDistance = Math.max(3.2, Math.min(16.0, camDistance + e.deltaY * 0.006));
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  keysHeld.add(e.code);

  // Single-press guard: holding down toggle keys never triggers rapid flashing
  if (e.repeat) return;

  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === GameMode.PLAYING) {
      pauseGame();
    } else if (mode === GameMode.PAUSED) {
      resumeGame();
    } else if (mode === GameMode.LEVEL_DETAIL) {
      openLevelSelect();
    } else if (mode === GameMode.LEVEL_SELECT) {
      returnToMainMenu();
    }
    return;
  }

  if (e.code === 'KeyM') {
    toggleMute();
    return;
  }

  if (e.code === 'KeyC' && mode === GameMode.PLAYING) {
    toggleOverview();
    return;
  }

  if (
    e.code === 'Space' &&
    controlMode === 'keyboard' &&
    mode === GameMode.PLAYING &&
    shotState === 'AIMING' &&
    !overviewMode &&
    pointerMode !== 'SLINGSHOT' &&
    !spaceCharging
  ) {
    e.preventDefault();
    spaceCharging = true;
    spaceChargeVal = 0.08;
    spaceChargeDir = 1;
  }
});

window.addEventListener('keyup', (e) => {
  keysHeld.delete(e.code);

  if (e.code === 'Space' && spaceCharging) {
    e.preventDefault();
    if (
      controlMode === 'keyboard' &&
      mode === GameMode.PLAYING &&
      shotState === 'AIMING' &&
      spaceChargeVal >= 0.03
    ) {
      const { fx, fz } = getCameraHorizontalAxes();
      fireShot(new THREE.Vector3(fx, 0, fz), spaceChargeVal);
    }
    spaceCharging = false;
    spaceChargeVal = 0;
    updatePowerUI(0);
  }
});

// ============================================================================
// SCREEN NAVIGATION & UI BINDINGS
// ============================================================================
function blurActiveElement() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
}

function hideAllScreens() {
  mainMenu.classList.add('hidden');
  levelSelectScreen.classList.add('hidden');
  levelDetailScreen.classList.add('hidden');
  pauseMenu.classList.add('hidden');
  completeMenu.classList.add('hidden');
  hud.classList.add('hidden');
}

function openLevelSelect() {
  sound.playClick();
  blurActiveElement();
  cancelActiveAim();
  if (mode === GameMode.PAUSED || mode === GameMode.COMPLETE) {
    enterMenuShowcase();
  }
  mode = GameMode.LEVEL_SELECT;
  hideAllScreens();
  levelSelectScreen.classList.remove('hidden');
}

function openLevelDetail(idx) {
  detailLevelIndex = idx;
  const lvl = LEVELS[idx];
  detailThumb.src = levelThumbnails[idx] || '';
  detailHoleMeta.textContent = `HOLE ${lvl.id} OF ${LEVELS.length} · PAR ${lvl.par}`;
  detailTitle.textContent = lvl.name;
  renderDetailLeaderboard(lvl.id);

  mode = GameMode.LEVEL_DETAIL;
  hideAllScreens();
  levelDetailScreen.classList.remove('hidden');
}

function startGame(levelIdx = currentLevelIndex) {
  sound.playClick();
  blurActiveElement();
  env.setBackdropTheme('twilight');
  loadSelectedLevel(levelIdx);
  mode = GameMode.PLAYING;
  hideAllScreens();
  hud.classList.remove('hidden');
}

function pauseGame() {
  if (mode !== GameMode.PLAYING) return;
  sound.playClick();
  blurActiveElement();
  cancelActiveAim();
  mode = GameMode.PAUSED;
  pauseMenu.classList.remove('hidden');
}

function resumeGame() {
  if (mode !== GameMode.PAUSED) return;
  sound.playClick();
  blurActiveElement();
  mode = GameMode.PLAYING;
  pauseMenu.classList.add('hidden');
}

function returnToMainMenu() {
  sound.playClick();
  blurActiveElement();
  cancelActiveAim();
  enterMenuShowcase();
  mode = GameMode.MENU;
  hideAllScreens();
  mainMenu.classList.remove('hidden');
}

function toggleOverview() {
  sound.playClick();
  blurActiveElement();
  overviewMode = !overviewMode;
  if (overviewMode) cancelActiveAim();
}

function toggleMute() {
  isMuted = !isMuted;
  sound.setMuted(isMuted);
  if (!isMuted) sound.playClick();
  blurActiveElement();
  const label = `Sound: ${isMuted ? 'Off' : 'On'}`;
  btnMenuSound.textContent = label;
  btnPauseSound.textContent = label;
  muteIconHud.textContent = isMuted ? '🔇' : '🔊';
}

function toggleShadows() {
  sound.playClick();
  blurActiveElement();
  shadowQuality = shadowQuality === 'high' ? 'medium' : 'high';
  env.setShadowQuality(shadowQuality);
  const label = `Shadows: ${shadowQuality === 'high' ? 'High' : 'Medium'}`;
  btnMenuShadows.textContent = label;
  btnPauseShadows.textContent = label;
}

// Main Menu buttons
btnPlay.addEventListener('click', openLevelSelect);
btnHowToPlay.addEventListener('click', () => {
  sound.playClick();
  blurActiveElement();
  controlsDrawer.classList.toggle('hidden');
});
btnMenuSound.addEventListener('click', toggleMute);
btnMenuShadows.addEventListener('click', toggleShadows);

// Carousel buttons & wheel horizontal scroll
btnCarouselBack.addEventListener('click', returnToMainMenu);
btnScrollLeft.addEventListener('click', () => {
  sound.playClick();
  levelCarousel.scrollBy({ left: -290, behavior: 'smooth' });
});
btnScrollRight.addEventListener('click', () => {
  sound.playClick();
  levelCarousel.scrollBy({ left: 290, behavior: 'smooth' });
});
levelCarousel.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      levelCarousel.scrollLeft += e.deltaY;
    }
  },
  { passive: false }
);

// Detail Split Window buttons
btnDetailBack.addEventListener('click', openLevelSelect);
btnDetailPlay.addEventListener('click', () => startGame(detailLevelIndex));

// HUD & Pause buttons
btnMuteHud.addEventListener('click', toggleMute);
btnPause.addEventListener('click', pauseGame);

btnResume.addEventListener('click', resumeGame);
btnRestart.addEventListener('click', () => startGame(currentLevelIndex));
btnLevelsFromPause.addEventListener('click', openLevelSelect);
btnMainMenuFromPause.addEventListener('click', returnToMainMenu);
btnPauseSound.addEventListener('click', toggleMute);
btnPauseShadows.addEventListener('click', toggleShadows);
sliderSensitivity.addEventListener('input', (e) => {
  sensitivity = Number(e.target.value);
});

function setControlMode(nextMode) {
  controlMode = nextMode === 'keyboard' ? 'keyboard' : 'mouse';
  localStorage.setItem(CONTROL_MODE_KEY, controlMode);
  btnModeMouse.classList.toggle('active', controlMode === 'mouse');
  btnModeKeyboard.classList.toggle('active', controlMode === 'keyboard');
  isCursorOverBall = false;
  cancelActiveAim();
}

btnModeMouse.addEventListener('click', () => {
  sound.playClick();
  blurActiveElement();
  setControlMode('mouse');
});
btnModeKeyboard.addEventListener('click', () => {
  sound.playClick();
  blurActiveElement();
  setControlMode('keyboard');
});

// Complete screen buttons
btnNextLevel.addEventListener('click', () => {
  if (currentLevelIndex < LEVELS.length - 1) {
    startGame(currentLevelIndex + 1);
  }
});
btnPlayAgain.addEventListener('click', () => startGame(currentLevelIndex));
btnLevelsFromComplete.addEventListener('click', openLevelSelect);
btnMainMenuFromComplete.addEventListener('click', returnToMainMenu);

window.addEventListener('resize', env.onResize);

// ============================================================================
// INITIALIZE THUMBNAILS, CAROUSEL & GAME LOOP
// ============================================================================
captureLevelThumbnails();
buildCarouselCards();
setControlMode(controlMode);
enterMenuShowcase();

let prevTime = performance.now();
let simElapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;

  if (wallSoundCooldown > 0) wallSoundCooldown -= rawDt;
  if (bumperSoundCooldown > 0) bumperSoundCooldown -= rawDt;

  if (mode !== GameMode.PAUSED) {
    simElapsed += rawDt;
    env.updateEnvironment(simElapsed, rawDt);
    course.updateCourse(simElapsed, rawDt, mode === GameMode.PLAYING);
    particles.update(rawDt);
  }

  if (
    mode === GameMode.MENU ||
    mode === GameMode.LEVEL_SELECT ||
    mode === GameMode.LEVEL_DETAIL
  ) {
    const orbit = MENU_SHOWCASE_LEVEL.menuOrbit;
    const orbitAngle = simElapsed * 0.22 + 0.55;
    env.camera.position.set(
      orbit.target[0] + Math.sin(orbitAngle) * orbit.radius,
      orbit.height + Math.sin(simElapsed * 0.35) * 1.4,
      orbit.target[2] + Math.cos(orbitAngle) * orbit.radius
    );
    env.camera.lookAt(...orbit.target);
    aimCtrl.setAimGuideVisible(false);
  } else if (mode === GameMode.PLAYING) {
    holeElapsedSec += rawDt;
    hudTimerEl.textContent = formatTime(holeElapsedSec);

    if (!overviewMode && controlMode === 'keyboard') {
      const keyRotSpeed = 1.8 * sensitivity;
      if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) camYaw += keyRotSpeed * rawDt;
      if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) camYaw -= keyRotSpeed * rawDt;
      if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) {
        camPitch = Math.min(1.28, camPitch + 1.1 * rawDt);
      }
      if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) {
        camPitch = Math.max(0.2, camPitch - 1.1 * rawDt);
      }
    }

    if (spaceCharging && shotState === 'AIMING') {
      spaceChargeVal += spaceChargeDir * rawDt * 0.92;
      if (spaceChargeVal >= 1.0) {
        spaceChargeVal = 1.0;
        spaceChargeDir = -1;
      } else if (spaceChargeVal <= 0.05) {
        spaceChargeVal = 0.05;
        spaceChargeDir = 1;
      }
      updatePowerUI(spaceChargeVal);
    }

    // 240Hz physics substeps prevent fast shots from tunneling
    world.step(1 / 240, rawDt, 16);

    const maxBallSpeed = 28.0;
    const curSpd = ballBody.velocity.length();
    if (curSpd > maxBallSpeed) {
      ballBody.velocity.scale(maxBallSpeed / curSpd, ballBody.velocity);
    }

    ballMesh.position.copy(ballBody.position);
    ballMesh.quaternion.copy(ballBody.quaternion);

    // Collect bonus stars
    for (const s of stars) {
      if (s.collected) continue;
      const dist = Math.hypot(
        ballBody.position.x - s.pos.x,
        ballBody.position.y - s.pos.y,
        ballBody.position.z - s.pos.z
      );
      if (dist < BALL_RADIUS + 0.38) {
        s.collected = true;
        s.mesh.visible = false;
        starsCollected += 1;
        updateHudStats();
        sound.playStar();
        particles.burst(s.pos, 0xffe45e, 18, 4.2);
        showToast(`Bonus Star Collected! (${starsCollected}/${stars.length})`, 1600);
      }
    }

    if (shotState === 'ROLLING') {
      course.applyFieldMechanics(rawDt, {
        onBoost(pos) {
          sound.playBoost();
          particles.burst(pos, 0x00f6ff, 16, 4.8);
          showToast('TURBO BOOST!', 1000);
        },
        onPortal(fromPos, toPos, cIn, cOut) {
          sound.playPortalWarp();
          particles.burst(fromPos, cIn, 16, 4.2);
          particles.burst(toPos, cOut, 18, 4.8);
          showToast('PORTAL WARP!', 1000);
        },
        onBouncePad(pos) {
          sound.playBouncePad();
          particles.burst(pos, 0xffd84d, 18, 5.2);
          showToast('BOING LAUNCH!', 1000);
        },
      });

      const grounded = isBallGrounded();
      if (grounded) {
        const drag = Math.exp(-0.42 * rawDt);
        ballBody.velocity.x *= drag;
        ballBody.velocity.z *= drag;
        ballBody.angularVelocity.scale(drag, ballBody.angularVelocity);
      }

      // Magnetic Hole Capture & Cup Sink
      const hp = course.holePos;
      const dxCup = hp.x - ballBody.position.x;
      const dzCup = hp.z - ballBody.position.z;
      const distCup = Math.hypot(dxCup, dzCup);
      const horizSpeed = Math.hypot(ballBody.velocity.x, ballBody.velocity.z);
      const speed = Math.hypot(ballBody.velocity.x, ballBody.velocity.y, ballBody.velocity.z);
      const nearCupHeight =
        ballBody.position.y >= hp.y - 0.3 &&
        ballBody.position.y <= hp.y + BALL_RADIUS + 0.25;

      const magnetRadius = HOLE_RADIUS + 0.24;
      if (nearCupHeight && distCup < magnetRadius && horizSpeed < 4.8) {
        const dirX = distCup > 0.001 ? dxCup / distCup : 0;
        const dirZ = distCup > 0.001 ? dzCup / distCup : 0;
        const proximity = 1 - distCup / magnetRadius;
        const slowFactor = Math.max(0.35, 1 - horizSpeed / 4.8);
        const pullAccel = (9.5 + proximity * 14.0) * slowFactor;

        ballBody.velocity.x += dirX * pullAccel * rawDt;
        ballBody.velocity.z += dirZ * pullAccel * rawDt;

        const damp = Math.exp(-2.8 * rawDt);
        ballBody.velocity.x *= damp;
        ballBody.velocity.z *= damp;
        if (distCup < HOLE_RADIUS + 0.06) {
          ballBody.velocity.y = Math.min(ballBody.velocity.y, -2.0);
        }
      }

      if (distCup < HOLE_RADIUS + 0.05 && ballBody.position.y < hp.y - 0.14) {
        ballBody.velocity.x *= 0.86;
        ballBody.velocity.z *= 0.86;
        cupTimer += rawDt;
        if (cupTimer > 0.22 || (ballBody.position.y < hp.y - 0.32 && speed < 2.4)) {
          completeHole();
        }
      } else {
        cupTimer = 0;
      }

      if (ballBody.position.y < -5.5) {
        sound.playPenalty();
        strokes += 1;
        updateHudStats();
        resetBallTo(lastSafePos);
        shotState = 'AIMING';
        settleTimer = 0;
        showToast('Out of Bounds! +1 Stroke Penalty', 2000);
      } else if (grounded && speed < 0.14 && distCup >= magnetRadius) {
        settleTimer += rawDt;
        if (settleTimer > 0.22) {
          ballBody.velocity.set(0, 0, 0);
          ballBody.angularVelocity.set(0, 0, 0);
          shotState = 'AIMING';
          settleTimer = 0;
        }
      } else {
        settleTimer = 0;
      }
    }

    const showAim = shotState === 'AIMING' && !overviewMode;
    aimCtrl.setAimGuideVisible(showAim);

    if (showAim) {
      let activeDir = dragAimDir;
      let activePower = dragPower;
      let activeHighlight = isCursorOverBall || pointerMode === 'SLINGSHOT';

      if (spaceCharging) {
        const { fx, fz } = getCameraHorizontalAxes();
        activeDir = new THREE.Vector3(fx, 0, fz);
        activePower = spaceChargeVal;
        activeHighlight = true;
      } else if (pointerMode !== 'SLINGSHOT') {
        const { fx, fz } = getCameraHorizontalAxes();
        activeDir = new THREE.Vector3(fx, 0, fz);
        activePower = 0.08;
      }

      aimCtrl.updateVisuals(
        ballMesh.position,
        activeDir,
        activePower,
        activeHighlight,
        simElapsed
      );
    }

    if (overviewMode) {
      const ov = activeLevel().overview;
      const aerialPos = new THREE.Vector3(...ov.pos);
      const aerialLook = new THREE.Vector3(...ov.look);
      env.camera.position.lerp(aerialPos, Math.min(1, rawDt * 4.5));
      camLookCurrent.lerp(aerialLook, Math.min(1, rawDt * 4.5));
      env.camera.lookAt(camLookCurrent);
    } else {
      const lookTarget = new THREE.Vector3(
        ballBody.position.x,
        ballBody.position.y + 0.18,
        ballBody.position.z
      );
      camLookCurrent.lerp(lookTarget, Math.min(1, rawDt * 9));

      const horizDist = Math.cos(camPitch) * camDistance;
      const vertDist = Math.sin(camPitch) * camDistance;
      camPosTarget.set(
        camLookCurrent.x + Math.sin(camYaw) * horizDist,
        camLookCurrent.y + vertDist,
        camLookCurrent.z + Math.cos(camYaw) * horizDist
      );
      env.camera.position.lerp(camPosTarget, Math.min(1, rawDt * 10));
      env.camera.lookAt(camLookCurrent);
    }
  } else if (mode === GameMode.COMPLETE) {
    const hp = course.holePos;
    const a = simElapsed * 0.4;
    env.camera.position.set(
      hp.x + Math.sin(a) * 5.2,
      hp.y + 2.8,
      hp.z + Math.cos(a) * 5.2
    );
    env.camera.lookAt(hp.x, hp.y + 0.4, hp.z);
  }

  env.renderer.render(env.scene, env.camera);
}

requestAnimationFrame(animate);
