// Zip reader: central directory + raw inflate through DecompressionStream('deflate-raw').
// Same code in browser and Node. Refuses encrypted archives, zip64, multi-disk archives and
// compression methods other than stored (0) and deflate (8). Declared and actual sizes are capped.

/**
 * @typedef {{ name: string, method: number, csize: number, usize: number, crc: number, offset: number }} ZipEntry
 * @typedef {{ maxEntries?: number, maxEntryBytes?: number, maxTotalBytes?: number, verify?: boolean }} ZipLimits
 */

const SIG_EOCD = 0x06054b50;
const SIG_ZIP64_LOCATOR = 0x07064b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_LOCAL = 0x04034b50;
const EOCD_MIN = 22;
const MAX_COMMENT = 0xffff;

export const DEFAULT_LIMITS = Object.freeze({
  maxEntries: 5000,
  maxEntryBytes: 64 * 1024 * 1024,
  maxTotalBytes: 256 * 1024 * 1024,
  verify: true,
});

let crcTable = null;
function table() {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  return crcTable;
}

/**
 * CRC-32 (IEEE) of a byte array.
 * @param {Uint8Array} bytes
 * @returns {number} unsigned 32-bit value
 */
export function crc32(bytes) {
  const t = table();
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function view(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('zip: expected a Uint8Array');
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function findEocd(bytes, dv) {
  const stop = Math.max(0, bytes.length - EOCD_MIN - MAX_COMMENT);
  for (let e = bytes.length - EOCD_MIN; e >= stop; e--) {
    if (dv.getUint32(e, true) === SIG_EOCD) return e;
  }
  throw new Error('zip: not a zip archive (end-of-central-directory record not found)');
}

function normaliseName(raw) {
  return raw.replaceAll('\\', '/').replace(/^\/+/, '');
}

/**
 * Read the central directory.
 * @param {Uint8Array} bytes the whole archive
 * @param {ZipLimits} [limits]
 * @returns {Map<string, ZipEntry>} entries by normalised name (forward slashes, no leading slash)
 * @throws {Error} not a zip, zip64, multi-disk, encrypted, truncated, too many entries
 */
export function listZip(bytes, limits = {}) {
  const lim = { ...DEFAULT_LIMITS, ...limits };
  const dv = view(bytes);
  if (bytes.length < EOCD_MIN) throw new Error('zip: not a zip archive (too short)');
  const e = findEocd(bytes, dv);
  if (e >= 20 && dv.getUint32(e - 20, true) === SIG_ZIP64_LOCATOR) throw new Error('zip: zip64 archives are not supported');
  if (dv.getUint16(e + 4, true) !== 0 || dv.getUint16(e + 6, true) !== 0) throw new Error('zip: multi-disk archives are not supported');
  const count = dv.getUint16(e + 10, true);
  const dirSize = dv.getUint32(e + 12, true);
  let off = dv.getUint32(e + 16, true);
  if (count === 0xffff || off === 0xffffffff || dirSize === 0xffffffff) throw new Error('zip: zip64 archives are not supported');
  if (count > lim.maxEntries) throw new Error(`zip: ${count} entries exceed the limit of ${lim.maxEntries}`);
  const td = new TextDecoder();
  const entries = new Map();
  for (let k = 0; k < count; k++) {
    if (off + 46 > e || dv.getUint32(off, true) !== SIG_CENTRAL) throw new Error(`zip: bad central directory record ${k}`);
    const flags = dv.getUint16(off + 8, true);
    const method = dv.getUint16(off + 10, true);
    const crc = dv.getUint32(off + 16, true);
    const csize = dv.getUint32(off + 20, true);
    const usize = dv.getUint32(off + 24, true);
    const nlen = dv.getUint16(off + 28, true);
    const xlen = dv.getUint16(off + 30, true);
    const clen = dv.getUint16(off + 32, true);
    const offset = dv.getUint32(off + 42, true);
    if (off + 46 + nlen > e) throw new Error(`zip: truncated central directory record ${k}`);
    const name = normaliseName(td.decode(bytes.subarray(off + 46, off + 46 + nlen)));
    if (flags & 0x41) throw new Error(`zip: encrypted entry "${name}" is not supported`);
    if (csize === 0xffffffff || usize === 0xffffffff || offset === 0xffffffff) throw new Error('zip: zip64 archives are not supported');
    entries.set(name, { name, method, csize, usize, crc, offset });
    off += 46 + nlen + xlen + clen;
  }
  return entries;
}

async function inflate(data, expected, maxBytes, name) {
  const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > maxBytes || total > expected) {
        await reader.cancel().catch(() => {});
        throw new Error(`zip: "${name}" inflates beyond its declared size or the limit`);
      }
      chunks.push(value);
    }
  } catch (err) {
    if (String(err?.message).startsWith('zip:')) throw err;
    throw new Error(`zip: "${name}" is corrupt (${err?.message ?? err})`);
  }
  const out = new Uint8Array(total);
  let p = 0;
  for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}

