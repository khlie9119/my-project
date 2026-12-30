const STATE_ID = 'main';
const MAX_PAYLOAD_BYTES = 1_800_000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function checkPasscode(request, env) {
  const required = typeof env.LOUNGE_PASSCODE === 'string' && env.LOUNGE_PASSCODE.length > 0;
  if (!required) return true;
  const provided = request.headers.get('x-lounge-passcode') || '';
  return safeEqual(provided, env.LOUNGE_PASSCODE);
}

async function ensureTable(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS lounge_state (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL
    )`
  ).run();
}

async function readState(db) {
  return db
    .prepare('SELECT data, version, updated_at FROM lounge_state WHERE id = ?')
    .bind(STATE_ID)
    .first();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const hasDb = Boolean(env.DB);
      const passcodeRequired = typeof env.LOUNGE_PASSCODE === 'string' && env.LOUNGE_PASSCODE.length > 0;

      if (url.pathname === '/api/status' && request.method === 'GET') {
        if (!hasDb) {
          return json({ ok: true, cloud: false, passcodeRequired: false, version: 0 });
        }
        try {
          await ensureTable(env.DB);
          const row = await env.DB
            .prepare('SELECT version, updated_at FROM lounge_state WHERE id = ?')
            .bind(STATE_ID)
            .first();
          return json({
            ok: true,
            cloud: true,
            passcodeRequired,
            version: row ? Number(row.version) : 0,
            updatedAt: row ? Number(row.updated_at) : 0
          });
        } catch (error) {
          console.error('D1 status error:', error);
          return json({ ok: false, cloud: false, error: 'Database unavailable' }, 503);
        }
      }

      if (!hasDb) {
        return json({ ok: false, cloud: false, error: 'D1 database binding "DB" is not configured yet.' }, 503);
      }

      if (!checkPasscode(request, env)) {
        return json({ ok: false, passcodeRequired: true, error: 'Passcode required' }, 401);
      }

      if (url.pathname === '/api/state' && request.method === 'GET') {
        try {
          await ensureTable(env.DB);
          const row = await readState(env.DB);
          if (!row) {
            return json({ ok: true, data: null, version: 0, updatedAt: 0 });
          }
          return json({
            ok: true,
            data: JSON.parse(row.data),
            version: Number(row.version),
            updatedAt: Number(row.updated_at)
          });
        } catch (error) {
          console.error('D1 read error:', error);
          return json({ ok: false, error: 'Failed to read lounge state' }, 500);
        }
      }

      if (url.pathname === '/api/state' && request.method === 'PUT') {
        try {
          const rawBody = await request.text();
          if (rawBody.length > MAX_PAYLOAD_BYTES) {
            return json({ ok: false, error: 'Payload too large' }, 413);
          }

          let payload;
          try {
            payload = JSON.parse(rawBody);
          } catch {
            return json({ ok: false, error: 'Invalid JSON body' }, 400);
          }

          if (!payload || typeof payload.data !== 'object' || payload.data === null || !Array.isArray(payload.data.circles)) {
            return json({ ok: false, error: 'Invalid state shape' }, 400);
          }

          const serialized = JSON.stringify(payload.data);
          if (serialized.length > MAX_PAYLOAD_BYTES) {
            return json({ ok: false, error: 'State payload too large' }, 413);
          }

          const expectedVersion = Number.isInteger(payload.baseVersion) ? payload.baseVersion : null;
          const now = Date.now();
          await ensureTable(env.DB);

          const existing = await readState(env.DB);
          if (!existing) {
            await env.DB
              .prepare('INSERT INTO lounge_state (id, data, version, updated_at) VALUES (?, ?, 1, ?)')
              .bind(STATE_ID, serialized, now)
              .run();
            return json({ ok: true, version: 1, updatedAt: now });
          }

          const currentVersion = Number(existing.version);
          if (expectedVersion !== null && expectedVersion !== currentVersion) {
            return json(
              {
                ok: false,
                conflict: true,
                version: currentVersion,
                updatedAt: Number(existing.updated_at),
                data: JSON.parse(existing.data)
              },
              409
            );
          }

          const nextVersion = currentVersion + 1;
          const result = await env.DB
            .prepare('UPDATE lounge_state SET data = ?, version = ?, updated_at = ? WHERE id = ? AND version = ?')
            .bind(serialized, nextVersion, now, STATE_ID, currentVersion)
            .run();

          if (!result.meta || result.meta.changes === 0) {
            const latest = await readState(env.DB);
            return json(
              {
                ok: false,
                conflict: true,
                version: latest ? Number(latest.version) : currentVersion,
                updatedAt: latest ? Number(latest.updated_at) : now,
                data: latest ? JSON.parse(latest.data) : null
              },
              409
            );
          }

          return json({ ok: true, version: nextVersion, updatedAt: now });
        } catch (error) {
          console.error('D1 write error:', error);
          return json({ ok: false, error: 'Failed to save lounge state' }, 500);
        }
      }

      return json({ ok: false, error: 'Not found' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
