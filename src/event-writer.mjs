import { open } from 'node:fs/promises';
import { nowIso } from './util.mjs';

export class EventWriter {
  // mode 'append' (default) streams events of a live run; 'replace' starts the file over, for recorders
  // that rebuild a whole run from scratch each time (the Stop hook and the Codex watcher). Appending there
  // re-adds every event on each pass and the file grows without bound.
  constructor(path, { mode = 'append' } = {}) {
    if (mode !== 'append' && mode !== 'replace') {
      throw new Error(`EventWriter mode must be 'append' or 'replace', not ${JSON.stringify(mode)}`);
    }
    this.path = path;
    this.handlePromise = open(path, mode === 'replace' ? 'w' : 'a');
  }

  async write(type, data = {}) {
    const handle = await this.handlePromise;
    const event = {
      type,
      timestamp: nowIso(),
      ...data
    };
    await handle.appendFile(`${JSON.stringify(event)}\n`);
    return event;
  }

  async close() {
    const handle = await this.handlePromise;
    await handle.close();
  }
}
