#!/usr/bin/env node
// runParser.js — minimal Node harness for the parser worker.
import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { Worker } from 'worker_threads';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const workerPath = path.join(process.cwd(), 'lib', 'parse', 'parseChat.worker.js');
let worker = new Worker(workerPath);

worker.on('message', (msg) => {
  if (msg.type === 'stats') {
    console.log('Parser finished. Stats:', msg.stats);
    worker.terminate();
  }
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
  worker.terminate();
});

async function detectFormatFromFile(filePath, lineCount = 5000) {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  let lines = [];
  let count = 0;
  for await (const line of rl) {
    lines.push(line);
    count++;
    if (count >= lineCount) break;
  }
  const { parseChat } = await import('./lib/parse/parseChat.js');
  const fmt = parseChat.detectFormat(lines);
  return fmt.dateOrder;
}

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node runParser.js <path-to-txt-file>');
  process.exit(1);
}

const dateOrder = await detectFormatFromFile(filePath);
if (!dateOrder) {
  console.error('Could not detect date order in file.');
  process.exit(1);
}
console.log(`Detected dateOrder: ${dateOrder}`);

worker.postMessage({ type: 'init', payload: { dateOrder } });

const fileStream = fs.createReadStream(filePath);
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
for await (const line of rl) {
  worker.postMessage({ type: 'line', payload: { line } });
}
worker.postMessage({ type: 'end' });
