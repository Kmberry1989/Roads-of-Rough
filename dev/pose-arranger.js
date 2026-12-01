/* Run pose comparison board. Changes are local to the viewer URL and never touch game assets. */
(() => {
  'use strict';
  const C = window.RoughSprites;
  const heroes = ['kyle', 'eric', 'kristen', 'rochelle', 'vickie', 'donald', 'jonah'];
  const board = document.getElementById('board');
  const status = document.getElementById('status');
  const output = document.getElementById('share-output');
  const sheets = new Map();
  const defaultOrders = Object.fromEntries(heroes.map(id => [id, C.heroRunFrames[id].map(frameIndex)]));
  const orders = Object.fromEntries(heroes.map(id => [id, [...defaultOrders[id]]]));
  let selected = null;
  let dragged = null;

  function frameIndex(frame) { return Math.round(frame.y / 192) * 5 + Math.round(frame.x / 480) - 55; }
  function frameFor(id) { return C.heroFrames.run[id]; }
  function validOrder(value) {
    return Array.isArray(value) && value.length === 8 && new Set(value).size === 8 && value.every(n => Number.isInteger(n) && n >= 0 && n < 8);
  }
  function encodeOrders() { return heroes.map(id => `${id}:${orders[id].join(',')}`).join(';'); }
  function persist() { history.replaceState(null, '', `${location.pathname}${location.search}#order=${encodeURIComponent(encodeOrders())}`); }
  function parseOrders() {
    const params = new URLSearchParams(location.hash.slice(1));
    const raw = params.get('order');
    if (!raw) return;
    for (const pair of raw.split(';')) {
      const [id, values] = pair.split(':');
      if (!heroes.includes(id) || !values) continue;
      const order = values.split(',').map(Number);
      if (validOrder(order)) orders[id] = order;
    }
  }
  async function loadSheet(id) {
    const path = `../sprites/runtime/player_${id}.png`;
    if (sheets.has(id)) return sheets.get(id);
    const img = new Image(); img.src = `${path}?v=20261130-gait-weapons-portraits`;
    try { await img.decode(); } catch (error) { throw new Error(`Could not load ${id}'s run sheet: ${error.message}`); }
    sheets.set(id, img); return img;
  }
  function makeTile(id, slot, poseIndex) {
    const tile = document.createElement('article');
    tile.className = 'pose-tile'; tile.draggable = true;
    tile.dataset.hero = id; tile.dataset.slot = String(slot); tile.dataset.pose = String(poseIndex);
    tile.setAttribute('aria-label', `${id.toUpperCase()}, phase ${slot + 1}, source frame ${poseIndex + 1}. Drag to reorder or select two poses to swap.`);
    const phase = document.createElement('span'); phase.className = 'phase-index'; phase.textContent = `PHASE ${slot + 1}`;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'pose-image';
    button.setAttribute('aria-label', `Select ${id.toUpperCase()} source frame ${poseIndex + 1} for phase ${slot + 1}`);
    button.setAttribute('aria-pressed', String(selected?.hero === id && selected?.slot === slot));
    const canvas = document.createElement('canvas'); canvas.width = 240; canvas.height = 230;
    const ctx = canvas.getContext('2d');
    const frame = frameFor(poseIndex); ctx.imageSmoothingEnabled = false;
    C.drawSprite(ctx, sheets.get(id), frame, 120, 230, 228, 1);
    const label = document.createElement('span'); label.className = 'frame-label'; label.textContent = `SOURCE F${poseIndex + 1}`;
    button.append(canvas, label);
    const controls = document.createElement('div'); controls.className = 'move-controls';
    for (const direction of [-1, 1]) {
      const move = document.createElement('button'); move.type = 'button'; move.textContent = direction < 0 ? '←' : '→';
      move.setAttribute('aria-label', `${direction < 0 ? 'Move earlier' : 'Move later'}: ${id.toUpperCase()} frame ${poseIndex + 1}`);
      move.disabled = direction < 0 ? slot === 0 : slot === 7; move.dataset.move = String(direction);
      controls.append(move);
    }
    tile.append(phase, button, controls);
    if (selected?.hero === id && selected?.slot === slot) tile.classList.add('is-selected');
    return tile;
  }
  function render() {
    board.replaceChildren();
    const corner = document.createElement('div'); corner.className = 'board-corner'; corner.textContent = 'HERO'; board.append(corner);
    for (let i = 0; i < 8; i++) { const heading = document.createElement('div'); heading.className = 'phase-heading'; heading.textContent = `PHASE ${i + 1}`; board.append(heading); }
    for (const id of heroes) {
      const label = document.createElement('div'); label.className = 'hero-label'; label.textContent = id.toUpperCase(); board.append(label);
      orders[id].forEach((pose, slot) => board.append(makeTile(id, slot, pose)));
    }
    persist();
  }
  function swap(id, first, second) {
    [orders[id][first], orders[id][second]] = [orders[id][second], orders[id][first]];
    selected = null; render();
    status.textContent = `${id.toUpperCase()} poses swapped. Copy the arrangement link when you’re ready to share it.`;
  }
  function move(id, from, to) {
    if (!heroes.includes(id) || to < 0 || to > 7 || from === to) return;
    const [pose] = orders[id].splice(from, 1); orders[id].splice(to, 0, pose);
    selected = null; render();
    status.textContent = `${id.toUpperCase()} frame F${pose + 1} moved to phase ${to + 1}.`;
  }
  function orderText() { return heroes.map(id => `${id.toUpperCase()}: ${orders[id].map((pose, slot) => `P${slot + 1}=F${pose + 1}`).join('  ')}`).join('\n'); }
  async function copy(text, message) {
    output.hidden = false; output.value = text;
    try { await navigator.clipboard.writeText(text); status.textContent = `${message} copied to clipboard.`; }
    catch { output.focus(); output.select(); status.textContent = `Clipboard access is unavailable. The ${message.toLowerCase()} is selected below; copy it manually.`; }
  }

  board.addEventListener('click', event => {
    const moveButton = event.target.closest('[data-move]');
    const tile = event.target.closest('.pose-tile');
    if (!tile) return;
    const id = tile.dataset.hero, slot = Number(tile.dataset.slot);
    if (moveButton) { move(id, slot, slot + Number(moveButton.dataset.move)); return; }
    const imageButton = event.target.closest('.pose-image');
    if (!imageButton) return;
    if (selected?.hero === id && selected.slot !== slot) { swap(id, selected.slot, slot); return; }
    selected = selected?.hero === id && selected.slot === slot ? null : { hero: id, slot };
    render(); status.textContent = selected ? `${id.toUpperCase()} phase ${slot + 1} selected. Tap another pose in this row to swap, or use the arrow buttons.` : 'Selection cleared.';
  });
  board.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const tile = event.target.closest('.pose-tile');
    if (!tile || event.target.closest('button')) return;
    event.preventDefault(); move(tile.dataset.hero, Number(tile.dataset.slot), Number(tile.dataset.slot) + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  board.addEventListener('dragstart', event => {
    const tile = event.target.closest('.pose-tile'); if (!tile) return;
    dragged = { hero: tile.dataset.hero, slot: Number(tile.dataset.slot) };
    tile.classList.add('is-dragging'); event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', `${dragged.hero}:${dragged.slot}`);
  });
  board.addEventListener('dragend', event => { event.target.closest('.pose-tile')?.classList.remove('is-dragging'); board.querySelectorAll('.is-drop-target').forEach(el => el.classList.remove('is-drop-target')); });
  board.addEventListener('dragover', event => {
    const tile = event.target.closest('.pose-tile');
    if (!tile || !dragged || tile.dataset.hero !== dragged.hero) return;
    event.preventDefault(); event.dataTransfer.dropEffect = 'move'; tile.classList.add('is-drop-target');
  });
  board.addEventListener('dragleave', event => event.target.closest('.pose-tile')?.classList.remove('is-drop-target'));
  board.addEventListener('drop', event => {
    const tile = event.target.closest('.pose-tile'); tile?.classList.remove('is-drop-target');
    if (!tile || !dragged || tile.dataset.hero !== dragged.hero) return;
    event.preventDefault(); const { hero, slot: from } = dragged; const to = Number(tile.dataset.slot); dragged = null; move(hero, from, to);
  });
  document.getElementById('copy-link').addEventListener('click', () => copy(location.href, 'Arrangement link'));
  document.getElementById('copy-order').addEventListener('click', () => copy(orderText(), 'Pose order'));
  document.getElementById('reset').addEventListener('click', () => {
    for (const id of heroes) orders[id] = [...defaultOrders[id]];
    selected = null; output.hidden = true; render(); status.textContent = 'Restored the game’s current run pose order.';
  });
  (async () => {
    try {
      parseOrders();
      await Promise.all(heroes.map(loadSheet));
      render(); status.textContent = 'Ready. Drag poses, tap two in one row to swap, or use the arrow buttons.';
    } catch (error) { status.textContent = error.message; console.error(error); }
  })();
})();
