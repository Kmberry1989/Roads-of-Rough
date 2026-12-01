(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const touchControls = document.getElementById('touch-controls');
  const statusNode = document.getElementById('game-status');
  const audioControls = document.getElementById('audio-controls');
  const audioMute = document.getElementById('audio-mute');
  const audioToggle = document.getElementById('audio-toggle');
  const audioPanel = document.getElementById('audio-panel');
  const audioVolume = document.getElementById('audio-volume');
  const audioSupport = document.getElementById('audio-support');
  let W = canvas.width;
  let portrait = false;
  let screenScale = 1;
  const stage = document.getElementById('game-stage');
  const portraitHud = document.getElementById('portrait-hud');
  const portraitSelect = document.getElementById('portrait-select');
  const portraitOverlay = document.getElementById('portrait-overlay');
  const mainMenu = document.getElementById('main-menu');
  const mainMenuHome = document.getElementById('main-menu-home');
  const mainMenuSettings = document.getElementById('main-menu-settings');
  const menuVolume = document.getElementById('menu-volume');
  const menuMute = document.getElementById('menu-mute');
  const selectionBack = document.getElementById('selection-back');
  let mainMenuPage = 'home';
  const animationViewerLink = document.getElementById('animation-viewer-link');
  const onlineToggle = document.getElementById('online-toggle');
  const onlinePanel = document.getElementById('online-panel');
  const onlineHero = document.getElementById('online-hero');
  const onlineRoom = document.getElementById('online-room');
  const onlineStatus = document.getElementById('online-status');
  const gamepadStatus = document.getElementById('gamepad-status');
  const H = canvas.height;
  const WAVES_PER_LEVEL = 4;
  const LEVELS = [
    { name: 'DOWNTOWN', boss: 'STREET BOSS', background: 'stages/downtown.png', sky: '#09091b', grade: 'rgba(12,20,54,.08)' },
    { name: 'NEON MARKET', boss: 'THE ENFORCER', background: 'stages/neon-market.png', sky: '#180b27', grade: 'rgba(118,24,88,.09)' },
    { name: 'HARBORLINE', boss: 'DOCK KING', background: 'stages/harborline.png', sky: '#071923', grade: 'rgba(16,91,106,.09)' },
    { name: 'OLD QUARTER', boss: 'THE NIGHT MAYOR', background: 'stages/old-quarter.png', sky: '#20131b', grade: 'rgba(176,75,40,.08)' },
    { name: 'SKYWAY HEIGHTS', boss: 'SKYLINE PHANTOM', background: 'stages/skyway-heights.png', sky: '#101b31', grade: 'rgba(55,91,170,.1)' },
    { name: 'FLOODWAYS', boss: 'UNDERTOW', background: 'stages/floodways.png', sky: '#071d25', grade: 'rgba(15,125,138,.1)' },
    { name: 'CROWN TERMINAL', boss: 'GLASS JACKAL', background: 'stages/crown-terminal.png', sky: '#251728', grade: 'rgba(194,100,49,.09)' },
    { name: 'REDLINE DEPOT', boss: 'THE CONDUCTOR', background: 'stages/redline-depot.png', sky: '#1b1015', grade: 'rgba(196,48,52,.12)', weather: 'rain' },
    { name: 'GLASS GARDENS', boss: 'THE GARDENER', background: 'stages/glass-gardens.png', sky: '#10251f', grade: 'rgba(48,177,129,.1)', weather: 'petals' },
  ];
  const WAVES_PER_CAMPAIGN = WAVES_PER_LEVEL * LEVELS.length;
  const LEVEL_LENGTH = 5000;
  const WORLD_WIDTH = LEVEL_LENGTH * LEVELS.length;
  const WEAPON_SHEET = 'runtime/weapons/weapons-intact.png';
  const BROKEN_WEAPON_SHEET = 'runtime/weapons/weapons-broken.png';
  const VEHICLE_SHEET = 'runtime/vehicles.png';
  const WEAPONS = [
    { id: 'pipe', name: 'STEEL PIPE', frame: 0, damage: 1.34, reach: 34, durability: 7, color: '#5de7ff', artWidth: 114, artHeight: 34, grip: .16 },
    { id: 'bat', name: 'BASEBALL BAT', frame: 1, damage: 1.58, reach: 45, durability: 6, color: '#ffcf65', artWidth: 126, artHeight: 38, grip: .15 },
    { id: 'chain', name: 'CHAIN', frame: 2, damage: 1.22, reach: 58, durability: 5, color: '#bf9aff', artWidth: 112, artHeight: 42, grip: .10 },
    { id: 'wrench', name: 'MONKEY WRENCH', frame: 3, damage: 1.42, reach: 40, durability: 9, knockback: 1.05, color: '#8dffc0', artWidth: 92, artHeight: 44, grip: .20 },
    { id: 'hockey-stick', name: 'HOCKEY STICK', frame: 4, damage: 1.16, reach: 76, durability: 5, knockback: .9, color: '#ff83b7', artWidth: 130, artHeight: 38, grip: .29 },
    { id: 'sign', name: 'STREET SIGN', frame: 5, damage: 1.82, reach: 54, durability: 3, knockback: 1.5, color: '#ff795e', artWidth: 118, artHeight: 42, grip: .50 },
  ];
  const FLOOR_TOP = 430;
  const FLOOR_BOTTOM = 635;
  const MAGENTA = [245, 8, 130];

  const HEROES = [
    { name: 'KYLE', role: 'ALL-ROUNDER', specialName: 'SONIC BREAK', altSpecial: { name: 'AFTERIMAGE RUSH', animation: 'run', effect: 'dash', reach: 245, radius: 108, damage: 24, knockback: 430, advance: 82, color: '#62e8ff' }, color: '#62e8ff', base: 'player_kyle.png', special: 'player_kyle-special.png', portrait: 'player_kyle-portrait.png', speed: 260, maxHealth: 100, meterStart: 35, damage: 1, dodge: 175 },
    { name: 'ERIC', role: 'CASH CRASHER', specialName: 'IRON RUSH', altSpecial: { name: 'CASH OUT', animation: 'kick', effect: 'breaker', reach: 82, radius: 92, damage: 62, knockback: 620, color: '#ffc857' }, color: '#ffc857', base: 'player_eric.png', special: 'player_eric-special.png', portrait: 'player_eric-portrait.png', speed: 220, maxHealth: 125, meterStart: 25, damage: 1.18, dodge: 145 },
    { name: 'KRISTEN', role: 'COMBO RUNNER', specialName: 'NEON STORM', altSpecial: { name: 'NEON OVERDRIVE', animation: 'run', effect: 'neon', reach: 300, radius: 86, damage: 28, knockback: 340, advance: 112, color: '#ff7ccf' }, color: '#ff7ccf', base: 'player_kristen.png', special: 'player_kristen-special.png', portrait: 'player_kristen-portrait.png', speed: 305, maxHealth: 85, meterStart: 45, damage: .92, dodge: 220 },
    { name: 'ROCHELLE', role: 'STREET GUARDIAN', specialName: 'GREEN LIGHT', altSpecial: { name: 'SAFEHOUSE PULSE', animation: 'kick', effect: 'guardian', reach: 120, radius: 138, damage: 24, knockback: 250, heal: 18, color: '#9dff75' }, color: '#9dff75', base: 'player_rochelle.png', special: 'player_rochelle-special.png', portrait: 'player_rochelle-portrait.png', speed: 245, maxHealth: 110, meterStart: 30, damage: 1.06, dodge: 185 },
    { name: 'VICKIE', role: 'SPECIALIST', specialName: 'PURPLE HAZE', altSpecial: { name: 'PURPLE REIGN', animation: 'kick', effect: 'sweep', reach: 50, radius: 178, damage: 32, knockback: 410, omnidirectional: true, color: '#bf9aff' }, color: '#bf9aff', base: 'player_vickie.png', special: 'player_vickie-special.png', portrait: 'player_vickie-portrait.png', speed: 240, maxHealth: 95, meterStart: 60, damage: 1.02, dodge: 195 },
    { name: 'DONALD', role: 'WORKING CLASS', specialName: 'OVERALL ASSAULT', altSpecial: { name: 'BULLDOZER BLUES', animation: 'run', effect: 'bulldoze', reach: 195, radius: 132, damage: 42, knockback: 540, advance: 70, color: '#9bc7df' }, color: '#9bc7df', base: 'player_donald.png', special: 'player_donald-special.png', portrait: 'player_donald-portrait.png', speed: 225, maxHealth: 120, meterStart: 30, damage: 1.12, dodge: 150 },
    { name: 'JONAH', role: 'HEAVY HITTER', specialName: 'HOODIE HURRICANE', altSpecial: { name: 'PARKING LOT SLAM', animation: 'kick', effect: 'slam', reach: 0, radius: 230, damage: 52, knockback: 275, omnidirectional: true, color: '#61d99b' }, color: '#61d99b', base: 'player_jonah.png', special: 'player_jonah-special.png', portrait: 'player_jonah-portrait.png', speed: 215, maxHealth: 130, meterStart: 25, damage: 1.2, dodge: 140 },
  ];
  HEROES.forEach((hero) => { hero.weaponPoses = hero.base.replace('.png', '-weapon.png'); });
  const ENEMY_FILES = Array.from({ length: 10 }, (_, i) => `runtime/enemy_baddy${i + 1}.png`);
  const PATH = 'sprites/';
  const THROWER_SHEET = 'expansion/runtime/enemy-thrower.png';
  // Measured source cells and derived bounds: runtime/enemy-thrower-frames.json.
  const {throwerFrames} = window.RoughSprites;
  const ENEMY_ATTACKS = {
    grunt: { windup: .36, active: .14, recovery: .28, range: 88, damage: 8, color: '#ff5f83', label: 'STRIKE' },
    rusher: { windup: .24, active: .12, recovery: .22, range: 102, damage: 8, color: '#5de7ff', label: 'RUSH' },
    bruiser: { windup: .58, active: .18, recovery: .42, range: 118, damage: 14, color: '#ffc247', label: 'HEAVY' },
    tank: { windup: .9, active: .95, recovery: .72, range: 390, damage: 20, color: '#ff7748', label: 'ARMORED CHARGE' },
    boss: { windup: .78, active: .22, recovery: .55, range: 148, damage: 20, color: '#ff315f', label: 'BOSS BREAK' },
    thrower: { windup: .95, active: .16, recovery: .75, range: 540, damage: 12, color: '#a7ff67', label: 'BOTTLE • MOVE!' },
  };
  const BOSS_ATTACKS = [
    ENEMY_ATTACKS.boss,
    { windup: .62, active: .24, recovery: .48, range: 164, damage: 22, color: '#d35aff', label: 'RUSHDOWN' },
    { windup: .92, active: .28, recovery: .72, range: 186, damage: 28, color: '#44dbff', label: 'DOCK CRASH' },
    { windup: .72, active: .2, recovery: .58, range: 174, damage: 25, color: '#ff9b55', label: 'MIDNIGHT SWEEP' },
    { windup: .82, active: .26, recovery: .64, range: 198, damage: 30, color: '#9b8bff', label: 'PHANTOM STRIKE' },
    { windup: .88, active: .3, recovery: .62, range: 190, damage: 32, color: '#36e0d1', label: 'UNDERTOW CRASH' },
    { windup: .68, active: .34, recovery: .7, range: 210, damage: 34, color: '#ffcf65', label: 'SHATTER DASH' },
    { windup: .78, active: .35, recovery: .72, range: 218, damage: 35, color: '#ff665e', label: 'LAST TRAIN' },
    { windup: .98, active: .28, recovery: .86, range: 202, damage: 36, color: '#8cffbc', label: 'THORN CIRCLE' },
  ];
  function attackFor(enemy) { return enemy.boss ? BOSS_ATTACKS[enemy.bossLevel] : ENEMY_ATTACKS[enemy.type]; }

  const assets = { images: {}, ready: false, failed: 0 };
  const keys = new Set();
  const heldActions = new Set();
  const pressedActions = new Set();
  const pressedActionsByPlayer = [pressedActions, new Set()];
  const heldActionsByPlayer = [heldActions, new Set()];
  let previousGamepadButtons = new Set();
  let gamepadSelectDirection = 0;
  let inputSuspended = false;
  function isTouchCapable() {
    return Boolean(window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
  }
  let deterministic = false;
  let lastTime = performance.now();
  const audio = {
    context: null,
    master: null,
    noiseBuffer: null,
    supported: Boolean(window.AudioContext || window.webkitAudioContext),
    muted: false,
    volume: 0.32,
    expanded: false,
    collapseTimer: null,

    init() {
      try {
        const saved = JSON.parse(window.localStorage.getItem('roads-of-rough-audio') || '{}');
        if (typeof saved.muted === 'boolean') this.muted = saved.muted;
        if (Number.isFinite(saved.volume)) this.volume = clamp(saved.volume, 0, 1);
      } catch { /* Settings are optional. */ }
      audioVolume.value = String(this.volume);
      this.syncUi();
    },

    save() {
      try { window.localStorage.setItem('roads-of-rough-audio', JSON.stringify({ muted: this.muted, volume: this.volume })); } catch { /* Storage is optional. */ }
    },

    syncUi() {
      audioMute.textContent = this.muted ? '🔇 MUTED' : '🔊 AUDIO';
      audioMute.setAttribute('aria-pressed', String(this.muted));
      audioMute.setAttribute('aria-label', this.muted ? 'Unmute audio' : 'Mute audio');
      audioToggle.setAttribute('aria-expanded', String(this.expanded));
      audioVolume.value = String(this.volume);
      audioVolume.disabled = !this.supported;
      audioPanel.hidden = !this.expanded;
      audioControls.classList.toggle('is-expanded', this.expanded);
      audioControls.classList.toggle('is-unavailable', !this.supported);
      audioSupport.textContent = this.supported ? (this.muted ? 'OFF' : 'READY') : 'NO AUDIO';
      menuMute.textContent = this.muted ? '🔇 SOUND OFF' : '🔊 SOUND ON';
      menuMute.setAttribute('aria-pressed', String(this.muted));
      menuMute.disabled = !this.supported;
      menuVolume.value = String(this.volume);
      menuVolume.disabled = !this.supported;
    },

    collapse() {
      this.expanded = false;
      if (this.collapseTimer) window.clearTimeout(this.collapseTimer);
      this.collapseTimer = null;
      this.syncUi();
    },

    expand() {
      this.expanded = true;
      if (this.collapseTimer) window.clearTimeout(this.collapseTimer);
      this.collapseTimer = window.setTimeout(() => this.collapse(), 3600);
      this.syncUi();
    },

    ensureContext() {
      if (!this.supported) return null;
      try {
        if (!this.context) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          this.context = new AudioContextClass();
          this.master = this.context.createGain();
          this.master.gain.value = this.volume;
          this.master.connect(this.context.destination);
        }
        if (this.context.state === 'suspended') this.context.resume().catch(() => {});
        return this.context;
      } catch {
        this.supported = false;
        this.syncUi();
        return null;
      }
    },

    tone(frequency, duration, type = 'sine', gain = 0.12, endFrequency = frequency, when = 0) {
      const context = this.ensureContext();
      if (!context || !this.master) return;
      const start = context.currentTime + when;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
      if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), start + Math.min(0.015, duration * 0.2));
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope); envelope.connect(this.master);
      oscillator.start(start); oscillator.stop(start + duration + 0.02);
    },

    noise(duration, gain = 0.08, when = 0, highpass = 500) {
      const context = this.ensureContext();
      if (!context || !this.master) return;
      if (!this.noiseBuffer) {
        const length = Math.floor(context.sampleRate * 0.4);
        this.noiseBuffer = context.createBuffer(1, length, context.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      }
      const start = context.currentTime + when;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const envelope = context.createGain();
      source.buffer = this.noiseBuffer;
      filter.type = 'highpass'; filter.frequency.value = highpass;
      envelope.gain.setValueAtTime(Math.max(0.0001, gain), start);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter); filter.connect(envelope); envelope.connect(this.master);
      source.start(start); source.stop(start + duration + 0.02);
    },

    play(name) {
      if (this.muted || this.volume <= 0) return;
      switch (name) {
        case 'hit':
          this.tone(185, 0.065, 'square', 0.16, 92);
          this.noise(0.045, 0.06, 0, 1300);
          break;
        case 'heavy':
          this.tone(112, 0.16, 'sawtooth', 0.25, 54);
          this.tone(320, 0.045, 'square', 0.09, 120);
          break;
        case 'dodge':
          this.tone(520, 0.2, 'triangle', 0.13, 165);
          this.noise(0.16, 0.045, 0, 700);
          break;
        case 'special':
          this.tone(235, 0.48, 'sawtooth', 0.18, 860);
          this.tone(470, 0.42, 'triangle', 0.1, 1100, 0.08);
          this.noise(0.34, 0.055, 0.08, 900);
          break;
        case 'enemy-defeat':
          this.tone(300, 0.22, 'square', 0.16, 76);
          this.tone(150, 0.12, 'triangle', 0.08, 70, 0.05);
          break;
        case 'boss-defeat':
          this.tone(145, 0.38, 'sawtooth', 0.25, 38);
          this.tone(290, 0.28, 'square', 0.14, 58, 0.08);
          this.tone(580, 0.32, 'triangle', 0.12, 110, 0.2);
          this.noise(0.46, 0.1, 0, 260);
          break;
        case 'victory':
          [392, 523, 659, 784].forEach((note, index) => this.tone(note, 0.18, 'triangle', 0.12, note, index * 0.13));
          this.tone(1047, 0.46, 'sine', 0.17, 1047, 0.56);
          break;
        case 'select':
          this.tone(240, 0.05, 'square', 0.08, 360);
          break;
        default:
          break;
      }
    },
  };

  const state = {
    mode: 'menu',
    selectedHero: 0,
    selectionAnimationStartedAt: 0,
    player: null,
    partner: null,
    enemies: [],
    projectiles: [],
    vehicles: [],
    vehicleEvents: [],
    weaponPickups: [],
    effects: [],
    particles: [],
    cameraX: 0,
    score: 0,
    wave: 0,
    waveLabel: 'GET READY',
    goTimer: 0,
    nextWaveAt: 0,
    spawnTimer: 0,
    spawnQueue: [],
    spawnBatchSize: 2,
    spawnIndex: 0,
    waveSpawnX: 0,
    shake: 0,
    hitStop: 0,
    lastImpact: null,
    lastProjectileImpact: null,
    message: '',
    messageTimer: 0,
    time: 0,
    bossDefeated: false,
    bossesDefeated: 0,
    level: 0,
  };
  const online = {
    role: '', peer: null, connection: null, remoteInput: { x: 0, y: 0, actions: new Set() },
    localActions: new Set(), partnerHero: 1, sendClock: 0, roomId: '', snapshotClock: 0,
  };
  const players = () => [state.player, state.partner].filter(Boolean);

  // Source rectangles and per-hero body anchors: sprites/runtime/hero-frames.json.
  const {heroFrames, specialFrames, enemyFrames} = window.RoughSprites;

  function loadImage(name, keyed = false) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        if (!keyed || HEROES.some(hero => hero.base === name || hero.special === name || hero.portrait === name)) return resolve(image);
        const surface = document.createElement('canvas');
        surface.width = image.naturalWidth;
        surface.height = image.naturalHeight;
        const surfaceCtx = surface.getContext('2d');
        surfaceCtx.drawImage(image, 0, 0);
        const pixels = surfaceCtx.getImageData(0, 0, surface.width, surface.height);
        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];
          // The supplied sheets use both hot pink fills and darker magenta guide lines.
          // Key the whole magenta family while leaving warm skin/yellow highlight pixels intact.
          const isPink = window.RoughSprites.isPink(r,g,b);
          const isBlackPanel = name === 'interface.png' && r < 14 && g < 14 && b < 22;
          if (isPink || isBlackPanel) pixels.data[i + 3] = 0;
        }
        surfaceCtx.putImageData(pixels, 0, 0);
        resolve(surface);
      };
      image.onerror = () => { assets.failed += 1; resolve(null); };
      image.src = PATH + (HEROES.some(hero => hero.base === name || hero.special === name || hero.portrait === name || hero.weaponPoses === name) ? 'runtime/' : '') + name + '?v=20261130-gait-weapons-portraits';
    });
  }

  async function loadAssets() {
    const names = [
      ['ground_city.png', false], ['ground_city2.png', false], ['interface.png', true],
      ...HEROES.flatMap((hero) => [[hero.base, true], [hero.special, true], [hero.portrait, false], [hero.weaponPoses, true]]),
      ...ENEMY_FILES.map((file) => [file, false]),
      ...LEVELS.map((level) => [level.background, false]),
      [THROWER_SHEET, false],
      [WEAPON_SHEET, false], [BROKEN_WEAPON_SHEET, false],
      [VEHICLE_SHEET, false],
    ];
    await Promise.all(names.map(async ([name, keyed]) => { assets.images[name] = await loadImage(name, keyed); }));
    assets.ready = true;
    state.mode = 'menu';
    updateStatus('Main menu. Choose single player, online co-op, or settings.');
  }

  function image(name) { return assets.images[name]; }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pick(array) { return array[Math.floor(Math.random() * array.length)]; }
  function dist2(a, b) { return ((a.x - b.x) ** 2) + ((a.y - b.y) ** 2); }
  function randomLane() { return 490 + Math.random() * 125; }

  function frameFor(frames, index) { return frames[index % frames.length]; }
  function drawSprite(...args) { window.RoughSprites.drawSprite(ctx, ...args); }
  function drawWeaponSprite(sheet, frame, x, y, width, height) {
    if (!sheet) return;
    const rowHeight = sheet.naturalHeight / 3;
    ctx.drawImage(sheet, 0, rowHeight * frame, sheet.naturalWidth, rowHeight, x, y, width, height);
  }

  function drawWeaponVector(weapon, x, y, width, height, broken = false) {
    if (!weapon) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(width / 120, height / 40);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (weapon.id === 'wrench') {
      ctx.moveTo(19, 31); ctx.lineTo(91, 8); ctx.moveTo(86, 8); ctx.lineTo(104, 2); ctx.lineTo(112, 8); ctx.lineTo(105, 22); ctx.moveTo(96, 6); ctx.lineTo(102, 16);
    } else if (weapon.id === 'hockey-stick') {
      ctx.moveTo(32, 4); ctx.lineTo(77, 29); ctx.lineTo(108, 29); ctx.lineTo(116, 34);
    } else {
      ctx.moveTo(24, 37); ctx.lineTo(85, 5); ctx.moveTo(10, 7); ctx.lineTo(62, 7); ctx.lineTo(62, 24); ctx.lineTo(10, 24); ctx.closePath();
    }
    ctx.strokeStyle = '#252631'; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = weapon.color; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.78)'; ctx.lineWidth = 2.2; ctx.stroke();
    if (weapon.id === 'sign') {
      ctx.fillStyle = '#ff795e'; ctx.fillRect(14, 10, 44, 11);
      ctx.fillStyle = '#fff7d6'; ctx.font = '900 7px Arial'; ctx.textAlign = 'center'; ctx.fillText('ONE WAY', 36, 18);
    }
    if (broken) {
      ctx.strokeStyle = '#17131c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(55, 3); ctx.lineTo(47, 16); ctx.lineTo(60, 20); ctx.lineTo(51, 37); ctx.stroke();
    }
    ctx.restore();
  }

  function drawWeaponArt(weapon, sheet, x, y, width, height, broken = false) {
    if (weapon?.frame < 3 && sheet) drawWeaponSprite(sheet, weapon.frame, x, y, width, height);
    else drawWeaponVector(weapon, x, y, width, height, broken);
  }

  function drawAnimatedSprite(sheet, frames, progress, x, baseline, height, facing = 1, alpha = 1, loop = true) {
    if (!sheet || !frames?.length) return;
    const last = frames.length - 1;
    const safeProgress = loop ? Math.max(0, progress) % frames.length : clamp(progress, 0, last);
    const index = Math.min(last, Math.floor(safeProgress));
    // Authored pixel poses use one opaque frame; crossfading doubles silhouettes.
    drawSprite(sheet, frames[index], x, baseline, height, facing, alpha);
  }

  function drawPanel(x, y, w, h, stroke = '#9ca5bb', fill = 'rgba(12,12,26,.82)') {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
    ctx.restore();
  }

  function drawText(text, x, y, size = 20, color = '#fff', align = 'left', font = '900 20px Trebuchet MS') {
    ctx.save();
    if (portrait) size = Math.max(size, 12 / Math.max(.1, screenScale));
    ctx.font = font.replace(/\d+px/, `${size}px`);
    if (portrait && align === 'center') {
      const half = Math.min(W / 2 - 8, ctx.measureText(text).width / 2);
      x = clamp(x, half + 8, W - half - 8);
    }
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2, size * 0.12);
    ctx.strokeStyle = 'rgba(3,2,12,.85)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawBackground() {
    const tileWidth = 1280;
    const levelIndex = clamp(state.level, 0, LEVELS.length - 1);
    const level = LEVELS[levelIndex];
    const city = image(level.background);
    const ground = image('ground_city.png');
    const ground2 = image('ground_city2.png');
    ctx.fillStyle = level.sky;
    ctx.fillRect(0, 0, W, H);
    drawStageLayer(city);
    ctx.fillStyle = 'rgba(9, 5, 23, .18)';
    ctx.fillRect(0, 0, W, FLOOR_TOP);
    if (ground) {
      const offset = -((state.cameraX * 0.7) % tileWidth);
      ctx.drawImage(ground, offset, 345, tileWidth, 390);
      ctx.drawImage(ground, offset + tileWidth, 345, tileWidth, 390);
    }
    if (ground2) {
      const offset = -((state.cameraX * 0.9) % tileWidth);
      ctx.globalAlpha = .28;
      ctx.drawImage(ground2, offset, 405, tileWidth, 315);
      ctx.drawImage(ground2, offset + tileWidth, 405, tileWidth, 315);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = level.grade;
    ctx.fillRect(0, 0, W, H);
    const grade = ctx.createLinearGradient(0, 0, 0, H);
    grade.addColorStop(0, 'rgba(8,4,23,.08)');
    grade.addColorStop(.7, 'rgba(6,4,19,.22)');
    grade.addColorStop(1, 'rgba(5,3,14,.58)');
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, W, H);
    drawStageWeather(level);
  }

  function drawStageWeather(level) {
    if (level.weather === 'rain') {
      ctx.save(); ctx.strokeStyle = 'rgba(191,213,239,.28)'; ctx.lineWidth = 2;
      for (let i = 0; i < 46; i += 1) {
        const x = ((i * 173 + state.time * 310) % (W + 80)) - 40;
        const y = (i * 97 + state.time * 520) % H;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 13, y + 31); ctx.stroke();
      }
      ctx.restore();
    } else if (level.weather === 'petals') {
      ctx.save();
      for (let i = 0; i < 16; i += 1) {
        const x = ((i * 131 + Math.sin(state.time * 1.2 + i) * 55) % (W + 36)) - 18;
        const y = (i * 79 + state.time * (25 + i % 3 * 8)) % (H - 120);
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(state.time + i) * .8);
        ctx.fillStyle = i % 2 ? 'rgba(255,173,208,.72)' : 'rgba(255,227,168,.72)';
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function drawStageLayer(scene) {
    if (!scene) return;
    const height = H * 0.86;
    const width = height * scene.naturalWidth / scene.naturalHeight;
    const pairWidth = width * 2;
    const offset = -((state.cameraX * .28) % pairWidth);
    // Alternate mirrored tiles so the generated panoramas join cleanly at their edges.
    for (let tile = 0; tile < 4; tile += 1) {
      const x = offset + tile * width;
      if (tile % 2) {
        ctx.save(); ctx.translate(x + width, 0); ctx.scale(-1, 1);
        ctx.drawImage(scene, 0, 0, width, height);
        ctx.restore();
      } else ctx.drawImage(scene, x, 0, width, height);
    }
  }

  function createPlayer(heroIndex = state.selectedHero, playerIndex = 0) {
    const hero = HEROES[heroIndex];
    return {
      id: playerIndex === 0 ? 'p1' : 'p2', heroIndex, x: playerIndex === 0 ? 330 : 260, y: playerIndex === 0 ? 560 : 590, vx: 0, vy: 0, facing: 1, speed: hero.speed, health: hero.maxHealth, maxHealth: hero.maxHealth,
      meter: hero.meterStart, maxMeter: 100, state: 'idle', action: '', actionTime: 0, actionTotal: 0,
      actionHit: false, combo: 0, comboTimer: 0, hurtTimer: 0, flashTimer: 0, invuln: 0, anim: 0, gait: 'idle', gaitPhase: 0,
      dodgeTime: 0, dodgeCooldown: 0, dodgeVx: 0, maneuverWindow: 0, hero,
    };
  }

  function createEnemy(index, x, y, type = 'grunt') {
    const boss = type === 'boss';
    const bossLevel = boss ? Math.min(LEVELS.length - 1, Math.floor((state.wave - 1) / WAVES_PER_LEVEL)) : 0;
    const bossHealth = 180 + bossLevel * 75;
    const bruiser = type === 'bruiser';
    const tank = type === 'tank';
    const rusher = type === 'rusher';
    return {
      id: `${state.wave}-${index}-${Math.random().toString(16).slice(2)}`,
      x, y, vx: 0, facing: -1, type, boss, sheet: type === 'thrower' ? THROWER_SHEET : ENEMY_FILES[(index + state.wave * 2) % ENEMY_FILES.length],
      bossLevel, health: boss ? bossHealth : tank ? 96 : bruiser ? 45 : rusher ? 24 : 32, maxHealth: boss ? bossHealth : tank ? 96 : bruiser ? 45 : rusher ? 24 : 32,
      speed: boss ? 44 + bossLevel * 9 : tank ? 43 : bruiser ? 52 : rusher ? 112 : 74, state: 'idle', actionTime: 0, actionHit: false,
      hurtTimer: 0, flashTimer: 0, invuln: 0, anim: Math.random() * 3, attackCooldown: boss ? .7 : .35 + Math.random(),
      dead: false, deathTimer: 0,
      target: null,
    };
  }

  function beginRun() {
    if (online.role === 'guest') return;
    clearInput();
    document.body.classList.remove('online-menu-open');
    state.mode = 'play';
    state.player = createPlayer();
    state.partner = online.role === 'host' ? createPlayer(online.partnerHero, 1) : null;
    state.enemies = [];
    state.projectiles = [];
    state.vehicles = [];
    state.vehicleEvents = LEVELS.map((_, index) => ({ at: index * LEVEL_LENGTH + 2720, type: index % 3 === 1 ? 'bike' : 'van', launched: false }));
    state.weaponPickups = LEVELS.map((_, index) => ({
      id: `weapon-${index}`,
      weaponId: WEAPONS[index % WEAPONS.length].id,
      x: index === 0 ? 420 : index * LEVEL_LENGTH + 140,
      y: 600,
      available: true,
    }));
    state.effects = [];
    state.particles = [];
    state.cameraX = 0;
    state.score = 0;
    state.hitStop = 0;
    state.lastImpact = null;
    state.lastProjectileImpact = null;
    state.wave = 0;
    state.bossDefeated = false;
    state.bossesDefeated = 0;
    state.level = 0;
    state.nextWaveAt = 260;
    state.spawnQueue = [];
    state.spawnTimer = 0;
    state.spawnIndex = 0;
    state.waveSpawnX = 0;
    state.goTimer = 1.7;
    state.waveLabel = 'WAVE 1';
    state.message = 'THE STREET IS YOURS';
    state.messageTimer = 1.6;
    spawnWave(0);
    touchControls.hidden = !isTouchCapable();
    updateStatus('Fight through the street. Chain up to four J/X hits; dodge during a combo and press hit again for a Rush Strike. K/C kick, E pickup, Shift dodge, L/V special, U/N alternate special.');
    audio.play('select');
    syncPortraitUi();
  }

  function spawnWave(index) {
    state.wave = index + 1;
    const levelIndex = Math.floor(index / WAVES_PER_LEVEL);
    const localWave = index % WAVES_PER_LEVEL;
    state.level = levelIndex;
    const recipes = [
      ['grunt', 'rusher', 'grunt'],
      ['thrower', 'rusher', 'bruiser', 'grunt'],
      ['grunt', 'thrower', 'rusher', 'bruiser'],
      ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss'],
    ];
    const districtRecipes = [
      [['grunt', 'rusher', 'thrower'], ['bruiser', 'rusher', 'grunt'], ['thrower', 'grunt', 'rusher', 'bruiser'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['rusher', 'rusher', 'grunt'], ['thrower', 'rusher', 'bruiser'], ['grunt', 'thrower', 'rusher', 'bruiser'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['grunt', 'bruiser', 'grunt'], ['thrower', 'rusher', 'rusher'], ['bruiser', 'thrower', 'grunt', 'rusher'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['rusher', 'grunt', 'rusher'], ['bruiser', 'thrower', 'grunt'], ['rusher', 'bruiser', 'thrower', 'rusher'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['thrower', 'rusher', 'grunt'], ['rusher', 'rusher', 'bruiser'], ['thrower', 'bruiser', 'rusher', 'grunt'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['grunt', 'thrower', 'grunt'], ['bruiser', 'rusher', 'rusher'], ['thrower', 'rusher', 'bruiser', 'thrower'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['bruiser', 'grunt', 'rusher'], ['thrower', 'thrower', 'grunt'], ['bruiser', 'rusher', 'thrower', 'rusher'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
      [['rusher', 'thrower', 'rusher'], ['bruiser', 'grunt', 'thrower', 'rusher'], ['thrower', 'rusher', 'thrower', 'bruiser'], ['rusher', 'thrower', 'bruiser', 'grunt', 'rusher', 'tank', 'boss']],
      [['grunt', 'bruiser', 'grunt'], ['thrower', 'rusher', 'thrower', 'rusher'], ['bruiser', 'bruiser', 'thrower', 'rusher'], ['thrower', 'bruiser', 'grunt', 'bruiser', 'rusher', 'tank', 'boss']],
    ];
    const recipe = districtRecipes[levelIndex]?.[localWave] || recipes[localWave] || recipes[recipes.length - 1];
    state.spawnQueue = [...recipe];
    state.spawnIndex = 0;
    state.waveSpawnX = Math.max(state.player.x + 430, state.nextWaveAt + 200);
    state.spawnTimer = 0;
    spawnQueuedEnemies();
    state.goTimer = 1.5;
    state.waveLabel = `${LEVELS[levelIndex].name} · ${localWave + 1}/${WAVES_PER_LEVEL}`;
    state.nextWaveAt += 1250;
    state.message = localWave === WAVES_PER_LEVEL - 1 ? `${LEVELS[levelIndex].boss} APPROACHES` : `${LEVELS[levelIndex].name} · WAVE ${localWave + 1}`;
    state.messageTimer = 1.5;
  }

  function spawnQueuedEnemies() {
    if (!state.player || state.spawnTimer > 0 || state.spawnQueue.length === 0) return;
    const room = Math.max(0, state.spawnBatchSize - activeEnemies().length);
    const count = Math.min(room, state.spawnQueue.length);
    for (let i = 0; i < count; i += 1) {
      const type = state.spawnQueue.shift();
      state.enemies.push(createEnemy(state.spawnIndex, state.waveSpawnX + state.spawnIndex * 100, randomLane(), type));
      state.spawnIndex += 1;
    }
    if (state.spawnQueue.length > 0) state.spawnTimer = 0.58;
  }

  function activeEnemies() { return state.enemies.filter((enemy) => !enemy.dead); }

  function inputAxis(slot = 0) {
    if (inputSuspended || document.hidden || isInteractiveTarget(document.activeElement)) return { x: 0, y: 0 };
    if (online.role === 'host' && slot === 1) return { x: online.remoteInput.x, y: online.remoteInput.y };
    let dx = 0; let dy = 0;
    const moveKeys = slot === 1 ? ['a', 'd', 'w', 's'] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (keys.has(moveKeys[0]) || heldActionsByPlayer[slot].has('left')) dx -= 1;
    if (keys.has(moveKeys[1]) || heldActionsByPlayer[slot].has('right')) dx += 1;
    if (keys.has(moveKeys[2]) || heldActionsByPlayer[slot].has('up')) dy -= 1;
    if (keys.has(moveKeys[3]) || heldActionsByPlayer[slot].has('down')) dy += 1;
    if (!state.partner && online.role !== 'guest' && slot === 0) {
      if (keys.has('a')) dx -= 1; if (keys.has('d')) dx += 1; if (keys.has('w')) dy -= 1; if (keys.has('s')) dy += 1;
    }
    const pad = getGamepad(online.role === 'guest' ? 0 : slot);
    if (pad) {
      const px = Math.abs(pad.axes[0] || 0) > .2 ? pad.axes[0] : 0;
      const py = Math.abs(pad.axes[1] || 0) > .2 ? pad.axes[1] : 0;
      dx += px; dy += py;
      if (pad.buttons[14]?.pressed) dx -= 1;
      if (pad.buttons[15]?.pressed) dx += 1;
      if (pad.buttons[12]?.pressed) dy -= 1;
      if (pad.buttons[13]?.pressed) dy += 1;
    }
    const magnitude = Math.hypot(dx, dy);
    return magnitude > 1 ? { x: dx / magnitude, y: dy / magnitude } : { x: dx, y: dy };
  }

  function pollGamepad() {
    const pad = getGamepad(online.role === 'guest' ? 0 : 0);
    if (!pad) {
      previousGamepadButtons.clear();
      gamepadSelectDirection = 0;
      gamepadStatus.textContent = 'Controller not detected';
      return;
    }
    const padId = pad.id || '';
    gamepadStatus.textContent = `${padId.includes('054c') || /dualshock|wireless controller/i.test(padId) ? 'PS4 controller' : 'Controller'} connected · plug in with USB or pair over Bluetooth`;
    const buttons = new Set(pad.buttons.flatMap((button, index) => button.pressed ? [index] : []));
    const newlyPressed = new Set([...buttons].filter((index) => !previousGamepadButtons.has(index)));
    const pressed = (...indices) => indices.some((index) => newlyPressed.has(index));
    const direction = pad.buttons[14]?.pressed || pad.axes[0] < -.5 ? -1 : pad.buttons[15]?.pressed || pad.axes[0] > .5 ? 1 : 0;
    const selectMoved = direction !== 0 && direction !== gamepadSelectDirection;
    previousGamepadButtons = buttons;
    gamepadSelectDirection = direction;
    if (inputSuspended || document.hidden || isInteractiveTarget(document.activeElement)) return;
    if (state.mode === 'select') {
      if (selectMoved) {
        highlightHero(state.selectedHero + direction);
        audio.play('select');
      }
      if (pressed(0, 2, 9)) beginFromInput();
      return;
    }
    if (state.mode === 'loading') return;
    if (pressed(8)) { restartFromInput(); return; }
    if (state.mode === 'victory' || state.player?.health <= 0) {
      if (pressed(0, 2, 9)) beginFromInput();
      return;
    }
    if (pressed(9)) {
      if (online.role === 'guest') online.connection?.send({ type: 'pause' });
      else setPaused(state.mode !== 'paused');
      return;
    }
    if (state.mode === 'paused') {
      if (pressed(0, 2)) beginFromInput();
      return;
    }
    const actionSet = online.role === 'guest' ? online.localActions : pressedActions;
    if (pressed(0, 2)) actionSet.add('light');     // Cross / Square
    if (pressed(1, 3)) actionSet.add('heavy');     // Circle / Triangle
    if (pressed(4, 5)) actionSet.add(pressed(4) && pressed(5) ? 'specialAlt' : 'special'); // L1/R1, both together for alternate
    if (pressed(6, 7)) actionSet.add('dodge');     // L2 / R2
  }

  function getGamepad(index = 0) {
    return navigator.getGamepads ? (Array.from(navigator.getGamepads()).filter(Boolean)[index] || null) : null;
  }

  function actionPressed(name, slot = 0) {
    if (online.role === 'host' && slot === 1) {
      const pressed = online.remoteInput.actions.has(name);
      online.remoteInput.actions.delete(name);
      return pressed;
    }
    const pressedSet = pressedActionsByPlayer[slot], heldSet = heldActionsByPlayer[slot];
    const key = `${slot}:${name}`;
    const pressed = pressedSet.has(name) || (heldSet.has(name) && !state[`last${key}`]);
    state[`last${key}`] = heldSet.has(name);
    pressedSet.delete(name);
    return pressed;
  }

  function tryPickupWeapon(player) {
    const pickup = state.weaponPickups.find(item => item.available && Math.abs(item.x - player.x) < 96 && Math.abs(item.y - player.y) < 54);
    if (!pickup) return false;
    const weapon = WEAPONS.find(item => item.id === pickup.weaponId);
    if (!weapon) return false;
    player.weapon = { ...weapon };
    pickup.available = false;
    state.message = `${weapon.name} EQUIPPED`;
    state.messageTimer = 1.1;
    state.effects.push({ type: 'weapon-pickup', x: player.x, y: player.y - 120, time: .75, max: .75, color: weapon.color, label: weapon.name });
    audio.play('select');
    return true;
  }

  function startAttack(type, player = state.player) {
    if (!player || player.hurtTimer > 0 || player.state === 'defeat') return;
    if (type === 'specialAlt') {
      const move = player.hero.altSpecial;
      if (player.meter < 100 || player.action) return;
      player.action = 'specialAlt'; player.actionTime = 0; player.actionTotal = .9; player.actionHit = false; player.state = 'specialAlt';
      player.specialAltAdvanced = false; player.combo = 0; player.comboTimer = 0; player.meter = 0;
      state.effects.push({ type: 'special-alt', style: move.effect, x: player.x, y: player.y - 92, time: .82, max: .82, color: move.color, facing: player.facing });
      state.message = `${move.name}!`; state.messageTimer = .8; audio.play('special');
      return;
    }
    if (type === 'special') {
      if (player.meter < 100 || player.action) return;
      player.action = 'special'; player.actionTime = 0; player.actionTotal = .95; player.actionHit = false; player.state = 'special';
      player.combo = 0; player.comboTimer = 0;
      player.meter = 0;
      state.effects.push({ type: 'special', x: player.x + player.facing * 160, y: player.y - 105, time: .55, max: .55, color: player.hero.color });
      audio.play('special');
      return;
    }
    if (player.action) {
      if (type === 'light' && player.action === 'light' && player.combo < 4 && player.actionTime > .2 && player.actionTime < .42) {
        player.combo = clamp(player.combo + 1, 1, 4);
        player.comboTimer = .65;
        player.actionTime = 0; player.actionTotal = .42; player.actionHit = false;
        state.effects.push({ type: 'attack-trail', x: player.x, y: player.y - 106, facing: player.facing, kind: 'light', time: .24, max: .24, color: player.hero.color });
        return;
      }
      return;
    }
    player.action = type;
    player.actionTime = 0;
    player.actionTotal = type === 'heavy' ? .62 : .42;
    player.actionHit = false;
    player.combo = type === 'light' ? clamp(player.combo + 1, 1, 4) : 0;
    player.comboTimer = type === 'light' ? .65 : 0;
    player.state = type;
    state.effects.push({ type: 'attack-trail', x: player.x, y: player.y - (type === 'heavy' ? 88 : 106), facing: player.facing, kind: type, time: type === 'heavy' ? .32 : .24, max: type === 'heavy' ? .32 : .24, color: type === 'heavy' ? '#ffae42' : player.hero.color });
    if (type === 'heavy') audio.play('heavy');
  }

  function startDodge(player = state.player, slot = 0) {
    if (!player || player.dodgeTime > 0 || player.dodgeCooldown > 0 || player.hurtTimer > 0 || player.state === 'defeat') return;
    const cancelWindow = player.action === 'light' && player.combo >= 2 && player.actionTime > .16 && player.actionTime < .34;
    if (player.action && !cancelWindow) return;
    player.dodgeTime = .32;
    player.dodgeCooldown = .62;
    player.dodgeVx = player.facing * (player.hero.dodge / .32);
    player.invuln = Math.max(player.invuln, .38);
    player.state = 'dodge';
    player.action = '';
    player.maneuverWindow = cancelWindow ? .24 : 0;
    state.message = cancelWindow ? 'DODGE CANCEL · PRESS HIT' : 'RUSH STEP';
    state.messageTimer = .22;
    audio.play('dodge');
  }

  function attackWindow(player) {
    if (player.action === 'rush') return player.actionTime > .06 && player.actionTime < .26;
    if (player.action === 'light') return player.actionTime > .1 && player.actionTime < .28;
    if (player.action === 'heavy') return player.actionTime > .17 && player.actionTime < .4;
    if (player.action === 'special') return player.actionTime > .2 && player.actionTime < .78;
    if (player.action === 'specialAlt') return player.actionTime > .16 && player.actionTime < .72;
    return false;
  }

  function attackRange(player) {
    const special = player.action === 'special';
    const alt = player.action === 'specialAlt' ? player.hero.altSpecial : null;
    if (alt) return { x: player.x + player.facing * alt.reach, y: player.y - 88, radius: alt.radius, omnidirectional: Boolean(alt.omnidirectional) };
    const weaponReach = special ? 0 : player.weapon?.reach || 0;
    const rush = player.action === 'rush';
    return { x: player.x + player.facing * ((special ? 160 : rush ? 118 : player.action === 'heavy' ? 88 : 68) + weaponReach * .45), y: player.y - 88, radius: (special ? 190 : rush ? 108 : player.action === 'heavy' ? 85 : 67) + weaponReach * .55 };
  }

  function addImpact(x, y, kind, color) {
    const profiles = {
      light: { count: 10, stop: .035, size: 32 },
      heavy: { count: 17, stop: .065, size: 48 },
      special: { count: 26, stop: .09, size: 68 },
    };
    const profile = profiles[kind] || profiles.light;
    state.hitStop = Math.max(state.hitStop, profile.stop);
    state.lastImpact = { kind, x: Math.round(x), y: Math.round(y), time: state.time };
    state.effects.push({ type: 'impact', kind, x, y, time: .22, max: .22, color, size: profile.size });
    burst(x, y, color, profile.count, kind);
  }

  function hitEnemy(enemy, damage, knockback, attackKind = 'light', attacker = state.player) {
    const special = attackKind === 'special' || attackKind === 'specialAlt';
    const armoredDamage = enemy.type === 'tank' && !['heavy', 'special'].includes(attackKind) ? damage * .55 : damage;
    enemy.health -= armoredDamage;
    enemy.hurtTimer = special ? .42 : .25;
    enemy.flashTimer = attackKind === 'heavy' ? .14 : special ? .2 : .09;
    enemy.invuln = .18;
    enemy.vx = knockback;
    enemy.state = enemy.health <= 0 ? 'defeat' : 'hurt';
    enemy.target = null;
    if (enemy.type === 'thrower') enemy.attackCooldown = Math.max(enemy.attackCooldown, 1.2);
    if (enemy.health <= 0) {
      enemy.dead = true;
      enemy.deathTimer = 1.1;
      state.score += enemy.boss ? 1500 : special ? 450 : 100 + state.wave * 25;
      attacker.meter = clamp(attacker.meter + (special ? 4 : 10), 0, 100);
      state.message = enemy.boss ? 'BOSS DOWN!' : special ? `${attacker.action === 'specialAlt' ? attacker.hero.altSpecial.name : attacker.hero.specialName}!` : 'ROUGH HIT!';
      state.messageTimer = .36;
      if (enemy.boss) { state.bossDefeated = true; state.bossesDefeated += 1; }
      audio.play(enemy.boss ? 'boss-defeat' : 'enemy-defeat');
    } else {
      attacker.meter = clamp(attacker.meter + 5, 0, 100);
    }
    state.shake = special ? .22 : attackKind === 'heavy' ? .16 : .1;
    addImpact(enemy.x, enemy.y - 100, special ? 'special' : attackKind, special ? (attacker.action === 'specialAlt' ? attacker.hero.altSpecial.color : '#ffd764') : attackKind === 'heavy' ? '#ff9f43' : '#ff68d3');
    if (!special) audio.play('hit');
  }

  function damagePlayer(amount, source, player = state.player) {
    if (!player) return;
    if (player.invuln > 0 || player.hurtTimer > 0 || state.mode !== 'play') return;
    player.health = clamp(player.health - amount, 0, player.maxHealth);
    player.hurtTimer = .42;
    player.flashTimer = .16;
    player.invuln = .8;
    player.action = '';
    player.combo = 0; player.comboTimer = 0;
    player.state = player.health <= 0 ? 'defeat' : 'hurt';
    if (player.state === 'defeat') player.defeatFrameProgress = 0;
    player.vx = source.x < player.x ? 180 : -180;
    state.shake = .16;
    addImpact(player.x, player.y - 100, amount >= 14 ? 'heavy' : 'light', '#ff4f58');
    audio.play('hit');
    if (player.health <= 0) {
      state.message = 'DOWN FOR THE COUNT';
      state.messageTimer = 999;
      updateStatus('You were knocked out. Press R or tap the screen to try again.');
    }
  }

  function updatePlayer(dt, player = state.player, slot = 0) {
    if (!player) return;
    player.anim += dt * (player.state === 'idle' ? 2.8 : 6);
    if (player.state === 'defeat') player.defeatFrameProgress = Math.min(heroFrames.defeat.length - 1, (player.defeatFrameProgress || 0) + dt * 6);
    player.invuln = Math.max(0, player.invuln - dt);
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    player.flashTimer = Math.max(0, player.flashTimer - dt);
    player.dodgeCooldown = Math.max(0, player.dodgeCooldown - dt);
    if (player.action !== 'light') {
      player.comboTimer = Math.max(0, player.comboTimer - dt);
      if (player.comboTimer === 0) player.combo = 0;
    }
    if (player.hurtTimer > 0) {
      player.x = clamp(player.x + player.vx * dt, 40, WORLD_WIDTH - 100);
      player.vx *= .86;
      return;
    }
    if (player.state === 'defeat') {
      player.vx *= .9;
      return;
    }
    if (actionPressed('dodge', slot)) startDodge(player, slot);
    if (actionPressed('pickup', slot)) tryPickupWeapon(player);
    player.maneuverWindow = Math.max(0, (player.maneuverWindow || 0) - dt);
    if (player.dodgeTime > 0 && player.maneuverWindow > 0 && actionPressed('light', slot)) {
      player.action = 'rush'; player.actionTime = 0; player.actionTotal = .38; player.actionHit = false;
      player.dodgeTime = 0; player.dodgeVx = player.facing * 250; player.vx = player.dodgeVx;
      player.invuln = Math.max(player.invuln, .18); player.state = 'light'; player.combo = 4; player.comboTimer = .8;
      state.message = 'RUSH STRIKE!'; state.messageTimer = .42; audio.play('heavy');
    }
    if (player.dodgeTime > 0) {
      player.dodgeTime -= dt;
      player.x = clamp(player.x + player.dodgeVx * dt, 45, WORLD_WIDTH - 90);
      player.dodgeVx *= .88;
      if (player.gait !== 'run') player.gaitPhase = 0;
      else player.gaitPhase = (player.gaitPhase + dt * 1.8) % 1;
      player.gait = 'run';
      player.state = 'dodge';
      if (player.dodgeTime <= 0) { player.state = 'idle'; player.gait = 'idle'; player.dodgeVx = 0; }
      return;
    }
    const axis = inputAxis(slot);
    if (!player.action) {
      const movementMagnitude = Math.hypot(axis.x, axis.y);
      const nextGait = movementMagnitude >= .8 ? 'run' : movementMagnitude > .08 ? 'walk' : 'idle';
      if (nextGait === 'run' && player.gait !== 'run') player.gaitPhase = 0;
      else if (nextGait !== 'idle') player.gaitPhase = (player.gaitPhase + dt * movementMagnitude * 1.5) % 1;
      player.gait = nextGait;
      player.vx = axis.x * player.speed;
      player.vy = axis.y * player.speed * .78;
      if (Math.abs(axis.x) > .1) player.facing = axis.x > 0 ? 1 : -1;
      player.x = clamp(player.x + player.vx * dt, 45, WORLD_WIDTH - 90);
      if (axis.x > 0 && (activeEnemies().length || state.spawnQueue.length)) {
        const livingEnemies = activeEnemies();
        const furthestEnemy = livingEnemies.length
          ? Math.max(...livingEnemies.map((enemy) => enemy.x))
          : state.waveSpawnX + state.spawnIndex * 100;
        player.x = Math.min(player.x, furthestEnemy + 250);
      }
      player.y = clamp(player.y + player.vy * dt, FLOOR_TOP + 40, FLOOR_BOTTOM);
      player.state = player.gait;
    } else {
      player.vx *= .8;
      player.actionTime += dt;
      if (player.action === 'rush') player.x = clamp(player.x + player.dodgeVx * dt, 45, WORLD_WIDTH - 90);
      if (player.action === 'specialAlt' && player.hero.altSpecial.advance && !player.specialAltAdvanced && player.actionTime >= .08) {
        player.x = clamp(player.x + player.facing * player.hero.altSpecial.advance, 45, WORLD_WIDTH - 90);
        player.specialAltAdvanced = true;
      }
      if (!player.actionHit && attackWindow(player)) {
        player.actionHit = true;
        const range = attackRange(player);
        const alt = player.action === 'specialAlt' ? player.hero.altSpecial : null;
        let hitCount = 0;
        activeEnemies().forEach((enemy) => {
          const horizontal = (enemy.x - player.x) * player.facing;
          const reach = (range.x - player.x) * player.facing + range.radius;
          const inHorizontalRange = range.omnidirectional ? Math.abs(enemy.x - player.x) < range.radius : horizontal >= 0 && horizontal < reach;
          if (inHorizontalRange && Math.abs(enemy.y - player.y) < 42 && enemy.invuln <= 0) {
            const special = player.action === 'special' || Boolean(alt);
            const baseDamage = alt ? alt.damage : player.action === 'special' ? 36 : player.action === 'heavy' ? 20 : 12 + player.combo * 2;
            const damage = baseDamage * player.hero.damage * (player.weapon && !special ? player.weapon.damage : 1);
            const baseKnockback = enemy.boss ? 85 : alt ? alt.knockback : player.action === 'special' ? 290 : player.action === 'heavy' ? 180 : player.action === 'rush' || player.combo === 4 ? 340 : 120;
            const knockback = baseKnockback * (player.weapon && !special ? (player.weapon.knockback || 1) : 1);
            hitEnemy(enemy, damage, player.facing * knockback, special ? 'special' : player.action === 'rush' ? 'heavy' : player.action, player);
            hitCount += 1;
          }
        });
        if (alt?.heal) {
          const healed = players().map(target => {
            const amount = Math.min(alt.heal, target.maxHealth - target.health);
            target.health += amount;
            return amount;
          }).reduce((sum, amount) => sum + amount, 0);
          if (healed) { state.message = `${alt.name} · TEAM +${alt.heal} HP`; state.messageTimer = .9; }
        }
        if (hitCount > 0 && player.weapon && !alt && player.action !== 'special') {
          player.weapon.durability -= 1;
          if (player.weapon.durability <= 0) {
            state.message = `${player.weapon.name} BROKE`;
            state.messageTimer = .9;
            state.effects.push({ type: 'weapon-break', weaponId: player.weapon.id, x: player.x + player.facing * 52, y: player.y - 132, facing: player.facing, time: .8, max: .8 });
            player.weapon = null;
          }
        }
      }
      if (player.actionTime >= player.actionTotal) {
        player.action = '';
        player.state = 'idle';
        player.dodgeVx = 0;
        player.comboTimer = .65;
      }
    }
    if (actionPressed('light', slot)) startAttack('light', player);
    if (actionPressed('heavy', slot)) startAttack('heavy', player);
    if (actionPressed('special', slot)) startAttack('special', player);
    if (actionPressed('specialAlt', slot)) startAttack('specialAlt', player);
  }

  function updateEnemy(enemy, dt) {
    enemy.anim += dt * (enemy.state === 'walk' ? 10 : 6);
    enemy.invuln = Math.max(0, enemy.invuln - dt);
    enemy.hurtTimer = Math.max(0, enemy.hurtTimer - dt);
    enemy.flashTimer = Math.max(0, enemy.flashTimer - dt);
    if (enemy.dead) {
      enemy.deathTimer -= dt;
      enemy.vx *= .9;
      enemy.x += enemy.vx * dt;
      return;
    }
    if (enemy.hurtTimer > 0) {
      enemy.x += enemy.vx * dt;
      enemy.vx *= .84;
      return;
    }
    enemy.attackCooldown -= dt;
    const player = players().filter(p => p.health > 0).sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y))[0] || state.player;
    if (!player) return;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const attack = attackFor(enemy);
    const ranged = enemy.type === 'thrower';
    const closeEnough = enemy.type === 'tank'
      ? Math.abs(dx) < attack.range && Math.abs(dy) < 70
      : ranged
      ? Math.abs(dx) < attack.range && enemy.x > state.cameraX + 45 && enemy.x < state.cameraX + W - 45
      : Math.abs(dx) < attack.range && Math.abs(dy) < 38;
    if (enemy.state === 'windup') {
      enemy.actionTime += dt;
      if (!ranged) enemy.facing = dx < 0 ? -1 : 1;
      if (enemy.actionTime >= attack.windup) {
        enemy.state = 'attack'; enemy.actionTime = 0; enemy.actionHit = false;
        if (ranged) { launchBottle(enemy); enemy.actionHit = true; }
        if (enemy.type === 'rusher') enemy.x += enemy.facing * 18;
        if (enemy.type === 'tank') enemy.chargeY = enemy.y;
      }
      return;
    }
    if (enemy.state === 'attack') {
      enemy.actionTime += dt;
      if (enemy.type === 'tank' && enemy.actionTime <= attack.active) {
        enemy.x = clamp(enemy.x + enemy.facing * 560 * dt, 30, WORLD_WIDTH - 40);
        enemy.y = clamp(enemy.chargeY + Math.sin(enemy.actionTime * 8) * 5, FLOOR_TOP + 35, FLOOR_BOTTOM);
        const target = players().find(p => p.health > 0 && Math.abs(p.x - enemy.x) < 94 && Math.abs(p.y - enemy.y) < 50);
        if (target && !enemy.actionHit) { enemy.actionHit = true; damagePlayer(attack.damage, enemy, target); }
      } else if (!enemy.actionHit && enemy.actionTime <= attack.active) {
        enemy.actionHit = true;
        const target = players().filter(p => p.health > 0).sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y))[0];
        if (target && Math.abs(target.x - enemy.x) < attack.range && Math.abs(target.y - enemy.y) < 38) damagePlayer(attack.damage, enemy, target);
      }
      if (enemy.actionTime > attack.active + attack.recovery) {
        enemy.state = 'idle'; enemy.attackCooldown = ranged ? 2.1 : enemy.boss ? 1.35 : enemy.type === 'tank' ? 2.2 : enemy.type === 'rusher' ? .7 : 1.1; enemy.actionTime = 0;
      }
      return;
    }
    if (closeEnough && enemy.attackCooldown <= 0) {
      enemy.state = 'windup'; enemy.actionTime = 0; enemy.actionHit = false; enemy.vx = 0;
      enemy.facing = dx < 0 ? -1 : 1;
      if (ranged) enemy.target = { x: player.x, y: player.y, playerId: player.id };
      return;
    }
    // Slow retreat gives a ranged identity without endlessly kiting melee heroes.
    const xStep = ranged ? Math.abs(dx) > 390 ? Math.sign(dx) : Math.abs(dx) < 140 ? -Math.sign(dx) * .45 : 0 : Math.abs(dx) > 68 ? Math.sign(dx) : 0;
    const yStep = Math.abs(dy) > (ranged ? 70 : 26) ? Math.sign(dy) : 0;
    enemy.vx = xStep * enemy.speed;
    enemy.x = clamp(enemy.x + enemy.vx * dt, 30, WORLD_WIDTH - 40);
    enemy.y = clamp(enemy.y + yStep * enemy.speed * .6 * dt, FLOOR_TOP + 35, FLOOR_BOTTOM);
    enemy.facing = dx < 0 ? -1 : 1;
    enemy.state = Math.abs(enemy.vx) > 2 || Math.abs(yStep) > 0 ? 'walk' : 'idle';
  }

  function launchBottle(enemy) {
    if (!enemy.target || !players().some(p => p.id === enemy.target.playerId && p.health > 0)) return;
    const startX = enemy.x + enemy.facing * 48;
    const duration = clamp(Math.hypot(enemy.target.x - startX, enemy.target.y - enemy.y) / 450, .65, 1.05);
    state.projectiles.push({ startX, startY: enemy.y, x: startX, y: enemy.y,
      target: { ...enemy.target }, elapsed: 0, duration, facing: enemy.facing });
    enemy.target = null;
  }

  function updateProjectiles(dt) {
    if (!players().some(p => p.health > 0)) { state.projectiles = []; return; }
    state.projectiles = state.projectiles.filter((bottle) => {
      bottle.elapsed += dt;
      const t = clamp(bottle.elapsed / bottle.duration, 0, 1);
      bottle.x = lerp(bottle.startX, bottle.target.x, t);
      bottle.y = lerp(bottle.startY, bottle.target.y, t);
      if (t < 1) return true;
      const player = players().find(p => p.id === bottle.target.playerId) || state.player;
      const inRange = Math.abs(player.x - bottle.target.x) < 46 && Math.abs(player.y - bottle.target.y) < 26;
      const before = player.health;
      if (inRange) damagePlayer(ENEMY_ATTACKS.thrower.damage, { x: bottle.startX }, player);
      const outcome = player.health < before ? 'hit' : inRange ? 'dodged' : 'miss';
      state.lastProjectileImpact = { ...bottle.target, outcome, time: state.time };
      addImpact(bottle.target.x, bottle.target.y - 12, 'bottle', '#b8ff83');
      state.effects.push({ type: 'bottle-feedback', x: bottle.target.x, y: bottle.target.y - 55, outcome, time: .65, max: .65 });
      return false;
    });
  }

  function updateVehicles(dt) {
    const front = players().filter(p => p.health > 0).sort((a, b) => b.x - a.x)[0];
    if (!front) return;
    state.vehicleEvents.forEach((event) => {
      if (!event.launched && front.x >= event.at - 860 && front.x <= event.at + 320) {
        event.launched = true;
        state.vehicles.push({ type: event.type, x: state.cameraX + W + 245, y: FLOOR_BOTTOM - 8, speed: event.type === 'bike' ? 790 : 620, phase: 'warning', timer: .82, anim: 0, hitPlayers: [] });
        state.message = event.type === 'bike' ? 'MOTORCYCLE INBOUND · DODGE!' : 'ARMORED VAN INBOUND · DODGE!';
        state.messageTimer = .82;
      }
    });
    state.vehicles = state.vehicles.filter((vehicle) => {
      vehicle.anim += dt * (vehicle.type === 'bike' ? 14 : 9);
      if (vehicle.phase === 'warning') {
        vehicle.x = Math.max(vehicle.x, state.cameraX + W + 110);
        vehicle.timer -= dt;
        if (vehicle.timer <= 0) vehicle.phase = 'drive';
        return true;
      }
      vehicle.x -= vehicle.speed * dt;
      const halfWidth = vehicle.type === 'bike' ? 90 : 150;
      players().forEach((player) => {
        if (player.health <= 0 || vehicle.hitPlayers.includes(player.id)) return;
        if (Math.abs(player.x - vehicle.x) < halfWidth + 38 && Math.abs(player.y - vehicle.y) < 58) {
          vehicle.hitPlayers.push(player.id);
          damagePlayer(vehicle.type === 'bike' ? 17 : 24, { x: vehicle.x }, player);
          state.effects.push({ type: 'traffic-impact', x: player.x, y: player.y - 80, time: .48, max: .48, color: vehicle.type === 'bike' ? '#5de7ff' : '#ff9a4d' });
        }
      });
      return vehicle.x > state.cameraX - 360;
    });
  }

  function drawVehicles() {
    const sheet = image(VEHICLE_SHEET);
    if (!sheet) return;
    state.vehicles.forEach((vehicle) => {
      const frame = Math.floor(vehicle.anim) % 4;
      const row = vehicle.type === 'bike' ? 1 : 0;
      const width = vehicle.type === 'bike' ? 275 : 470;
      const height = vehicle.type === 'bike' ? 138 : 235;
      const x = vehicle.x - state.cameraX;
      if (vehicle.phase === 'warning') {
        ctx.save(); ctx.globalAlpha = .45 + Math.sin(state.time * 24) * .3;
        ctx.strokeStyle = vehicle.type === 'bike' ? '#5de7ff' : '#ff9a4d'; ctx.lineWidth = 4;
        ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(0, vehicle.y + 4); ctx.lineTo(W, vehicle.y + 4); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, vehicle.y + 2, width * .43, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(sheet, frame * 640, row * 320, 640, 320, x - width / 2, vehicle.y - height * 302 / 320, width, height);
      ctx.restore();
    });
  }

  function burst(x, y, color, count, kind = 'light') {
    for (let i = 0; i < count; i += 1) {
      const force = kind === 'special' ? 390 : kind === 'heavy' ? 300 : 220;
      const life = .24 + Math.random() * (kind === 'special' ? .5 : .32);
      state.particles.push({ x, y, vx: (Math.random() - .5) * force, vy: (Math.random() - .72) * force * .72, life, max: life, color, size: 2 + Math.random() * (kind === 'special' ? 8 : kind === 'heavy' ? 6 : 4), kind });
    }
  }

  function updateParticles(dt) {
    state.particles = state.particles.filter((p) => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt; return p.life > 0;
    });
    state.effects = state.effects.filter((effect) => { effect.time -= dt; return effect.time > 0; });
  }

  function updateGame(dt) {
    pollGamepad();
    updateNetwork(dt);
    if (online.role === 'guest') { updateParticles(dt); return; }
    if (state.mode === 'paused') { if (online.role === 'host') sendSnapshot(dt); return; }
    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      return;
    }
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    if (state.messageTimer > 0 && state.messageTimer < 900) state.messageTimer -= dt;
    if (state.goTimer > 0) state.goTimer -= dt;
    state.spawnTimer = Math.max(0, state.spawnTimer - dt);
    if (state.mode !== 'play') { updateParticles(dt); return; }
    updatePlayer(dt, state.player, 0);
    if (state.partner) updatePlayer(dt, state.partner, 1);
    state.enemies.forEach((enemy) => updateEnemy(enemy, dt));
    updateVehicles(dt);
    updateProjectiles(dt);
    state.enemies = state.enemies.filter((enemy) => !enemy.dead || enemy.deathTimer > 0);
    updateParticles(dt);
    if (players().every(player => player.health <= 0)) return;
    spawnQueuedEnemies();
    const living = activeEnemies().length;
    const frontPlayer = players().filter(p => p.health > 0).sort((a, b) => b.x - a.x)[0] || state.player;
    if (living === 0 && state.spawnQueue.length === 0 && state.projectiles.length === 0 && state.wave < WAVES_PER_CAMPAIGN && frontPlayer.x > state.nextWaveAt - 780 && state.goTimer <= 0) spawnWave(state.wave);
    if (living === 0 && state.spawnQueue.length === 0 && state.projectiles.length === 0 && state.wave === WAVES_PER_CAMPAIGN && frontPlayer.x > WORLD_WIDTH - 500 && state.goTimer <= 0) {
      state.mode = 'victory'; state.message = 'CITY CLEARED'; state.messageTimer = 999; touchControls.hidden = true;
      updateStatus('City cleared. Press R or tap the screen to play again.'); audio.play('victory');
    }
    const centerX = players().reduce((sum, p) => sum + p.x, 0) / Math.max(1, players().length);
    state.cameraX = clamp(lerp(state.cameraX, centerX - (portrait ? W * .32 : 370), .12), 0, WORLD_WIDTH - W);
    if (online.role === 'host') sendSnapshot(dt);
  }

  function updateNetwork(dt) {
    if (online.role === 'guest' && online.connection?.open) {
      online.sendClock += dt;
      if (online.sendClock >= 1 / 30) {
        online.sendClock = 0;
        const axis = inputAxis(1);
        online.connection.send({ type: 'input', x: axis.x, y: axis.y, actions: [...online.localActions] });
        online.localActions.clear();
      }
    }
  }

  function sendSnapshot(dt = 0) {
    if (!online.connection?.open) return;
    online.snapshotClock += dt;
    if (online.snapshotClock < 1 / 20) return;
    online.snapshotClock = 0;
    const snapshot = {};
    ['mode','player','partner','enemies','projectiles','vehicles','vehicleEvents','weaponPickups','effects','particles','cameraX','score','wave','waveLabel','goTimer','nextWaveAt','spawnTimer','spawnQueue','spawnBatchSize','spawnIndex','waveSpawnX','shake','hitStop','lastImpact','lastProjectileImpact','message','messageTimer','time','bossDefeated','bossesDefeated','level','selectedHero'].forEach(key => { snapshot[key] = state[key]; });
    online.connection.send({ type: 'snapshot', state: snapshot });
  }

  function applySnapshot(snapshot) {
    if (!snapshot || online.role !== 'guest') return;
    Object.assign(state, snapshot);
    touchControls.hidden = !isTouchCapable() || state.mode !== 'play';
    syncPortraitUi();
  }

  function setOnlineStatus(text) {
    onlineStatus.textContent = text;
  }

  function resetOnline() {
    online.connection?.close(); online.peer?.destroy();
    online.connection = null; online.peer = null; online.role = ''; online.roomId = '';
    online.remoteInput = { x: 0, y: 0, actions: new Set() }; online.localActions.clear();
    document.getElementById('online-copy').hidden = true;
    document.getElementById('online-leave').hidden = true;
    setOnlineStatus('Play together from two devices. Use keyboard or a PS4 controller.');
  }

  function wireConnection(connection, role) {
    online.connection = connection;
    connection.on('open', () => {
      if (role === 'guest') connection.send({ type: 'hello', hero: Number(onlineHero.value) || 0 });
      canvas.focus({ preventScroll: true });
      document.getElementById('online-leave').hidden = false;
      setOnlineStatus(role === 'host' ? 'Player 2 joined. Fight together!' : 'Connected. The host is starting the fight…');
    });
    connection.on('data', data => {
      if (data?.type === 'hello' && role === 'host') {
        online.partnerHero = clamp(Number(data.hero) || 0, 0, HEROES.length - 1);
        beginRun();
        setOnlineStatus('Player 2 joined. Use arrows + J/K/L; your partner uses WASD + J/K/L.');
      } else if (data?.type === 'input' && role === 'host') {
        online.remoteInput = { x: clamp(Number(data.x) || 0, -1, 1), y: clamp(Number(data.y) || 0, -1, 1), actions: new Set(data.actions || []) };
      } else if (data?.type === 'pause' && role === 'host') {
        setPaused(state.mode !== 'paused');
      } else if (data?.type === 'snapshot' && role === 'guest') applySnapshot(data.state);
    });
    connection.on('close', () => { if (online.connection === connection) { online.connection = null; setOnlineStatus('Partner disconnected. You can host or join again.'); } });
    connection.on('error', error => setOnlineStatus(`Connection error: ${error.message || 'try reconnecting'}`));
  }

  function makePeer() {
    if (!window.Peer) { setOnlineStatus('Online connection library failed to load.'); return null; }
    const peer = new Peer(undefined, { debug: 1 });
    online.peer = peer;
    peer.on('error', error => setOnlineStatus(`Connection error: ${error.type || error.message}`));
    return peer;
  }

  HEROES.forEach((hero, index) => {
    const option = document.createElement('option'); option.value = String(index); option.textContent = hero.name; onlineHero.append(option);
  });
  onlineToggle.addEventListener('click', () => {
    onlinePanel.hidden = !onlinePanel.hidden;
    onlineToggle.setAttribute('aria-expanded', String(!onlinePanel.hidden));
    document.body.classList.toggle('online-menu-open', state.mode === 'menu' && !onlinePanel.hidden);
  });
  document.getElementById('online-host').addEventListener('click', () => {
    resetOnline();
    const peer = makePeer(); if (!peer) return;
    state.selectedHero = Number(onlineHero.value) || 0;
    online.role = 'host';
    setOnlineStatus('Creating a room… keep this page open.');
    peer.on('open', id => {
      online.roomId = id;
      onlinePanel.querySelector('#online-room').value = id;
      document.getElementById('online-copy').hidden = false;
      setOnlineStatus(`Room ready. Share code ${id} with your partner.`);
    });
    peer.on('connection', connection => wireConnection(connection, 'host'));
  });
  document.getElementById('online-join').addEventListener('click', () => {
    resetOnline();
    const room = onlineRoom.value.trim();
    if (!room) { setOnlineStatus('Enter the room code from the host.'); return; }
    const peer = makePeer(); if (!peer) return;
    online.role = 'guest';
    state.selectedHero = Number(onlineHero.value) || 0;
    setOnlineStatus('Connecting to the signaling service…');
    peer.on('open', () => {
      setOnlineStatus('Joining room…');
      wireConnection(peer.connect(room, { reliable: true }), 'guest');
    });
  });
  document.getElementById('online-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(online.roomId); setOnlineStatus('Room code copied. Send it to your partner.'); }
    catch { onlineRoom.select(); setOnlineStatus('Copy failed. Select and copy the room code above.'); }
  });
  document.getElementById('online-leave').addEventListener('click', () => { resetOnline(); beginRun(); });

  function drawPlayer(player) {
    if (!player) return;
    const hero = player.hero || HEROES[player.heroIndex ?? state.selectedHero];
    const animationState = player.state === 'specialAlt' ? hero.altSpecial.animation : player.state === 'light' ? 'punch' : player.state === 'heavy' ? 'kick' : player.state === 'dodge' ? 'run' : player.state;
    let frames = heroFrames[animationState] || heroFrames.idle;
    if (animationState === 'run') frames = window.RoughSprites.heroRunFrames?.[hero.name.toLowerCase()] || frames;
    let sheet = image(hero.base);
    if (player.state === 'special') { frames = specialFrames; sheet = image(hero.special); }
    const alpha = player.invuln > 0 && player.hurtTimer <= 0 && Math.floor(player.invuln * 18) % 2 === 0 ? .42 : 1;
    const action = ['light', 'heavy', 'special', 'specialAlt'].includes(player.state);
    const progress = animationState === 'defeat' ? (player.defeatFrameProgress || 0) : action ? (player.actionTime / Math.max(.001, player.actionTotal)) * (frames.length - .001) : ['walk','run'].includes(animationState) ? player.gaitPhase * frames.length : player.anim;
    const weaponSheet = player.weapon ? image(hero.weaponPoses) : null;
    const weaponPoseSet = window.RoughWeaponFrames?.[hero.name.toLowerCase()];
    const weaponAction = player.weapon && ['light','heavy'].includes(player.state);
    const weaponReady = player.weapon && player.state === 'idle';
    const actionProgress=player.actionTime/Math.max(.01,player.actionTotal);
    const weaponPoseIndex=weaponAction?(actionProgress<.14?0:actionProgress<.28?1:actionProgress<.68?2:3):0;
    const weaponPose = weaponAction || weaponReady ? weaponPoseSet?.frames?.[weaponPoseIndex] : null;
    const spriteX = player.x - state.cameraX, baseline = player.y + 12 * 245 / 256, spriteHeight = 245;
    ctx.save();
    if (player.flashTimer > 0) { ctx.filter = 'brightness(3.6) saturate(0)'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 18; }
    if (weaponPose && weaponSheet) drawSprite(weaponSheet,weaponPose,spriteX,baseline,spriteHeight,player.facing,alpha);
    else drawAnimatedSprite(sheet,frames,progress,spriteX,baseline,spriteHeight,player.facing,alpha,!action&&animationState!=='defeat');
    if (player.weapon && ['idle','walk','run','dodge','light','heavy'].includes(player.state)) {
      const weaponImage=image(WEAPON_SHEET);
      if(weaponImage){
        const grip=weaponPose?.grip||{x:270,y:91};
        const angle=weaponPose?.angle??-.86,scale=spriteHeight/192;
        const gripX=spriteX+player.facing*(grip.x-240)*scale;
        const gripY=baseline-spriteHeight+grip.y*scale;
        ctx.translate(gripX,gripY);ctx.scale(player.facing,1);ctx.rotate(angle);ctx.globalAlpha=alpha;
        drawWeaponArt(player.weapon,weaponImage,-player.weapon.artWidth*player.weapon.grip,-player.weapon.artHeight/2,player.weapon.artWidth,player.weapon.artHeight);
      }
    }
    ctx.restore();
  }

  function drawEnemy(enemy) {
    const ranged = enemy.type === 'thrower';
    const clips = ranged ? throwerFrames : enemyFrames;
    const frameSet = enemy.dead ? clips.defeat : clips[enemy.state] || clips.idle;
    const alpha = enemy.dead ? clamp(enemy.deathTimer * 2, 0, 1) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    const height = enemy.boss ? 290 : enemy.type === 'tank' || enemy.type === 'bruiser' || ranged ? 250 : 205;
    if (enemy.state === 'windup') {
      const attack = attackFor(enemy);
      const charge = clamp(enemy.actionTime / attack.windup, 0, 1);
      const screenX = enemy.x - state.cameraX;
      ctx.save();
      ctx.globalAlpha = .24 + charge * .5;
      ctx.strokeStyle = attack.color;
      ctx.fillStyle = `${attack.color}33`;
      ctx.lineWidth = enemy.boss ? 7 : 4;
      if (ranged && enemy.target) {
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(screenX, enemy.y); ctx.lineTo(enemy.target.x - state.cameraX, enemy.target.y); ctx.stroke();
        ctx.setLineDash([]);
        drawBottleTarget(enemy.target, charge);
      } else if (enemy.type === 'tank') {
        ctx.setLineDash([16, 12]); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(screenX, enemy.y - 8); ctx.lineTo(screenX + enemy.facing * attack.range, enemy.y - 8); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.ellipse(screenX + enemy.facing * attack.range * .5, enemy.y - 3, attack.range * .5, 24, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.ellipse(screenX + enemy.facing * attack.range * .45, enemy.y - 3, attack.range * .62, 18 + charge * 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = .72 + Math.sin(state.time * 24) * .22;
      drawText(attack.label, screenX, enemy.y - height - (enemy.boss ? 54 : 24), ranged ? 20 : enemy.boss ? 18 : 13, attack.color, 'center');
      ctx.restore();
    }
    if (enemy.boss) {
      ctx.save();
      ctx.globalAlpha = .22 + Math.sin(state.time * 5) * .08;
      ctx.fillStyle = BOSS_ATTACKS[enemy.bossLevel].color;
      ctx.beginPath(); ctx.arc(enemy.x - state.cameraX, enemy.y - 125, 78, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
      const attackTotal = attackFor(enemy).active + attackFor(enemy).recovery;
    const progress = enemy.dead ? (1 - enemy.deathTimer) * (frameSet.length - .001) : enemy.state === 'attack' ? (enemy.actionTime / attackTotal) * (frameSet.length - .001) : ranged && enemy.state === 'windup' ? enemy.actionTime / ENEMY_ATTACKS.thrower.windup * (frameSet.length - .001) : enemy.anim;
    if (enemy.flashTimer > 0) { ctx.filter = 'brightness(4) saturate(0)'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 20; }
    if (ranged) {
      const looping = !enemy.dead && !['attack', 'windup'].includes(enemy.state);
      const index = looping ? Math.floor(Math.max(0, progress)) % frameSet.length : Math.floor(clamp(progress, 0, frameSet.length - 1));
      drawSprite(image(enemy.sheet), frameSet[index], enemy.x - state.cameraX, enemy.y + 20 * height / 320, height, enemy.facing);
    } else {
      drawAnimatedSprite(image(enemy.sheet), frameSet, progress, enemy.x - state.cameraX, enemy.y, height, enemy.facing, 1, !enemy.dead && enemy.state !== 'attack');
    }
    if (!enemy.dead && enemy.type === 'tank') {
      const sx = enemy.x - state.cameraX, sy = enemy.y - 132;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(enemy.facing, 1);
      ctx.fillStyle = '#56302d'; ctx.strokeStyle = '#ff9a4d'; ctx.lineWidth = 3;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(side * 28, -10); ctx.lineTo(side * 58, -20); ctx.lineTo(side * 72, 1); ctx.lineTo(side * 54, 20); ctx.lineTo(side * 30, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(31, 2); ctx.lineTo(0, 18); ctx.lineTo(-31, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (!enemy.dead && enemy.boss) drawText(LEVELS[enemy.bossLevel].boss, enemy.x - state.cameraX, enemy.y - 320, 17, BOSS_ATTACKS[enemy.bossLevel].color, 'center');
    ctx.restore();
    if (!enemy.dead && enemy.health < enemy.maxHealth) {
      const barW = enemy.boss ? 150 : enemy.type === 'tank' ? 94 : enemy.type === 'bruiser' ? 74 : 58;
      const barY = enemy.boss ? enemy.y - 302 : enemy.y - 218;
      ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(enemy.x - state.cameraX - barW / 2, barY, barW, enemy.boss ? 10 : 7);
      ctx.fillStyle = enemy.boss ? BOSS_ATTACKS[enemy.bossLevel].color : enemy.type === 'tank' ? '#ff7748' : enemy.type === 'bruiser' ? '#ffbf3c' : '#ff5d7d'; ctx.fillRect(enemy.x - state.cameraX - barW / 2, barY, barW * clamp(enemy.health / enemy.maxHealth, 0, 1), enemy.boss ? 10 : 7);
      if (enemy.type === 'tank') drawText('ARMORED', enemy.x - state.cameraX, barY - 8, 10, '#ff9a4d', 'center');
    }
  }

  function drawBottleTarget(target, charge) {
    const x = target.x - state.cameraX;
    ctx.save(); ctx.globalAlpha = .85;
    ctx.fillStyle = 'rgba(167,255,103,.16)'; ctx.strokeStyle = '#a7ff67'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, target.y, 46, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, target.y, 52, 31, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.02, charge)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, target.y); ctx.lineTo(x + 8, target.y); ctx.moveTo(x, target.y - 8); ctx.lineTo(x, target.y + 8); ctx.stroke();
    // An elevated beacon stays visible above the existing touch pad.
    ctx.fillStyle = '#182817'; ctx.strokeStyle = '#a7ff67'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, target.y - 107); ctx.lineTo(x + 19, target.y - 78); ctx.lineTo(x - 19, target.y - 78); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawText('!', x, target.y - 90, 23, '#ffffff', 'center');
    ctx.restore();
  }

  function drawProjectiles() {
    state.projectiles.forEach((bottle) => {
      const t = clamp(bottle.elapsed / bottle.duration, 0, 1);
      drawBottleTarget(bottle.target, t);
      const z = (1 - t) * 150 + Math.sin(t * Math.PI) * 95;
      ctx.save(); ctx.shadowColor = '#a7ff67'; ctx.shadowBlur = 12;
      // Discrete authored rotation poses remain crisp; no ghosted frame blend.
      drawSprite(image(THROWER_SHEET), frameFor(throwerFrames.bottle, Math.floor(t * 12)), bottle.x - state.cameraX, bottle.y - z + 64, 128, bottle.facing);
      ctx.restore();
    });
  }

  function drawParticles() {
    state.particles.forEach((p) => {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - state.cameraX, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  function drawHud() {
    if (!state.player) return;
    const player = state.player;
    const hero = HEROES[state.selectedHero];
    drawPanel(22, 18, 355, 84, '#a8afc5', 'rgba(7,7,21,.82)');
    ctx.fillStyle = hero.color; ctx.fillRect(40, 35, 52, 52);
    drawSprite(image(hero.base), heroFrames.idle[0], 66, 85, 62, 1, 1);
    drawText(hero.name, 106, 36, 20, hero.color);
    drawText('HP', 106, 58, 13, '#b6b4ca');
    drawPanel(132, 48, 218, 18, '#798196', 'rgba(0,0,0,.75)');
    ctx.fillStyle = player.health > 35 ? '#42e56a' : '#ff3d49'; ctx.fillRect(138, 54, 206 * clamp(player.health / player.maxHealth, 0, 1), 6);
    drawText('SP', 106, 78, 13, '#b6b4ca');
    drawPanel(132, 68, 218, 18, '#798196', 'rgba(0,0,0,.75)');
    ctx.fillStyle = '#ffc82f'; ctx.fillRect(138, 74, 206 * clamp(player.meter / player.maxMeter, 0, 1), 6);
    drawPanel(1038, 18, 220, 84, '#a8afc5', 'rgba(7,7,21,.82)');
    drawText(state.waveLabel, 1054, 39, 15, '#ff71da');
    drawText(player.weapon ? `${player.weapon.name} · ${player.weapon.durability}` : 'NO WEAPON', 1054, 57, 12, player.weapon?.color || '#aaa4c0');
    drawText(String(state.score).padStart(6, '0'), 1242, 71, 25, '#fff', 'right');
    drawText('SCORE', 1054, 74, 12, '#b6b4ca');
    if (state.partner) {
      const partner = state.partner;
      const secondHero = partner.hero || HEROES[partner.heroIndex];
      drawPanel(22, 110, 355, 68, '#8d81b7', 'rgba(7,7,21,.78)');
      drawText('P2', 40, 133, 13, '#d6b7ff');
      drawText(secondHero.name, 76, 137, 18, secondHero.color);
      drawText('HP', 76, 160, 12, '#b6b4ca');
      drawPanel(102, 148, 248, 16, '#798196', 'rgba(0,0,0,.75)');
      ctx.fillStyle = partner.health > 35 ? '#42e56a' : '#ff3d49'; ctx.fillRect(108, 153, 236 * clamp(partner.health / partner.maxHealth, 0, 1), 6);
      if (online.role === 'host') drawText('REMOTE PLAYER', 390, 36, 12, '#d6b7ff');
    }
    if (player.combo > 1 && player.comboTimer > 0) drawText(`${player.combo} HIT${player.combo === 4 ? ' FINISHER' : ' COMBO'}`, 640, 136, 21, player.combo === 4 ? '#ff9a4d' : '#ffd455', 'center');
  }

  function drawGoSignal() {
    if (state.goTimer <= 0) return;
    const pulse = .78 + Math.sin(state.time * 14) * .14;
    ctx.save();
    ctx.globalAlpha = clamp(state.goTimer / .5, 0, 1) * pulse;
    ctx.translate(W / 2, 196);
    ctx.shadowColor = '#ff352c'; ctx.shadowBlur = 25;
    ctx.fillStyle = '#f73d2c';
    ctx.beginPath(); ctx.moveTo(-170, -38); ctx.lineTo(58, -38); ctx.lineTo(58, -92); ctx.lineTo(176, 0); ctx.lineTo(58, 92); ctx.lineTo(58, 38); ctx.lineTo(-170, 38); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff3ad'; ctx.lineWidth = 5; ctx.stroke();
    drawText('GO!', 0, 2, 51, '#ffe24d', 'center', '900 51px Impact');
    ctx.restore();
  }

  function drawStage() {
    drawBackground();
    state.weaponPickups.filter(pickup => pickup.available).forEach(drawWeaponPickup);
    const things = [...activeEnemies(), ...state.enemies.filter((enemy) => enemy.dead), ...players().map(player => ({ ...player, isPlayer: true, playerRef: player }))].filter(Boolean).sort((a, b) => a.y - b.y);
    things.forEach((thing) => {
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      ctx.beginPath(); ctx.ellipse(thing.x - state.cameraX, thing.y + 3, thing.isPlayer ? 35 : 31, 9, 0, 0, Math.PI * 2); ctx.fill();
      if (thing.isPlayer) drawPlayer(thing.playerRef); else drawEnemy(thing);
    });
    drawVehicles();
    drawProjectiles();
    state.effects.forEach((effect) => {
      if (effect.type === 'bottle-feedback') {
        ctx.save(); ctx.globalAlpha = effect.time / effect.max;
        drawText(effect.outcome === 'hit' ? 'BOTTLE HIT!' : effect.outcome === 'dodged' ? 'DODGED!' : 'GLASS BREAK', effect.x - state.cameraX, effect.y - (1 - effect.time / effect.max) * 20, 22, effect.outcome === 'hit' ? '#ff727a' : '#b8ff83', 'center');
        ctx.restore(); return;
      }
      if (effect.type === 'weapon-pickup') {
        ctx.save(); ctx.globalAlpha = clamp(effect.time / effect.max, 0, 1);
        drawText(effect.label, effect.x - state.cameraX, effect.y - (1 - effect.time / effect.max) * 30, 20, effect.color, 'center');
        ctx.restore(); return;
      }
      if (effect.type === 'weapon-break') {
        const weapon = WEAPONS.find(item => item.id === effect.weaponId);
        const sprite = image(BROKEN_WEAPON_SHEET);
        const progress = 1 - effect.time / effect.max;
        if (weapon) {
          ctx.save(); ctx.globalAlpha = effect.time / effect.max;
          ctx.translate(effect.x - state.cameraX, effect.y - progress * 34);
          ctx.scale(effect.facing, 1);
          ctx.rotate(progress * .34);
          drawWeaponArt(weapon, sprite, -62, -16, 124, 32, true);
          ctx.restore();
        }
        return;
      }
      if (effect.type === 'traffic-impact') {
        const progress = 1 - effect.time / effect.max;
        ctx.save(); ctx.globalAlpha = effect.time / effect.max;
        ctx.strokeStyle = effect.color; ctx.lineWidth = 7; ctx.shadowColor = effect.color; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(effect.x - state.cameraX, effect.y, 24 + progress * 50, 0, Math.PI * 2); ctx.stroke();
        drawText('TRAFFIC HIT', effect.x - state.cameraX, effect.y - 52 - progress * 20, 16, effect.color, 'center');
        ctx.restore(); return;
      }
      if (effect.type === 'attack-trail') {
        const progress = 1 - effect.time / effect.max;
        ctx.save(); ctx.globalAlpha = Math.sin(progress * Math.PI) * .9;
        ctx.translate(effect.x - state.cameraX, effect.y); ctx.scale(effect.facing || 1, 1);
        ctx.strokeStyle = effect.color; ctx.lineCap = 'round'; ctx.shadowColor = effect.color; ctx.shadowBlur = 15;
        ctx.lineWidth = effect.kind === 'heavy' ? 7 : 5;
        const reach = effect.kind === 'heavy' ? 64 : 52;
        ctx.beginPath(); ctx.ellipse(26 + progress * reach, 0, effect.kind === 'heavy' ? 48 : 37, effect.kind === 'heavy' ? 26 : 20, -.24, -1.12, .72); ctx.stroke();
        ctx.globalAlpha *= .62; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(30 + progress * reach, -4, effect.kind === 'heavy' ? 39 : 29, effect.kind === 'heavy' ? 19 : 14, -.24, -1.04, .64); ctx.stroke();
        ctx.restore(); return;
      }
      if (effect.type === 'impact') {
        const progress = 1 - effect.time / effect.max;
        ctx.save();
        ctx.globalAlpha = effect.time / effect.max;
        ctx.strokeStyle = effect.color; ctx.lineWidth = effect.kind === 'special' ? 8 : effect.kind === 'heavy' ? 6 : 4;
        ctx.shadowColor = effect.color; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(effect.x - state.cameraX, effect.y, effect.size * (.35 + progress), 0, Math.PI * 2); ctx.stroke();
        const rays = effect.kind === 'special' ? 10 : effect.kind === 'heavy' ? 8 : 6;
        for (let i = 0; i < rays; i += 1) {
          const angle = i / rays * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(effect.x - state.cameraX + Math.cos(angle) * effect.size * .35, effect.y + Math.sin(angle) * effect.size * .35);
          ctx.lineTo(effect.x - state.cameraX + Math.cos(angle) * effect.size * (1 + progress * .5), effect.y + Math.sin(angle) * effect.size * (1 + progress * .5));
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      if (effect.type === 'special-alt') {
        const progress = 1 - effect.time / effect.max, fade = Math.sin(progress * Math.PI);
        const x = effect.x - state.cameraX, y = effect.y;
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.strokeStyle = effect.color; ctx.fillStyle = effect.color;
        ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = effect.color; ctx.shadowBlur = 18;
        if (effect.style === 'dash' || effect.style === 'neon' || effect.style === 'bulldoze') {
          ctx.scale(effect.facing, 1);
          const trails = effect.style === 'bulldoze' ? 3 : 5;
          for (let i = 0; i < trails; i += 1) {
            const offset = (i - (trails - 1) / 2) * (effect.style === 'bulldoze' ? 20 : 14);
            const reach = 58 + progress * (effect.style === 'neon' ? 185 : effect.style === 'bulldoze' ? 142 : 120) - i * 10;
            ctx.beginPath();
            if (effect.style === 'neon') { ctx.moveTo(16, offset); ctx.lineTo(reach * .35, offset - 13); ctx.lineTo(reach * .68, offset + 10); ctx.lineTo(reach, offset - 3); }
            else if (effect.style === 'bulldoze') { ctx.moveTo(4, offset); ctx.lineTo(reach, offset); ctx.lineTo(reach - 18, offset - 9); }
            else { ctx.moveTo(10, offset); ctx.lineTo(reach, offset); }
            ctx.globalAlpha = fade * (1 - i * .12); ctx.stroke();
          }
        } else if (effect.style === 'breaker') {
          const radius = 34 + progress * 58;
          ctx.beginPath(); ctx.arc(40, -6, radius, -.82, .82); ctx.stroke();
          for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(45, -6); ctx.lineTo(45 + Math.cos(i * .34) * radius, -6 + Math.sin(i * .34) * radius); ctx.stroke(); }
        } else if (effect.style === 'guardian') {
          const radius = 42 + progress * 32;
          ctx.beginPath(); ctx.arc(0, 0, radius, Math.PI * .72, Math.PI * 2.28); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -radius); ctx.quadraticCurveTo(radius * 1.25, -radius * .8, radius * .72, radius * .62); ctx.quadraticCurveTo(0, radius * 1.35, -radius * .72, radius * .62); ctx.quadraticCurveTo(-radius * 1.25, -radius * .8, 0, -radius); ctx.stroke();
          ctx.font = '900 24px system-ui'; ctx.fillText('+', -7, 9);
        } else if (effect.style === 'sweep') {
          const radius = 42 + progress * 116;
          for (const direction of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 4, radius, direction < 0 ? Math.PI * .96 : Math.PI * .04, direction < 0 ? Math.PI * 1.58 : Math.PI * .96, direction < 0); ctx.stroke(); }
        } else if (effect.style === 'slam') {
          ctx.scale(1, .45);
          for (let ring = 0; ring < 4; ring += 1) { ctx.beginPath(); ctx.ellipse(0, 92, 22 + progress * 112 + ring * 18, 18 + progress * 14, 0, 0, Math.PI * 2); ctx.stroke(); }
        }
        ctx.restore(); return;
      }
      if (effect.type !== 'special') return;
      const progress = 1 - effect.time / effect.max;
      ctx.save(); ctx.globalAlpha = effect.time / effect.max;
      ctx.strokeStyle = effect.color || '#ffc7ef'; ctx.lineWidth = 7; ctx.shadowColor = effect.color || '#ff51c7'; ctx.shadowBlur = 18;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath(); ctx.arc(effect.x - state.cameraX + progress * 120, effect.y, 25 + i * 14, -0.9, 0.9); ctx.stroke();
      }
      ctx.restore();
    });
    drawParticles();
    if (!portrait) drawHud();
    drawGoSignal();
    if (state.messageTimer > 0 && state.goTimer <= 0) {
      const alpha = clamp(Math.min(state.messageTimer * 2, 1), 0, 1);
      ctx.globalAlpha = alpha;
      drawText(state.message, W / 2, 175, 22, '#ffe462', 'center');
      ctx.globalAlpha = 1;
    }
  }

  function drawWeaponPickup(pickup) {
    const weapon = WEAPONS.find(item => item.id === pickup.weaponId);
    const sprite = image(WEAPON_SHEET);
    if (!weapon) return;
    const x = pickup.x - state.cameraX;
    const pulse = .75 + Math.sin(state.time * 5 + pickup.x) * .12;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = `${weapon.color}22`;
    ctx.strokeStyle = weapon.color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, pickup.y + 1, 45, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowColor = weapon.color; ctx.shadowBlur = 18;
    drawWeaponArt(weapon, sprite, x - 42, pickup.y - 46, 84, 28);
    ctx.shadowBlur = 0;
    drawText(weapon.name, x, pickup.y - 60, 12, weapon.color, 'center');
    if (state.player && Math.abs(state.player.x - pickup.x) < 96 && Math.abs(state.player.y - pickup.y) < 54) {
      drawText('E / TAP TO PICK UP', x, pickup.y - 80, 13, '#fff', 'center');
    }
    ctx.restore();
  }

  function heroCardLayout() {
    const compact = HEROES.length > 5;
    const cardW = compact ? 158 : 206;
    const gap = compact ? 14 : 18;
    const total = HEROES.length * cardW + (HEROES.length - 1) * gap;
    return { cardW, gap, startX: (W - total) / 2, compact };
  }

  function highlightHero(index) {
    const next = (index + HEROES.length) % HEROES.length;
    if (next === state.selectedHero) return;
    state.selectedHero = next;
    state.selectionAnimationStartedAt = state.time;
  }

  function enterCharacterSelect() {
    if (online.role) resetOnline();
    onlinePanel.hidden = true;
    onlineToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('online-menu-open');
    mainMenuPage = 'home';
    state.player = null;
    state.mode = 'select';
    state.selectionAnimationStartedAt = state.time;
    updateStatus('Character select. Choose a hero to start.');
    syncPortraitUi();
  }

  function returnToMainMenu() {
    if (online.role) resetOnline();
    onlinePanel.hidden = true;
    onlineToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('online-menu-open');
    mainMenuPage = 'home';
    state.mode = 'menu';
    state.player = null;
    updateStatus('Main menu. Choose single player, online co-op, or settings.');
    syncPortraitUi();
  }

  function drawSelect() {
    drawBackground();
    ctx.fillStyle = 'rgba(8,4,24,.83)'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ef3dce'; ctx.lineWidth = 3; ctx.strokeRect(18, 18, W - 36, H - 36);
    drawText('ROADS OF ROUGH', W / 2, 74, 54, '#ff62dc', 'center', '900 54px Impact');
    drawText('A CITY STREET BRAWL', W / 2, 116, 17, '#ffe45d', 'center');
    drawText('CHOOSE YOUR ROUGH ONE', W / 2, 168, 20, '#e9e6f8', 'center');
    const { cardW, gap, startX, compact } = heroCardLayout();
    HEROES.forEach((hero, index) => {
      const x = startX + index * (cardW + gap);
      const selected = index === state.selectedHero;
      const cardTop = compact ? 220 : 215;
      drawPanel(x, cardTop, cardW, 306, selected ? hero.color : '#53536f', selected ? 'rgba(36,12,50,.95)' : 'rgba(12,10,28,.88)');
      if (selected) { ctx.strokeStyle = hero.color; ctx.lineWidth = 2; ctx.strokeRect(x - 4, cardTop - 6, cardW + 8, 318); }
      const previewX = x + (compact ? cardW * .72 : cardW / 2), previewHeight = compact ? 178 : 225;
      if (selected) {
        const elapsed = Math.max(0, state.time - state.selectionAnimationStartedAt), celebrationDuration = .8, thumbsUpDuration = .55;
        if (elapsed < celebrationDuration) {
          drawAnimatedSprite(image(hero.base), heroFrames.victory, elapsed * heroFrames.victory.length / celebrationDuration, previewX, 452, previewHeight, 1, 1, false);
        } else if (elapsed < celebrationDuration + thumbsUpDuration) {
          drawSprite(image(hero.base), heroFrames.thumbsUp[0], previewX, 452, previewHeight, 1, 1);
        } else {
          drawAnimatedSprite(image(hero.base), heroFrames.idle, (elapsed - celebrationDuration - thumbsUpDuration) * 2.8, previewX, 452, previewHeight, 1, 1, true);
        }
      } else drawSprite(image(hero.base), heroFrames.idle[0], previewX, 452, previewHeight, 1, 1);
      const face = image(hero.portrait);
      if (face) {
        const portraitSize = compact ? 78 : 90, portraitX = x + 8, portraitY = cardTop + 19;
        ctx.save(); ctx.beginPath(); ctx.arc(portraitX + portraitSize / 2, portraitY + portraitSize / 2, portraitSize / 2, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(face, portraitX, portraitY, portraitSize, portraitSize); ctx.restore();
        ctx.strokeStyle = selected ? hero.color : 'rgba(255,255,255,.78)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(portraitX + portraitSize / 2, portraitY + portraitSize / 2, portraitSize / 2, 0, Math.PI * 2); ctx.stroke();
      }
      drawText(hero.name, x + cardW / 2, 465, compact ? 15 : 18, selected ? hero.color : '#f7edf9', 'center');
      drawText(hero.role, x + cardW / 2, 486, compact ? 9 : 11, selected ? '#ffe45d' : '#aaa4c0', 'center');
    });
    drawText('CHOOSE YOUR ROUGH ONE', W / 2, 545, 14, '#a8a2bf', 'center');
    drawText('← → / A D TO CHOOSE    ENTER / SPACE TO START', W / 2, 594, 17, '#fff', 'center');
    drawText('J / X 4-HIT FINISHER · DODGE + HIT = RUSH STRIKE · K / C KICK · E PICKUP · L / V SPECIAL · U / N ALT', W / 2, 625, 12, '#bcb5d7', 'center');
    drawText('GAMEPAD: A/X HIT · B/Y KICK · LB OR RB SPECIAL · LB+RB ALT · LT DODGE · START PAUSE', W / 2, 667, 12, '#ff65d8', 'center');
  }

  function drawOverlay(title, subtitle, color) {
    ctx.fillStyle = 'rgba(4,3,16,.7)'; ctx.fillRect(0, 0, W, H);
    drawPanel(330, 210, 620, 250, color, 'rgba(11,8,30,.94)');
    drawText(title, W / 2, 278, 48, color, 'center', '900 48px Impact');
    drawText(subtitle, W / 2, 330, 19, '#f9edf8', 'center');
    drawText(`SCORE  ${String(state.score).padStart(6, '0')}`, W / 2, 374, 22, '#ffd65b', 'center');
    drawText(state.mode === 'paused' ? 'P / START OR TAP TO RESUME · R TO RESTART' : 'PRESS R OR TAP TO RESTART', W / 2, 422, 15, '#fff', 'center');
  }

  function render() {
    syncMainMenuUi();
    syncPortraitUi();
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - .5) * 12 * state.shake / .2, (Math.random() - .5) * 8 * state.shake / .2);
    if (!assets.ready) {
      ctx.fillStyle = '#09091b'; ctx.fillRect(0, 0, W, H);
      drawText('LOADING THE STREET…', W / 2, H / 2, 26, '#ff65d8', 'center');
    } else if (state.mode === 'menu') drawBackground();
    else if (state.mode === 'select') { if (portrait) drawBackground(); else drawSelect(); }
    else if (state.mode === 'play' || state.mode === 'paused') {
      drawStage();
      if (state.mode === 'paused' && !portrait) drawOverlay('PAUSED', 'The street waits.', '#62e8ff');
    } else if (state.mode === 'victory') {
      drawStage(); if (!portrait) drawOverlay('CITY CLEARED', `${LEVELS.length} districts. ${LEVELS.length} bosses. The streets are yours.`, '#ffd65b');
    }
    ctx.restore();
  }

  function isInteractiveTarget(target) {
    return target instanceof Element && Boolean(target.closest('button, input, select, textarea, a, [contenteditable="true"]'));
  }

  function clearInput() {
    keys.clear();
    heldActions.clear();
    pressedActions.clear();
    pressedActionsByPlayer[1].clear(); heldActionsByPlayer[1].clear();
    for (let slot = 0; slot < 2; slot += 1) for (const action of ['light', 'heavy', 'special', 'specialAlt', 'dodge', 'pickup']) state[`last${slot}:${action}`] = false;
    touchControls.querySelectorAll('.is-held').forEach((button) => button.classList.remove('is-held'));
  }

  function setPaused(paused) {
    if (state.mode !== 'play' && state.mode !== 'paused') return;
    clearInput();
    state.mode = paused ? 'paused' : 'play';
    syncPortraitUi();
    updateStatus(paused ? 'Paused. Press P, gamepad Start, or tap the game to resume.' : 'Back in the fight.');
  }

  function suspendInput() {
    inputSuspended = true;
    clearInput();
    setPaused(true);
    audio.collapse();
  }

  function restartFromInput() {
    if (state.mode === 'select' || state.player) beginRun();
  }

  function beginFromInput() {
    if (state.mode === 'select') beginRun();
    else if (state.mode === 'victory' || (state.mode === 'play' && state.player.health <= 0)) beginRun();
    else if (state.mode === 'paused') setPaused(false);
  }

  function handleKeyDown(event) {
    if (inputSuspended || document.hidden || isInteractiveTarget(event.target)) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(event.key) || ['w', 'a', 's', 'd', 'j', 'x', 'k', 'c', 'l', 'v', 'b', 'e', 'p', 'r', 'f'].includes(key)) event.preventDefault();
    if (event.repeat && ['f', 'r', 'p', 'Enter', ' '].includes(key)) return;
    if (key === 'f') { toggleFullscreen(); return; }
    if (key === 'Escape' && document.fullscreenElement) { document.exitFullscreen(); return; }
    if (key === 'Escape' && document.body.classList.contains('online-menu-open')) { returnToMainMenu(); return; }
    if (key === 'Escape' && state.mode === 'select') { returnToMainMenu(); return; }
    if (key === 'Escape' && state.mode === 'menu' && mainMenuPage === 'settings') { mainMenuPage = 'home'; syncMainMenuUi(); return; }
    if (key === 'r') { restartFromInput(); return; }
    if (key === 'p' && (state.mode === 'play' || state.mode === 'paused')) {
      if (online.role === 'guest') online.connection?.send({ type: 'pause' });
      else setPaused(state.mode !== 'paused');
      return;
    }
    if (state.mode === 'select' && (key === 'ArrowLeft' || key === 'a' || key === 'ArrowRight' || key === 'd')) {
      highlightHero(state.selectedHero + (key === 'ArrowLeft' || key === 'a' ? -1 : 1));
      audio.play('select'); return;
    }
    if (state.mode === 'select' && (key === 'Enter' || key === ' ')) { beginRun(); return; }
    if ((state.mode === 'victory' || (state.mode === 'play' && state.player?.health <= 0)) && (key === 'Enter' || key === ' ')) { beginRun(); return; }
    const actions = online.role === 'guest' ? online.localActions : pressedActions;
    if (key === 'e') actions.add('pickup');
    if (key === 'j' || key === 'x') actions.add('light');
    if (key === 'k' || key === 'c') actions.add('heavy');
    if (key === 'l' || key === 'v') actions.add('special');
    if (key === 'u' || key === 'n') actions.add('specialAlt');
    if (key === 'b' || key === 'Shift') actions.add('dodge');
    keys.add(key);
  }

  function handleKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
    const actions = online.role === 'guest' ? online.localActions : pressedActions;
    if (key === 'e') actions.delete('pickup');
    if (key === 'j' || key === 'x') actions.delete('light');
    if (key === 'k' || key === 'c') actions.delete('heavy');
    if (key === 'l' || key === 'v') actions.delete('special');
    if (key === 'u' || key === 'n') actions.delete('specialAlt');
    if (key === 'b' || key === 'Shift') actions.delete('dodge');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  function touchBind(button) {
    const action = button.dataset.action;
    const down = (event) => {
      event.preventDefault();
      if (state.mode === 'paused') return;
      canvas.focus({ preventScroll: true });
      button.classList.add('is-held'); heldActions.add(action);
    if (['light', 'heavy', 'special', 'specialAlt', 'pickup'].includes(action)) pressedActions.add(action);
      if (state.mode === 'select' || state.mode === 'victory' || state.player?.health <= 0) beginFromInput();
    };
    const up = (event) => {
      event.preventDefault(); button.classList.remove('is-held'); heldActions.delete(action); pressedActions.delete(action);
    };
    button.addEventListener('pointerdown', down, { passive: false });
    button.addEventListener('pointerup', up, { passive: false });
    button.addEventListener('pointercancel', up, { passive: false });
    button.addEventListener('pointerleave', up, { passive: false });
  }

  function handleCanvasPointer(event) {
    if (event.type === 'pointerdown') {
      canvas.focus({ preventScroll: true });
      if (state.mode === 'play' && state.player && tryPickupWeapon(state.player)) return;
      if (state.mode === 'select') {
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * W / rect.width;
        const { cardW, gap, startX } = heroCardLayout();
        if (x >= startX && x <= startX + HEROES.length * cardW + (HEROES.length - 1) * gap && event.clientY - rect.top > rect.height * .28) {
          const index = clamp(Math.floor((x - startX) / (cardW + gap)), 0, HEROES.length - 1);
          highlightHero(index); beginRun();
        }
      } else beginFromInput();
    }
  }

  function updateStatus(text) { statusNode.textContent = text; }

  function updateLayout() {
    portrait = window.matchMedia('(max-width: 720px) and (orientation: portrait)').matches;
    document.body.classList.toggle('portrait', portrait);
    const box = stage.getBoundingClientRect();
    const width = portrait ? Math.max(520, Math.ceil(H * box.width / Math.max(1, box.height))) : 1280;
    if (W !== width) { W = width; canvas.width = W; }
    canvas.style.aspectRatio = `${W} / ${H}`;
    screenScale = box.width / W;
    ctx.imageSmoothingEnabled = false;
    if (state.player) state.cameraX = clamp(state.player.x - (portrait ? W * .32 : 370), 0, WORLD_WIDTH - W);
  }

  const portraitRoster = document.getElementById('portrait-roster');
  HEROES.forEach((hero, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.hero = index;
    const picture = document.createElement('img');
    picture.src = `${PATH}runtime/player_${hero.name.toLowerCase()}-portrait.png?v=20261130-gait-weapons-portraits`; picture.alt = '';
    const details = document.createElement('span');
    const name = document.createElement('strong'); name.textContent = hero.name;
    const role = document.createElement('span'); role.textContent = hero.role;
    details.append(name, role); button.append(picture, details);
    button.addEventListener('click', () => { highlightHero(index); beginRun(); canvas.focus({ preventScroll: true }); });
    portraitRoster.append(button);
  });
  document.getElementById('menu-single-player').addEventListener('click', enterCharacterSelect);
  document.getElementById('menu-online-coop').addEventListener('click', () => {
    onlinePanel.hidden = false;
    onlineToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('online-menu-open');
  });
  document.getElementById('menu-settings-open').addEventListener('click', () => { mainMenuPage = 'settings'; syncMainMenuUi(); menuVolume.focus(); });
  document.getElementById('menu-settings-back').addEventListener('click', () => { mainMenuPage = 'home'; syncMainMenuUi(); });
  selectionBack.addEventListener('click', returnToMainMenu);
  document.getElementById('portrait-select-back').addEventListener('click', returnToMainMenu);
  document.getElementById('online-back').addEventListener('click', returnToMainMenu);
  document.getElementById('portrait-pause').addEventListener('click', () => { setPaused(true); canvas.focus({ preventScroll: true }); });
  document.getElementById('portrait-resume').addEventListener('click', () => { setPaused(false); canvas.focus({ preventScroll: true }); });
  document.getElementById('portrait-restart').addEventListener('click', () => { beginRun(); canvas.focus({ preventScroll: true }); });
  portraitOverlay.addEventListener('pointerdown', (event) => {
    if (!isInteractiveTarget(event.target)) { beginFromInput(); canvas.focus({ preventScroll: true }); }
  });

  function syncPortraitUi() {
    syncMainMenuUi();
    const player = state.player;
    const dead = player && player.health <= 0;
    portraitSelect.hidden = !portrait || state.mode !== 'select';
    audioControls.hidden = portrait && state.mode === 'select';
    portraitHud.hidden = !portrait || !player || state.mode === 'select';
    portraitOverlay.hidden = !portrait || !(state.mode === 'paused' || state.mode === 'victory' || dead);
    touchControls.hidden = !isTouchCapable() || state.mode !== 'play' || dead;
    touchControls.querySelectorAll('button').forEach(button => { button.disabled = state.mode === 'paused'; });
    portraitRoster.querySelectorAll('button').forEach((button, i) => { button.setAttribute('aria-pressed', String(i === state.selectedHero)); });
    if (!portrait || !player) return;
    const setText = (id, value) => { const node = document.getElementById(id); if (node.textContent !== value) node.textContent = value; };
    setText('portrait-hero', player.weapon ? `${player.hero.name} · ${player.weapon.name} ${player.weapon.durability}` : player.hero.name);
    setText('portrait-wave', `${state.waveLabel} · ${String(state.score).padStart(6, '0')}`);
    setText('portrait-health-text', `HP ${Math.ceil(player.health)}/${player.maxHealth}`);
    setText('portrait-meter-text', `SP ${Math.floor(player.meter)}/100`);
    const health = document.getElementById('portrait-health'); health.max = player.maxHealth; health.value = player.health;
    document.getElementById('portrait-meter').value = player.meter;
    const paused = state.mode === 'paused';
    document.getElementById('portrait-pause').disabled = state.mode !== 'play' || dead;
    document.getElementById('portrait-resume').hidden = !paused;
    setText('portrait-overlay-title', paused ? 'PAUSED' : dead ? 'DOWN FOR THE COUNT' : 'CITY CLEARED');
    setText('portrait-overlay-copy', paused ? 'Tap RESUME or the street to continue.' : dead ? 'Choose RESTART for another run.' : `${LEVELS.length} districts. ${LEVELS.length} bosses. The streets are yours.`);
    setText('portrait-overlay-score', `SCORE ${String(state.score).padStart(6, '0')}`);
    portraitOverlay.style.setProperty('--overlay-accent', paused ? '#62e8ff' : dead ? '#ff727a' : '#ffd447');
  }

  function syncMainMenuUi() {
    const active = state.mode === 'menu';
    document.body.classList.toggle('main-menu-active', active);
    mainMenu.hidden = !active;
    mainMenuHome.hidden = !active || mainMenuPage !== 'home';
    mainMenuSettings.hidden = !active || mainMenuPage !== 'settings';
    animationViewerLink.hidden = !active;
    selectionBack.hidden = state.mode !== 'select' || portrait;
    if (!active) document.body.classList.remove('online-menu-open');
  }

  function renderGameToText() {
    const player = state.player;
    return JSON.stringify({
      coordinateSystem: 'origin is the upper-left; x increases right, y increases down; player y is the ground contact point',
      mode: state.mode,
      view: { portrait, width: W, height: H },
      selectedHero: HEROES[state.selectedHero]?.name || null,
      player: player ? { x: Math.round(player.x), y: Math.round(player.y), health: Math.round(player.health), meter: Math.round(player.meter), state: player.state, defeatFrame: player.state === 'defeat' ? Math.floor(player.defeatFrameProgress || 0) : null, gait: player.gait, gaitPhase: Number(player.gaitPhase.toFixed(3)), action: player.action || null, combo: player.combo, weapon: player.weapon ? { id: player.weapon.id, name: player.weapon.name, durability: player.weapon.durability } : null, dodgeCooldown: Number(player.dodgeCooldown.toFixed(2)) } : null,
      partner: state.partner ? { hero: state.partner.hero?.name || HEROES[state.partner.heroIndex]?.name, x: Math.round(state.partner.x), y: Math.round(state.partner.y), health: Math.round(state.partner.health), meter: Math.round(state.partner.meter), state: state.partner.state, gait: state.partner.gait, gaitPhase: Number((state.partner.gaitPhase || 0).toFixed(3)), action: state.partner.action || null } : null,
      online: { role: online.role, connected: Boolean(online.connection?.open) },
      enemies: activeEnemies().map((enemy) => ({ id: enemy.id, x: Math.round(enemy.x), y: Math.round(enemy.y), health: Math.round(enemy.health), type: enemy.type, armored: enemy.type === 'tank', boss: enemy.boss, bossName: enemy.boss ? LEVELS[enemy.bossLevel].boss : null, state: enemy.state, tell: enemy.state === 'windup' ? { label: attackFor(enemy).label, target: enemy.target, remaining: Number(Math.max(0, attackFor(enemy).windup - enemy.actionTime).toFixed(2)) } : null })),
      vehicles: state.vehicles.map((vehicle) => ({ type: vehicle.type, x: Math.round(vehicle.x), y: Math.round(vehicle.y), phase: vehicle.phase, remaining: Number(Math.max(0, vehicle.timer || 0).toFixed(2)) })),
      projectiles: state.projectiles.map(bottle => ({ type: 'bottle', x: Math.round(bottle.x), y: Math.round(bottle.y), target: bottle.target, remaining: Number(Math.max(0, bottle.duration - bottle.elapsed).toFixed(2)), hitRadius: { x: 46, y: 26 } })),
      weaponPickups: state.weaponPickups.filter(pickup => pickup.available).map(pickup => ({ id: pickup.id, weapon: pickup.weaponId, x: Math.round(pickup.x), y: Math.round(pickup.y) })),
      lastProjectileImpact: state.lastProjectileImpact,
      wave: state.wave,
      level: LEVELS[state.level]?.name || LEVELS[0].name,
      bossesDefeated: state.bossesDefeated,
      queuedEnemies: state.spawnQueue.length,
      spawnCap: state.spawnBatchSize,
      score: state.score,
      cameraX: Math.round(state.cameraX),
      goSignal: state.goTimer > 0,
      bossDefeated: state.bossDefeated,
      hitStop: Number(state.hitStop.toFixed(3)),
      lastImpact: state.lastImpact,
      audio: { supported: audio.supported, muted: audio.muted, volume: Number(audio.volume.toFixed(2)) },
    });
  }

  window.render_game_to_text = renderGameToText;
  window.advanceTime = (ms) => {
    deterministic = true;
    const steps = Math.max(1, Math.round(ms / (1000 / 60)));
    for (let i = 0; i < steps; i += 1) {
      updateGame(1 / 60);
      pressedActions.clear();
    }
    render();
    return renderGameToText();
  };

  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp, { passive: false });
  canvas.addEventListener('pointerdown', handleCanvasPointer, { passive: false });
  document.querySelectorAll('#touch-controls button').forEach(touchBind);
  audioMute.addEventListener('click', () => {
    audio.muted = !audio.muted;
    if (!audio.muted) audio.ensureContext();
    audio.save();
    audio.syncUi();
  });
  audioToggle.addEventListener('click', () => {
    if (audio.expanded) audio.collapse(); else audio.expand();
  });
  audioVolume.addEventListener('input', (event) => {
    audio.volume = clamp(Number(event.target.value), 0, 1);
    if (audio.master) audio.master.gain.setTargetAtTime(audio.volume, audio.context.currentTime, 0.015);
    audio.save();
    audio.syncUi();
  });
  menuMute.addEventListener('click', () => {
    audio.muted = !audio.muted;
    if (!audio.muted) audio.ensureContext();
    audio.save();
    audio.syncUi();
  });
  menuVolume.addEventListener('input', (event) => {
    audio.volume = clamp(Number(event.target.value), 0, 1);
    if (audio.master) audio.master.gain.setTargetAtTime(audio.volume, audio.context.currentTime, 0.015);
    audio.save();
    audio.syncUi();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!audioControls.contains(event.target)) audio.collapse();
  }, { passive: true });
  window.addEventListener('blur', suspendInput);
  window.addEventListener('focus', () => { inputSuspended = false; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspendInput(); else inputSuspended = false;
  });
  document.addEventListener('focusin', (event) => {
    if (isInteractiveTarget(event.target)) clearInput();
  });
  audio.init();
  updateLayout();
  new ResizeObserver(updateLayout).observe(stage);
  window.addEventListener('resize', updateLayout);

  function loop(now) {
    const dt = Math.min(.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!deterministic) updateGame(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  loadAssets();
})();
