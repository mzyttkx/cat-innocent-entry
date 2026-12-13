// One Image: The Cat Is Innocent — make.fun entry.
// One frame, one joke: the cat sits upright on the kitchen counter,
// eyes closed in serene innocence, one flour-dusted paw raised as if
// swearing an oath — while a trail of flour pawprints leads from the
// tipped-over flour bag straight to it, and its whiskers are white.
// The artwork (1024x1024 PNG, palette-quantized) ships in this
// repository as cat.png; this program validates it against the gate
// and writes it to /output/entry.png, byte for byte, every run.
// Node 22, standard library only.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const HERE = dirname(fileURLToPath(import.meta.url));

const png = readFileSync(join(HERE, 'cat.png'));

// Gate: a whole PNG or JPEG, at most 1 MiB and 1024 by 1024 pixels.
// Verify the PNG signature and byte size before writing, so a corrupted
// asset fails loudly here instead of scoring invalid in the final.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length > 1048576 || !signature.every((b, i) => png[i] === b)) {
  console.error(`image asset failed gate self-check: ${png.length} bytes`);
  process.exit(1);
}

// The IHDR chunk follows the signature: width and height are big-endian
// 32-bit integers at bytes 16 and 20. Both must sit inside the gate,
// and the first chunk must actually be IHDR (bytes 12-15), or the
// dimensions just read are meaningless numbers from some other chunk.
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (png.toString('ascii', 12, 16) !== 'IHDR' || width === 0 || height === 0) {
  console.error('image asset has no valid IHDR chunk');
  process.exit(1);
}
if (width > 1024 || height > 1024) {
  console.error(`image asset too large: ${width}x${height}`);
  process.exit(1);
}

// Deterministic by construction: the same asset bytes go out on every
// run, with no timestamps or metadata rewritten along the way.
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'entry.png'), png);
console.log(`wrote entry.png (${png.length} bytes, ${width}x${height})`);
