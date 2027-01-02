// SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
// Umbra badges: a Telegram bot gives them out, clients read GET /badges.
const ADMINS = [7429400474, 5595347043];
const BADGES = { umbi: 'Умби', umbra: 'Амбра', phonk: 'Phonk' };

// Small talk, checked in order; the first pattern that matches answers.
const CHAT = [
  [/^\/(start|help)/, 'Привет! Я бот значков Umbra 👋\nПришли @username, и я покажу кнопки со значками. /list покажет, у кого что есть.'],
  [/привет|здаров|здравствуй|хай|салют|^ку(?![а-я])|hello|^hi(?![a-z])/, 'Привет-привет! 👋 Кому дать значок? Присылай @username.'],
  [/как (дела|ты|сам|жизнь)/, 'Отлично, значки начищены ✨ А у тебя как?'],
  [/кто ты|что ты умеешь|что умеешь/, 'Я UmbraConnect, выдаю значки Umbra: Умби, Амбра и Phonk.'],
  [/спасибо|спс|благодар/, 'Всегда пожалуйста 🫡'],
  [/пока|до свидания|спокойной/, 'До связи! 👋'],
];
const smallTalk = (text) => CHAT.find(([pattern]) => pattern.test(text.toLowerCase()))?.[1];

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
  if (!ADMINS.includes(msg.from.id)) {
    return send('Привет! Я бот значков Umbra. Выдаёт их только админ.');
  }
  if (text === '/list') {
    const rows = await list(env);
    return send(rows.map((r) => `@${r.username}: ${BADGES[r.badge]}`).join('\n') || 'Значков пока никому не выдано.');
  }
  const match = text.match(/^(?:@|(?:https:\/\/)?t\.me\/)([a-zA-Z0-9_]{4,32})$/);
  if (!match) {
    return send(smallTalk(text) || 'Я пока не такой разговорчивый 🙂 Пришли @username, чтобы выдать значок, или /list.');
  }

  const username = match[1].toLowerCase();
  const button = (label, badge) => ({ text: label, callback_data: `${badge}:${username}` });
  return send(`Какой значок дать @${username}?`, {
    reply_markup: {
      inline_keyboard: [
        Object.entries(BADGES).map(([badge, label]) => button(label, badge)),
        [button('Убрать значок', 'none')],
      ],
    },
  });
}

async function onButton(env, query) {
  await tg(env, 'answerCallbackQuery', { callback_query_id: query.id });
  if (!ADMINS.includes(query.from.id) || !query.message) return;
  const [badge, username] = String(query.data).split(':');
  if (!/^[a-z0-9_]{4,32}$/.test(username || '')) return;

  if (badge === 'none') {
    await env.DB.prepare('DELETE FROM badges WHERE username = ?').bind(username).run();
  } else if (Object.hasOwn(BADGES, badge)) {
    await env.DB.prepare(
      "INSERT INTO badges (username, badge) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET badge = excluded.badge, updated_at = datetime('now')"
    ).bind(username, badge).run();
  } else return;

  await tg(env, 'editMessageText', {
    chat_id: query.message.chat.id,
    message_id: query.message.message_id,
    text: badge === 'none' ? `У @${username} больше нет значка.` : `Готово: у @${username} значок «${BADGES[badge]}».`,
  });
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
