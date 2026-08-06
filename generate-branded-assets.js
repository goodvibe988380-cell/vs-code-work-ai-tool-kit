#!/usr/bin/env node
// Generate branded PWA icons and preview screenshots as PNGs.
// No external deps: raw RGBA pixel buffer + zlib PNG encoding.

const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(zlib.crc32(Buffer.concat([typeBuf, data])) >>> 0, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // color type RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function makeBuffer(width, height, fill) {
  const buf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const c = fill(x, y, width, height);
      const i = (y * width + x) * 4;
      buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = c[3];
    }
  }
  return buf;
}

function hex(h, a = 255) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a];
}

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t), lerp(c1[3], c2[3], t)];

function roundedRect(dist, x, y, w, h, r) {
  const dx = Math.max(Math.abs(x - w / 2) - (w / 2 - r), 0);
  const dy = Math.max(Math.abs(y - h / 2) - (h / 2 - r), 0);
  return Math.sqrt(dx * dx + dy * dy) <= r;
}

function drawIcon(size, purpose) {
  const base = purpose === 'maskable' ? '#030713' : '#0a1022';
  return makeBuffer(size, size, (x, y) => {
    const nx = x / size;
    const ny = y / size;
    const cx = 0.5;
    const cy = 0.5;
    const d = Math.hypot(nx - cx, ny - cy) * 2;

    let c = mix(hex('#0a1022'), hex('#111c3f'), ny);
    const glowR = Math.exp(-d * 1.6);
    c = mix(c, hex('#4f7cff'), glowR * 0.5);

    const margin = purpose === 'maskable' ? 0.1 : 0.12;
    const half = size * (0.5 - margin);
    const rx = (nx - cx) * size;
    const ry = (ny - cy) * size;

    // Rounded square tile (rx, ry are centered coordinates, tile spans [-half, half])
    const r = half * 0.28;
    const dx = Math.max(Math.abs(rx) - (half - r), 0);
    const dy = Math.max(Math.abs(ry) - (half - r), 0);
    const inTile = Math.sqrt(dx * dx + dy * dy) <= r;

    const gradT = (nx + ny) / 2;
    let tile = mix(hex('#35f7ff'), hex('#975bff'), gradT);
    tile = mix(tile, hex('#ff54d6'), Math.pow(Math.max(0, 1 - Math.hypot(nx - 0.85, ny - 0.15) * 2), 2) * 0.6);

    const sheen = Math.pow(Math.max(0, 1 - d), 3) * 0.45;
    tile = mix(tile, hex('#ffffff'), sheen * 0.5);

    // "AI" glyph: two bars + dot approximation using pixel geometry
    const gx = (nx - 0.5) * size * 1.15;
    const gy = (ny - 0.5) * size * 1.15;
    const glyphW = half * 0.7;
    const glyphH = half * 0.42;
    const barA = (Math.abs(gx + glyphW * 0.28) < glyphW * 0.24) && (Math.abs(gy) < glyphH);
    const barB = (Math.abs(gx - glyphW * 0.28) < glyphW * 0.24) && (Math.abs(gy) < glyphH);
    const glyph = (barA || barB) ? hex('#ffffff', 235) : null;

    let final;
    if (inTile) {
      final = glyph || tile;
      final = [final[0], final[1], final[2], 255];
    } else {
      final = [c[0], c[1], c[2], 255];
    }
    return final;
  });
}

