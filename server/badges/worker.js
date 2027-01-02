// SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
// Umbra badges: who has which badge. Anyone can read, only the admin key can write.
const BADGES = ['umbi', 'umbra', 'phonk'];
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
};

const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } });

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

// ADMIN_KEY is @fmdava's, ADMIN_KEY_2 is the second admin's (optional, revocable on its own).
async function isAdmin(request, env) {
  const given = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  const hash = await sha256(given);
  for (const key of [env.ADMIN_KEY, env.ADMIN_KEY_2]) {
    if (!key) continue;
    const expected = await sha256(key);
    let diff = 0;
    for (let i = 0; i < hash.length; i++) diff |= hash[i] ^ expected[i];
    if (diff === 0) return true;
  }
  return false;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (new URL(request.url).pathname !== '/badges') return reply({ error: 'not found' }, 404);

    if (request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT username, badge FROM badges').all();
      return reply(Object.fromEntries(results.map((r) => [r.username, r.badge])));
    }
    if (request.method !== 'POST') return reply({ error: 'method not allowed' }, 405);
    if (!(await isAdmin(request, env))) return reply({ error: 'forbidden' }, 403);

    let body;
    try { body = await request.json(); } catch { return reply({ error: 'bad json' }, 400); }
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const badge = body?.badge ?? null;
    if (!/^[a-z0-9_]{4,32}$/.test(username)) return reply({ error: 'bad username' }, 400);
    if (badge !== null && !BADGES.includes(badge)) return reply({ error: 'bad badge' }, 400);

    if (badge === null) {
      await env.DB.prepare('DELETE FROM badges WHERE username = ?').bind(username).run();
    } else {
      await env.DB.prepare(
        "INSERT INTO badges (username, badge) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET badge = excluded.badge, updated_at = datetime('now')"
      ).bind(username, badge).run();
    }
    return reply({ ok: true, username, badge });
  },
};
