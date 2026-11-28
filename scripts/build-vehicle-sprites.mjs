// Development-only: pack the generated traffic sheet into anchored runtime cells.
import fs from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
  const result = await page.evaluate(async () => {
    const sourcePath = 'sprites/workbench/vehicles-traffic-sheet.png';
    const source = new Image(); source.src = sourcePath; await source.decode();
    const atlas = document.createElement('canvas'); atlas.width = 2560; atlas.height = 640;
    const out = atlas.getContext('2d');
    const frames = [];
    const sourceCellW = source.width / 4, sourceCellH = source.height / 2;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
      const sx = Math.round(col * sourceCellW), sy = Math.round(row * sourceCellH);
      const ex = Math.round((col + 1) * sourceCellW), ey = Math.round((row + 1) * sourceCellH);
      const sw = ex - sx, sh = ey - sy;
      const crop = document.createElement('canvas'); crop.width = sw; crop.height = sh;
      const cropContext = crop.getContext('2d', { willReadFrequently: true });
      cropContext.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
      const pixels = cropContext.getImageData(0, 0, sw, sh), data = pixels.data;
      let left = sw, top = sh, right = -1, bottom = -1;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        if (data[(y * sw + x) * 4 + 3] < 32) continue;
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
      }
      if (right < left || bottom < top) throw new Error(`Empty vehicle cell ${row},${col}`);
      left = Math.max(0, left - 4); top = Math.max(0, top - 4);
      right = Math.min(sw - 1, right + 4); bottom = Math.min(sh - 1, bottom + 4);
      const cw = right - left + 1, ch = bottom - top + 1;
      const frame = row * 4 + col, x = col * 640, y = row * 320;
      const scale = Math.min(600 / cw, 286 / ch), dw = cw * scale, dh = ch * scale;
      out.imageSmoothingEnabled = true;
      out.drawImage(crop, left, top, cw, ch, x + (640 - dw) / 2, y + 302 - dh, dw, dh);
      frames.push({ frame, name: `${row === 0 ? 'van' : 'bike'}${col}`, sheetSource: sourcePath,
        source: { x: sx + left, y: sy + top, w: cw, h: ch },
        runtime: { x, y, w: 640, h: 320 }, baseline: 302 });
    }
    return { png: atlas.toDataURL('image/png').split(',')[1], sourceSize: [source.width, source.height], frames };
  });
  await fs.mkdir('sprites/runtime', { recursive: true });
  await fs.writeFile('sprites/runtime/vehicles.png', Buffer.from(result.png, 'base64'));
  await fs.writeFile('sprites/runtime/vehicle-frames.json', JSON.stringify({
    source: 'sprites/workbench/vehicles-traffic-sheet.png', sourceSize: result.sourceSize,
    cell: { w: 640, h: 320, baseline: 302 }, frames: result.frames,
  }, null, 2) + '\n');
  console.log('Packed eight effects-separated vehicle frames: four armored van frames and four motorcycle frames.');
} finally { await browser.close(); }