function drawScreenshot(width, height, form) {
  const sidebar = 200;
  const pad = 40;
  return makeBuffer(width, height, (x, y) => {
    const nx = x / width;
    const ny = y / height;

    // Background
    let c = mix(hex('#030713'), hex('#0a1430'), ny);
    const nebula = Math.exp(-Math.hypot((nx - 0.8), (ny - 0.15)) * 3.4);
    c = mix(c, hex('#6d5cff'), nebula * 0.55);
    const nebula2 = Math.exp(-Math.hypot((nx - 0.15), (ny - 0.9)) * 3);
    c = mix(c, hex('#ff54d6'), nebula2 * 0.35);

    // Sidebar
    if (form === 'wide' && x < sidebar) {
      c = mix(c, hex('#0a0f24'), 0.9);
      if (x > sidebar - 2) c = mix(c, hex('#8b61ff'), 0.7);
      // sidebar logo pill
      const inLogo = (y > pad && y < pad + 40 && x > 24 && x < sidebar - 24);
      if (inLogo) c = mix(hex('#35f7ff'), hex('#975bff'), (x - 24) / (sidebar - 48));
      // nav items
      const navW = sidebar - 48;
      for (let i = 0; i < 7; i++) {
        const nyi = pad + 70 + i * 46;
        if (y > nyi && y < nyi + 26 && x > 24 && x < sidebar - 24) {
          const active = i === 0;
          if (active) c = mix(hex('#4c6cff'), hex('#b744ff'), 0.5);
          else c = mix(c, hex('#ffffff'), 0.10);
          // text bar
          const tw = active ? 70 : 50 + (i % 3) * 8;
          if (x > 24 + 30 && x < 24 + 30 + tw && y > nyi + 6 && y < nyi + 18) {
            c = mix(c, hex('#ffffff'), active ? 0.85 : 0.4);
          }
        }
      }
    }

    // Main content area bounds
    const left = form === 'wide' ? sidebar + pad : pad;
    const right = width - pad;
    const top = form === 'wide' ? pad + 70 : pad;

    // Hero title bars
    const titleY = top;
    if (y > titleY && y < titleY + 30 && x > left && x < left + Math.min(width * 0.4, 420)) {
      c = mix(c, hex('#ffffff'), 0.85);
    }
    const subY = titleY + 44;
    if (y > subY && y < subY + 16 && x > left && x < left + Math.min(width * 0.28, 300)) {
      c = mix(c, hex('#ffffff'), 0.4);
    }

    // Search pill
    const searchY = subY + 46;
    const searchW = Math.min(width * 0.42, 380);
    if (y > searchY && y < searchY + 46 && x > left && x < left + searchW) {
      const edge = x < left + 8 || x > left + searchW - 8 || y < searchY + 8 || y > searchY + 38;
      c = edge ? mix(c, hex('#8b61ff'), 0.9) : mix(c, hex('#ffffff'), 0.10);
      if (x > left + searchW - 92 && x < left + searchW - 8 && y > searchY + 6 && y < searchY + 40) {
        c = mix(hex('#4c6cff'), hex('#b744ff'), 0.5);
      }
    }

    // Card grid
    const cardY = searchY + 84;
    const cols = form === 'wide' ? 4 : 2;
    const cardGap = 16;
    const cardW = ((right - left) - (cols - 1) * cardGap) / cols;
    const cardH = 92;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < cols; col++) {
        const cx0 = left + col * (cardW + cardGap);
        const cy0 = cardY + row * (cardH + cardGap);
        if (x > cx0 && x < cx0 + cardW && y > cy0 && y < cy0 + cardH) {
          const grad = ((x - cx0) + (y - cy0)) / (cardW + cardH);
          c = mix(hex('#131d42'), hex('#0a1022'), grad);
          const corner = (x < cx0 + 6 || x > cx0 + cardW - 6 || y < cy0 + 6 || y > cy0 + cardH - 6);
          if (corner) c = mix(c, hex('#8b61ff'), 0.55);
          // logo circle
          if (Math.hypot(x - (cx0 + 22), y - (cy0 + 24)) < 13) {
            c = mix(hex('#35f7ff'), hex('#975bff'), 0.5);
          }
          // text lines
          if (x > cx0 + 44 && x < cx0 + 44 + 60 && y > cy0 + 14 && y < cy0 + 26) c = mix(c, hex('#ffffff'), 0.75);
          if (x > cx0 + 44 && x < cx0 + 44 + 90 && y > cy0 + 30 && y < cy0 + 40) c = mix(c, hex('#ffffff'), 0.32);
        }
      }
    }

    // Section heading bar
    const headingY = cardY + 3 * (cardH + cardGap) + 30;
    if (y > headingY && y < headingY + 22 && x > left && x < left + 150) {
      c = mix(c, hex('#ffffff'), 0.6);
    }

    return [c[0], c[1], c[2], 255];
  });
}

