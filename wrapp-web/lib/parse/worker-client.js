// lib/parse/worker-client.js
// Connects file uploads to the parser worker with streaming, progress, and error handling.

export class ParserWorkerClient {
  constructor() {
    this.worker = null;
    this.onProgress = null;
    this.onStats = null;
    this.onError = null;
    this._onMessage = this._onMessage.bind(this);
  }

  init(options = {}) {
    const { dateOrder, utcOffsetMinutes = 60 } = options;
    if (!dateOrder) {
      throw new Error('dateOrder is required: MDY or DMY');
    }

    if (this.worker) {
      this.worker.terminate();
    }

    this.worker = new Worker(
      URL.createObjectURL(
        new Blob([`
          importScripts('/lib/parse/parseChat.worker.js');
        `], { type: 'application/javascript' })
      )
    );

    try {
      this.worker.postMessage({
        type: 'init',
        payload: { dateOrder, utcOffsetMinutes },
      });
    } catch (e) {
      this.worker = new Worker('/lib/parse/parseChat.worker.js');
      this.worker.postMessage({
        type: 'init',
        payload: { dateOrder, utcOffsetMinutes },
      });
    }

    this.worker.addEventListener('message', this._onMessage);
    this.worker.addEventListener('error', (e) => {
      this.onError?.(e);
    });

    return this;
  }

  _onMessage(e) {
    const msg = e.data;
    if (msg.type === 'stats') {
      this.onStats?.(msg.stats);
    } else if (msg.type === 'progress') {
      this.onProgress?.(msg);
    }
  }

  async processFile(file, options = {}) {
    const {
      dateOrder,
      utcOffsetMinutes = 60,
      maxLines = 3000,
    } = options;

    if (!dateOrder) {
      throw new Error('dateOrder must be provided after format detection');
    }

    this.init({ dateOrder, utcOffsetMinutes });

    let lineCount = 0;
    const reader = file.stream().pipeThrough(new TextDecoderStream('utf-8')).getReader();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done && buffer) {
        const lines = buffer.split('\n');
        for (const line of lines) {
          if (line) {
            this.worker.postMessage({ type: 'line', payload: { line } });
            lineCount++;
          }
        }
        break;
      }

      buffer += value;
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line) {
          this.worker.postMessage({ type: 'line', payload: { line } });
          lineCount++;

          if (lineCount % 1000 === 0) {
            this.onProgress?.({ type: 'progress', lineCount });
          }
        }
      }
    }

    this.worker.postMessage({ type: 'end' });

    return new Promise((resolve, reject) => {
      const handler = (e) => {
        if (e.data.type === 'stats') {
          this.worker.removeEventListener('message', handler);
          resolve({ stats: e.data.stats, lineCount });
        }
      };
      this.worker.addEventListener('message', handler);
    });
  }

  async _readFirstLines(file, lineCount) {
    const reader = file.stream().pipeThrough(new TextDecoderStream('utf-8')).getReader();
    let buffer = '';
    const lines = [];

    while (lines.length < lineCount) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += value;
      const newLines = buffer.split('\n');
      buffer = newLines.pop();

      for (const line of newLines) {
        if (line) {
          lines.push(line);
          if (lines.length >= lineCount) break;
        }
      }
    }

    return lines;
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}
