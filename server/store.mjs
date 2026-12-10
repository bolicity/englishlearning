// Production data is persisted in Supabase. Local development uses SQLite, never Vercel /tmp.
let local;
async function db() {
  if (!local) {
    const { DatabaseSync } = await import('node:sqlite');
    const { mkdirSync } = await import('node:fs');
    mkdirSync('work', { recursive: true });
    local = new DatabaseSync(process.env.LOCAL_DB_PATH || 'work/chinese-v4.sqlite');
    local.exec('CREATE TABLE IF NOT EXISTS records (kind TEXT, learner TEXT, id TEXT, value TEXT NOT NULL, PRIMARY KEY(kind,learner,id))');
  }
  return local;
}
export const cloudReady = () => !!(process.env.CHINESE_V4_SUPABASE_URL && process.env.CHINESE_V4_SUPABASE_ANON_KEY && process.env.CHINESE_V4_DB_GATEWAY_SECRET);
export async function store(action, learner, data = {}) {
  if (cloudReady()) {
    const r = await fetch(`${process.env.CHINESE_V4_SUPABASE_URL}/rest/v1/rpc/chinese_v4_gateway`, { method: 'POST', signal: AbortSignal.timeout(12000), headers: { apikey: process.env.CHINESE_V4_SUPABASE_ANON_KEY, Authorization: `Bearer ${process.env.CHINESE_V4_SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_secret: process.env.CHINESE_V4_DB_GATEWAY_SECRET, p_action: action, p_learner: learner, p_data: data }) });
    if (!r.ok) throw new Error('DATABASE_UNAVAILABLE');
    return r.json();
  }
  if (process.env.VERCEL) throw new Error('DATABASE_NOT_CONFIGURED');
  const conn = await db();
  if (action === 'get') return conn.prepare('SELECT value FROM records WHERE kind=? AND learner=? AND id=?').get(data.kind, learner, data.id)?.value ? JSON.parse(conn.prepare('SELECT value FROM records WHERE kind=? AND learner=? AND id=?').get(data.kind, learner, data.id).value) : null;
  if (action === 'list') return conn.prepare('SELECT value FROM records WHERE kind=? AND learner=?').all(data.kind, learner).map(r => JSON.parse(r.value));
  if (action === 'limit') {
    const hour = new Date().toISOString().slice(0, 13); const id = `${data.scope || 'score'}:${hour}`;
    conn.exec('BEGIN IMMEDIATE');
    try { const old = conn.prepare('SELECT value FROM records WHERE kind=? AND learner=? AND id=?').get('limit', learner, id); const count = old ? JSON.parse(old.value).count : 0; if (count >= data.max) throw new Error('RATE_LIMIT'); conn.prepare('INSERT OR REPLACE INTO records VALUES(?,?,?,?)').run('limit', learner, id, JSON.stringify({ count: count + 1 })); conn.exec('COMMIT'); return true; } catch (e) { conn.exec('ROLLBACK'); throw e; }
  }
  if (action === 'save') {
    conn.prepare('INSERT INTO records VALUES(?,?,?,?) ON CONFLICT(kind,learner,id) DO NOTHING').run(data.kind, learner, data.id, JSON.stringify(data.value));
    return JSON.parse(conn.prepare('SELECT value FROM records WHERE kind=? AND learner=? AND id=?').get(data.kind, learner, data.id).value);
  }
  throw new Error('STORE_ACTION');
}