const dir = __dirname;

// Icons
fs.writeFileSync(path.join(dir, 'icon-192.png'), encodePNG(192, 192, drawIcon(192, 'any')));
fs.writeFileSync(path.join(dir, 'icon-512.png'), encodePNG(512, 512, drawIcon(512, 'any')));
console.log('wrote icon-192.png, icon-512.png');

// Screenshots
fs.writeFileSync(path.join(dir, 'screenshot-wide.png'), encodePNG(1280, 720, drawScreenshot(1280, 720, 'wide')));
console.log('wrote screenshot-wide.png');

// Narrow screenshot: mobile layout approximation
const narrow = makeBuffer(540, 720, (x, y) => {
  const nx = x / 540;
  const ny = y / 720;
  let c = mix(hex('#030713'), hex('#0a1430'), ny);
  const nebula = Math.exp(-Math.hypot(nx - 0.15, ny - 0.1) * 2.8);
  c = mix(c, hex('#6d5cff'), nebula * 0.5);

  const left = 32;
  const right = 540 - 32;

  // Top bar
  const topbar = 70;
  if (y > 16 && y < topbar) {
    if (x > 16 && x < 90 && y > 28 && y < 58) c = mix(hex('#35f7ff'), hex('#975bff'), 0.5);
    if (x > right - 90 && x < right - 16 && y > 30 && y < 56) c = mix(c, hex('#ffffff'), 0.15);
  }

  const titleY = topbar + 26;
  if (y > titleY && y < titleY + 26 && x > left && x < left + 230) c = mix(c, hex('#ffffff'), 0.85);
  const subY = titleY + 38;
  if (y > subY && y < subY + 14 && x > left && x < left + 180) c = mix(c, hex('#ffffff'), 0.4);

  const searchY = subY + 40;
  if (y > searchY && y < searchY + 44 && x > left && x < right) {
    const edge = x < left + 8 || x > right - 8 || y < searchY + 8 || y > searchY + 36;
    c = edge ? mix(c, hex('#8b61ff'), 0.9) : mix(c, hex('#ffffff'), 0.10);
  }

  const cardY = searchY + 74;
  const cardW = right - left;
  const cardH = 78;
  for (let row = 0; row < 5; row++) {
    const cy0 = cardY + row * (cardH + 14);
    if (x > left && x < right && y > cy0 && y < cy0 + cardH) {
      const grad = ((x - left) + (y - cy0)) / (cardW + cardH);
      c = mix(hex('#131d42'), hex('#0a1022'), grad);
      if (x < left + 6 || x > right - 6 || y < cy0 + 6 || y > cy0 + cardH - 6) c = mix(c, hex('#8b61ff'), 0.55);
      if (Math.hypot(x - (left + 24), y - (cy0 + 26)) < 14) c = mix(hex('#35f7ff'), hex('#975bff'), 0.5);
      if (x > left + 48 && x < left + 110 && y > cy0 + 16 && y < cy0 + 28) c = mix(c, hex('#ffffff'), 0.72);
      if (x > left + 48 && x < left + 180 && y > cy0 + 34 && y < cy0 + 44) c = mix(c, hex('#ffffff'), 0.3);
    }
  }
  return [c[0], c[1], c[2], 255];
});
fs.writeFileSync(path.join(dir, 'screenshot-narrow.png'), encodePNG(540, 720, narrow));
console.log('wrote screenshot-narrow.png');
