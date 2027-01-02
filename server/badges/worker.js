// SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
// Umbra badges: a Telegram bot gives them out, clients read GET /badges.
const ADMINS = [7429400474, 5595347043];
const BADGES = { umbi: 'Умби', umbra: 'Амбра', phonk: 'Phonk' };

const REPO = 'https://github.com/davidsigmaboy/idk';
const ABOUT = 'Амбра (Umbra) — неофициальный клиент Telegram для iOS, Android и Linux со своими темами, настройками и значками. Не связан с Telegram.';

const btn = (text, data) => ({ text, callback_data: data });
const keyboard = (rows) => ({ reply_markup: { inline_keyboard: rows } });
const BACK = [btn('‹ Назад', 'menu:home')];

function menu(admin) {
  const rows = [
    [btn('⬇️ Скачать Амбру', 'menu:download')],
    [btn('ℹ️ Об Амбре', 'menu:about'), btn('🎖 Мой значок', 'menu:mine')],
  ];
  if (admin) rows.unshift([btn('🏅 Выдать значок', 'menu:give'), btn('📋 У кого значки', 'menu:list')]);
  return keyboard(rows);
}

// What each menu button shows.
async function screen(env, page, user) {
  const admin = ADMINS.includes(user.id);
  if (page === 'download') {
    return ['Выберите платформу:', keyboard([
      [{ text: 'iOS (IPA)', url: `${REPO}/releases/download/ios-51/Umbra.ipa` }],
      [{ text: 'Android (нужен вход в GitHub)', url: `${REPO}/actions/workflows/umbra-android-neko.yml` }],
      [{ text: 'Linux', url: `${REPO}/releases` }],
      BACK,
    ])];
  }
  if (page === 'about') return [ABOUT, keyboard([BACK])];
  if (page === 'mine') {
    const own = (await list(env)).find((r) => r.username === user.username?.toLowerCase());
    return [own ? `Твой значок: «${BADGES[own.badge]}».` : 'У тебя пока нет значка.', keyboard([BACK])];
  }
  if (page === 'give' && admin) return ['Пришли @username того, кому выдать или убрать значок.', keyboard([BACK])];
  if (page === 'list' && admin) {
    const rows = await list(env);
    return [rows.map((r) => `@${r.username}: ${BADGES[r.badge]}`).join('\n') || 'Значков пока никому не выдано.', keyboard([BACK])];
  }
  return ['Выберите действие:', menu(admin)];
}

const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });

// Telegram sends this back with every update, so nobody else can fake one.
async function hookSecret(env) {
  const data = new TextEncoder().encode('umbra-hook:' + env.BOT_TOKEN);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function tg(env, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

const list = async (env) =>
  (await env.DB.prepare('SELECT username, badge FROM badges ORDER BY username').all()).results;

async function onMessage(env, msg) {
  const chat_id = msg.chat.id;
  const send = (text, extra = {}) => tg(env, 'sendMessage', { chat_id, text, ...extra });
  if (msg.chat.type !== 'private') return;

  const text = (msg.text || '').trim();
  const match = text.match(/^(?:@|(?:https:\/\/)?t\.me\/)([a-zA-Z0-9_]{4,32})$/);
  if (!match || !ADMINS.includes(msg.from.id)) {
    const [reply_text, extra] = await screen(env, text === '/list' ? 'list' : 'home', msg.from);
    return send(reply_text, extra);
  }

  const username = match[1].toLowerCase();
  return send(`Какой значок дать @${username}?`, {
    reply_markup: {
      inline_keyboard: [
        Object.entries(BADGES).map(([badge, label]) => btn(label, `${badge}:${username}`)),
        [btn('Убрать значок', `none:${username}`)],
        BACK,
      ],
    },
  });
}

async function onButton(env, query) {
  await tg(env, 'answerCallbackQuery', { callback_query_id: query.id });
  if (!query.message) return;
  const [badge, username] = String(query.data).split(':');
  const edit = (text, extra = {}) =>
    tg(env, 'editMessageText', { chat_id: query.message.chat.id, message_id: query.message.message_id, text, ...extra });
  if (badge === 'menu') return edit(...(await screen(env, username, query.from)));
  if (!ADMINS.includes(query.from.id)) return;
  if (!/^[a-z0-9_]{4,32}$/.test(username || '')) return;

  if (badge === 'none') {
    await env.DB.prepare('DELETE FROM badges WHERE username = ?').bind(username).run();
  } else if (Object.hasOwn(BADGES, badge)) {
    await env.DB.prepare(
      "INSERT INTO badges (username, badge) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET badge = excluded.badge, updated_at = datetime('now')"
    ).bind(username, badge).run();
  } else return;

  await edit(
    badge === 'none' ? `У @${username} больше нет значка.` : `Готово: у @${username} значок «${BADGES[badge]}».`,
    keyboard([BACK])
  );
}

export default {
  async fetch(request, env) {
    // The secret is easy to type as "Bot_token" in the dashboard, so the name's case doesn't matter.
    const name = Object.keys(env).find((key) => key.trim().toUpperCase() === 'BOT_TOKEN');
    env = { DB: env.DB, BOT_TOKEN: name && String(env[name]).trim() };
    const url = new URL(request.url);

    if (url.pathname === '/badges' && request.method === 'GET') {
      return reply(Object.fromEntries((await list(env)).map((r) => [r.username, r.badge])));
    }
    if (!env.BOT_TOKEN) return reply({ error: 'BOT_TOKEN is not set' }, 503);

    // Open once after setting BOT_TOKEN: points the bot at this worker.
    // The bare address does it too, so the dashboard's "Visit" button is enough.
    if (url.pathname === '/setup' || url.pathname === '/') {
      const res = await tg(env, 'setWebhook', {
        url: `${url.origin}/telegram`,
        secret_token: await hookSecret(env),
        allowed_updates: ['message', 'callback_query'],
      });
      return reply({ ok: res.ok, description: res.description });
    }

    if (url.pathname === '/telegram' && request.method === 'POST') {
      if (request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== (await hookSecret(env))) {
        return reply({ error: 'forbidden' }, 403);
      }
      const update = await request.json();
      if (update.message?.from) await onMessage(env, update.message);
      if (update.callback_query) await onButton(env, update.callback_query);
      return reply({ ok: true });
    }
    return reply({ error: 'not found' }, 404);
  },
};
