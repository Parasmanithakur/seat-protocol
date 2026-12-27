// Renders a pixel head-on-a-bus-seat icon into PNG app icons (no dependencies).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const HEAD = [
  '.......nn.......', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..nkhhhhhhhhkn..', '..nkhhhhhhhhkn..',
  '...khhhhhhhhk...', '....khhhhhhk....', '..kkkkhhhhkkkk..', '.kssssssssssssk.', 'kssssssssssssssk', 'kssssssssssssssk',
  'kssssssssssssssk', 'kssssssssssssssk', '.kssssssssssssk.', '..kkkkkkkkkkkk..',
];
const PAL = { k: '#1b1f2a', h: '#5a3a20', n: '#e0ac80', s: '#3fa34d' };

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (const b of buf) {
    c = (crc ^ b) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function icon(size) {
  const px = Buffer.alloc(size * size * 3);
  const fill = (x0, y0, w, h, rgb) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) rgb.forEach((v, j) => (px[(y * size + x) * 3 + j] = v));
  };
  fill(0, 0, size, size, hex('#1d2b35'));
  const s = Math.floor((size * 0.56) / 16);
  const ox = Math.floor((size - 16 * s) / 2), oy = Math.floor((size - 16 * s) / 2);
  fill(ox - s * 2, oy + s * 6, 20 * s, 12 * s, hex('#3b5b92')); // the seat behind the head
  HEAD.forEach((row, y) => [...row].forEach((c, x) => PAL[c] && fill(ox + x * s, oy + y * s, s, s, hex(PAL[c]))));
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) px.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

for (const size of [192, 512]) writeFileSync(new URL(`../public/icon-${size}.png`, import.meta.url), icon(size));
console.log('icons written');