/**
 * Read and decompress one entry.
 * @param {Uint8Array} bytes the whole archive
 * @param {ZipEntry} entry from `listZip`
 * @param {ZipLimits} [limits] `maxEntryBytes` caps both the declared and the inflated size
 * @returns {Promise<Uint8Array>}
 * @throws {Error} over the limit, unsupported method, corrupt data, size or CRC mismatch
 */
export async function readEntry(bytes, entry, limits = {}) {
  const lim = { ...DEFAULT_LIMITS, ...limits };
  if (entry.usize > lim.maxEntryBytes) {
    throw new Error(`zip: "${entry.name}" declares ${entry.usize} bytes, over the limit of ${lim.maxEntryBytes}`);
  }
  const dv = view(bytes);
  if (entry.offset + 30 > bytes.length || dv.getUint32(entry.offset, true) !== SIG_LOCAL) {
    throw new Error(`zip: bad local header for "${entry.name}"`);
  }
  const start = entry.offset + 30 + dv.getUint16(entry.offset + 26, true) + dv.getUint16(entry.offset + 28, true);
  if (start + entry.csize > bytes.length) throw new Error(`zip: "${entry.name}" is truncated`);
  const data = bytes.subarray(start, start + entry.csize);
  let out;
  if (entry.method === 0) out = data;
  else if (entry.method === 8) out = await inflate(data, entry.usize, lim.maxEntryBytes, entry.name);
  else throw new Error(`zip: "${entry.name}" uses unsupported compression method ${entry.method}`);
  if (out.length !== entry.usize) throw new Error(`zip: "${entry.name}" has ${out.length} bytes, ${entry.usize} declared`);
  if (lim.verify && crc32(out) !== entry.crc) throw new Error(`zip: "${entry.name}" fails its CRC-32 check`);
  return out;
}

/**
 * Open an archive for reading by name. The total number of bytes inflated through one handle is capped.
 * @param {Uint8Array} bytes
 * @param {ZipLimits} [limits]
 * @returns {{ names: string[], has(name: string): boolean, bytes(name: string): Promise<Uint8Array>, text(name: string): Promise<string> }}
 */
export function openZip(bytes, limits = {}) {
  const lim = { ...DEFAULT_LIMITS, ...limits };
  const entries = listZip(bytes, lim);
  let total = 0;
  const read = async (name) => {
    const key = normaliseName(name);
    const entry = entries.get(key);
    if (!entry) throw new Error(`zip: no entry "${key}"`);
    if (total + entry.usize > lim.maxTotalBytes) throw new Error(`zip: total inflated size exceeds ${lim.maxTotalBytes} bytes`);
    const out = await readEntry(bytes, entry, lim);
    total += out.length;
    return out;
  };
  return {
    names: [...entries.keys()],
    has: (name) => entries.has(normaliseName(name)),
    bytes: read,
    text: async (name) => new TextDecoder().decode(await read(name)),
  };
}
