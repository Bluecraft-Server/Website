export interface ServerStatusSnapshot {
  online: boolean;
  playersOnline: number;
  playersMax: number;
  version: string;
  motd: string;
  latencyMs: number | null;
  checkedAt: string;
  source: 'mcsrvstat' | 'mcstatus' | 'fallback';
}

const CACHE_TTL_MS = 20_000;
let cachedSnapshot: { key: string; timestamp: number; data: ServerStatusSnapshot } | null = null;
let inflightPromise: Promise<ServerStatusSnapshot> | null = null;

function formatTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

async function fetchWithTimeout(url: string, timeoutMs = 6500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: 'no-store' });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function queryServerStatus(
  host: string,
  port: number,
  forceRefresh = false,
): Promise<ServerStatusSnapshot> {
  const key = `${host}:${port}`;
  const now = Date.now();

  if (!forceRefresh && cachedSnapshot && cachedSnapshot.key === key && now - cachedSnapshot.timestamp < CACHE_TTL_MS) {
    return cachedSnapshot.data;
  }

  if (!forceRefresh && inflightPromise) {
    return inflightPromise;
  }

  const run = async (): Promise<ServerStatusSnapshot> => {
    const start = performance.now();

    // Primary: mcsrvstat.us v3
    try {
      const res = await fetchWithTimeout(`https://api.mcsrvstat.us/3/${encodeURIComponent(key)}`);
      if (res.ok) {
        const json = await res.json();
        const elapsed = Math.round(performance.now() - start);
        const online = Boolean(json?.online);
        const motdLines = Array.isArray(json?.motd?.clean) ? json.motd.clean : [];
        const snapshot: ServerStatusSnapshot = {
          online,
          playersOnline: Number(json?.players?.online ?? 0),
          playersMax: Number(json?.players?.max ?? 0),
          version: typeof json?.version === 'string' && json.version ? json.version : 'Minecraft',
          motd: motdLines.join(' ').trim() || (online ? 'Bluecraft Server 在线运行中' : '服务器当前离线或维护中'),
          latencyMs: online ? elapsed : null,
          checkedAt: formatTimeNow(),
          source: 'mcsrvstat',
        };
        cachedSnapshot = { key, timestamp: Date.now(), data: snapshot };
        return snapshot;
      }
    } catch {
      // Fall through to backup endpoint
    }

    // Backup: mcstatus.io v2
    try {
      const start2 = performance.now();
      const res = await fetchWithTimeout(`https://api.mcstatus.io/v2/status/java/${encodeURIComponent(key)}`);
      if (res.ok) {
        const json = await res.json();
        const elapsed = Math.round(performance.now() - start2);
        const online = Boolean(json?.online);
        const snapshot: ServerStatusSnapshot = {
          online,
          playersOnline: Number(json?.players?.online ?? 0),
          playersMax: Number(json?.players?.max ?? 0),
          version: typeof json?.version?.name_clean === 'string' && json.version.name_clean ? json.version.name_clean : 'Minecraft',
          motd: typeof json?.motd?.clean === 'string' && json.motd.clean.trim()
            ? json.motd.clean.replace(/\s+/g, ' ').trim()
            : (online ? 'Bluecraft Server 在线运行中' : '服务器当前离线或维护中'),
          latencyMs: online ? elapsed : null,
          checkedAt: formatTimeNow(),
          source: 'mcstatus',
        };
        cachedSnapshot = { key, timestamp: Date.now(), data: snapshot };
        return snapshot;
      }
    } catch {
      // Fall through to offline fallback
    }

    const fallback: ServerStatusSnapshot = {
      online: false,
      playersOnline: 0,
      playersMax: 0,
      version: '—',
      motd: '状态监测服务暂不可达，请稍后刷新或直接进服尝试',
      latencyMs: null,
      checkedAt: formatTimeNow(),
      source: 'fallback',
    };
    cachedSnapshot = { key, timestamp: Date.now(), data: fallback };
    return fallback;
  };

  inflightPromise = run().finally(() => {
    inflightPromise = null;
  });
  return inflightPromise;
}

export function broadcastServerStatus(snapshot: ServerStatusSnapshot): void {
  window.dispatchEvent(new CustomEvent<ServerStatusSnapshot>('bc:server-status', { detail: snapshot }));
}
