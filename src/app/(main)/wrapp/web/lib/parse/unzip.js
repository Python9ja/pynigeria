// lib/parse/unzip.js
// Minimal ZIP reader that runs in the browser — no dependencies.
// Supports "stored" (method 0) and "deflate" (method 8) entries, which covers
// WhatsApp exports. Extracts only .txt entries (the chat text files).

const EOCD = 0x06054b50; // "PK\x05\x06"
const CENTRAL = 0x02014b50; // "PK\x01\x02"
const LOCAL = 0x04034b50; // "PK\x03\x04"

function findEOCD(view) {
  // EOCD is at least 22 bytes, typically at the end of the file
  const len = view.byteLength;
  for (let i = len - 22; i >= 0; i--) {
    if (view.getUint32(i, true) === EOCD) return i;
  }
  return -1;
}

/**
 * Unzip a File/Blob and return the .txt entries.
 * @param {Blob} file
 * @returns {Promise<{name: string, content: string, type: 'zip-entry'}[]>}
 */
export async function unzipFile(file) {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  const eocd = findEOCD(view);
  if (eocd === -1) throw new Error('Not a ZIP file (missing end-of-central-directory).');

  const totalEntries = view.getUint16(eocd + 10, true);
  const centralOffset = view.getUint32(eocd + 16, true);

  const decoder = new TextDecoder('utf-8');
  const out = [];

  let p = centralOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(p, true) !== CENTRAL) break;

    const method = view.getUint16(p + 10, true);
    const compSize = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const localOffset = view.getUint32(p + 42, true);

    const name = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;

    if (!name.endsWith('.txt')) continue;

    // Read the local file header to find where the compressed data starts
    const lNameLen = view.getUint16(localOffset + 26, true);
    const lExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    let data = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 8) {
      // deflate
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Blob([data]).stream().pipeThrough(ds);
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else if (method !== 0) {
      // unsupported compression
      continue;
    }

    out.push({ name, content: decoder.decode(data), type: 'zip-entry' });
  }

  return out;
}
