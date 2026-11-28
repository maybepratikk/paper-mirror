// A tiny Redis client over Upstash's REST API (what Vercel's Redis integration
// provides), plus an in-memory store for local development and tests.

class MemoryStore {
  #data = new Map();

  #get(key) {
    const entry = this.#data.get(key);
    if (entry && entry.expires <= Date.now()) { this.#data.delete(key); return undefined; }
    return entry;
  }

  async run(commands) {
    return commands.map(([name, key, ...args]) => {
      switch (name) {
        case 'GET': return this.#get(key)?.value ?? null;
        case 'DEL': return this.#data.delete(key) ? 1 : 0;
        case 'EXPIRE': {
          const entry = this.#get(key);
          if (!entry) return 0;
          entry.expires = Date.now() + Number(args[0]) * 1000;
          return 1;
        }
        case 'SET': {
          const [value, ...options] = args;
          if (options.includes('NX') && this.#get(key)) return null;
          const ex = options.indexOf('EX');
          this.#data.set(key, { value: String(value), expires: ex >= 0 ? Date.now() + Number(options[ex + 1]) * 1000 : Infinity });
          return 'OK';
        }
        default: throw new Error('Unsupported command ' + name);
      }
    });
  }
}

class RestStore {
  constructor(url, token) { this.url = url.replace(/\/$/, ''); this.token = token; }

  async run(commands) {
    const response = await fetch(this.url + '/pipeline', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    return (await response.json()).map((reply) => {
      if (reply.error) throw new Error('Store command failed: ' + reply.error);
      return reply.result;
    });
  }
}

let memory;
export function getStore() {
  const env = process.env;
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return new RestStore(url, token);
  if (env.PAPER_MIRROR_MEMORY_STORE === '1') return (memory ??= new MemoryStore());
  return null;
}
