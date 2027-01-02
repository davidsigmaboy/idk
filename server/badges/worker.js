// SPDX-License-Identifier: GPL-2.0-or-later, see LICENSE and NOTICE.md.
// Umbra badges: only admins hand them out through a Telegram bot. Owners can gift
// theirs or swap with another owner. Clients read GET /badges.
const ADMINS = [7429400474, 5595347043];
const BADGES = { umbi: 'Умби', umbra: 'Амбра', phonk: 'Phonk' };

const REPO = 'https://github.com/davidsigmaboy/idk';
const ABOUT = 'Амбра (Umbra) — неофициальный клиент Telegram для iOS, Android и Linux со своими темами, настройками и значками. Не связан с Telegram.';

const btn = (text, data) => ({ text, callback_data: data });
const keyboard = (rows) => ({ reply_markup: { inline_keyboard: rows } });
const BACK = [btn('‹ Назад', 'menu:home')];

function menu(admin, own, offers) {
  const rows = [
    [btn('⬇️ Скачать Амбру', 'menu:download')],
    [btn('ℹ️ Об Амбре', 'menu:about'), btn('🎖 Мой значок', 'menu:mine')],
  ];
  if (offers) rows.unshift([btn(`📨 Предложения обмена (${offers})`, 'menu:offers')]);
  if (own) rows.unshift([btn('🎁 Подарить свой', 'menu:gift'), btn('🔄 Обменяться', 'menu:swap')]);
  if (admin) rows.unshift([btn('🏅 Выдать значок', 'menu:give'), btn('📋 У кого значки', 'menu:list')]);
  return keyboard(rows);
}

const run = (env, sql, ...args) => env.DB.prepare(sql).bind(...args).run();
const row = (env, sql, ...args) => env.DB.prepare(sql).bind(...args).first();
const badgeOf = async (env, username) =>
  username ? (await row(env, 'SELECT badge FROM badges WHERE username = ?', username))?.badge : undefined;
const offersTo = async (env, username) =>
  (await env.DB.prepare('SELECT from_user, from_badge, to_badge FROM offers WHERE to_user = ?').bind(username || '').all()).results;

// Remembers where to reach a user and what their next @username is for.
const remember = (env, user, chatId, action) =>
  user.username
    ? run(env, 'INSERT INTO users (username, chat_id, action) VALUES (?, ?, ?) ON CONFLICT(username) DO UPDATE SET chat_id = excluded.chat_id, action = excluded.action',
        user.username.toLowerCase(), chatId, action)
    : null;

// Bots can only write to people who have opened them.
async function notify(env, username, text, extra = {}) {
  const found = await row(env, 'SELECT chat_id FROM users WHERE username = ?', username);
  if (!found) return false;
  return (await tg(env, 'sendMessage', { chat_id: found.chat_id, text, ...extra })).ok;
}

const offerText = (from, offer) =>
  `@${from} предлагает обмен: его «${BADGES[offer.from_badge]}» на твой «${BADGES[offer.to_badge]}».`;
const offerButtons = (from) => [btn(`✅ @${from}`, `yes:${from}`), btn('❌ Отказаться', `no:${from}`)];

// What each menu button shows.
async function screen(env, page, user) {
  const admin = ADMINS.includes(user.id);
  const me = user.username?.toLowerCase();
  const own = await badgeOf(env, me);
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
    return [own ? `Твой значок: «${BADGES[own]}».` : 'У тебя пока нет значка.', keyboard([BACK])];
  }
  if (page === 'gift' && own) return [`Пришли @username, кому подарить «${BADGES[own]}».`, keyboard([BACK])];
  if (page === 'swap' && own) return ['Пришли @username того, с кем меняться. У него тоже должен быть значок.', keyboard([BACK])];
  if (page === 'offers') {
    const offers = await offersTo(env, me);
    return [
      offers.map((o) => offerText(o.from_user, o)).join('\n') || 'Предложений нет.',
      keyboard([...offers.slice(0, 10).map((o) => offerButtons(o.from_user)), BACK]),
    ];
  }
  if (page === 'give' && admin) return ['Пришли @username того, кому выдать или убрать значок.', keyboard([BACK])];
  if (page === 'list' && admin) {
    const rows = await list(env);
    return [rows.map((r) => `@${r.username}: ${BADGES[r.badge]}`).join('\n') || 'Значков пока никому не выдано.', keyboard([BACK])];
  }
  return ['Выберите действие:', menu(admin, own, (await offersTo(env, me)).length)];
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

// The confirmation shown after a regular gift/swap @username.
async function confirm(env, action, me, other) {
  const own = await badgeOf(env, me);
  const theirs = await badgeOf(env, other);
  if (!own) return ['У тебя нет значка.', keyboard([BACK])];
  if (other === me) return ['Это же ты сам 🙂', keyboard([BACK])];
  if (action === 'gift') {
    if (theirs) return [`У @${other} уже есть значок. Можно предложить обмен.`, keyboard([BACK])];
    return [`Подарить «${BADGES[own]}» пользователю @${other}? У тебя он пропадёт.`,
      keyboard([[btn('✅ Да, подарить', `gift:${other}`)], BACK])];
  }
  if (!theirs) return [`У @${other} нет значка, меняться не на что.`, keyboard([BACK])];
  if (theirs === own) return [`У @${other} такой же значок.`, keyboard([BACK])];
  return [`Предложить @${other} обмен: твой «${BADGES[own]}» на его «${BADGES[theirs]}»?`,
    keyboard([[btn('✅ Предложить', `offer:${other}`)], BACK])];
}

async function onMessage(env, msg) {
  const chat_id = msg.chat.id;
  const send = (text, extra = {}) => tg(env, 'sendMessage', { chat_id, text, ...extra });
  if (msg.chat.type !== 'private') return;

  const me = msg.from.username?.toLowerCase();
  const action = me ? (await row(env, 'SELECT action FROM users WHERE username = ?', me))?.action : null;
  await remember(env, msg.from, chat_id, null);

  const text = (msg.text || '').trim();
  const match = text.match(/^(?:@|(?:https:\/\/)?t\.me\/)([a-zA-Z0-9_]{4,32})$/);
  if (match && (action === 'gift' || action === 'swap')) {
    return send(...(await confirm(env, action, me, match[1].toLowerCase())));
  }
  if (!match || !ADMINS.includes(msg.from.id)) {
    return send(...(await screen(env, text === '/list' ? 'list' : 'home', msg.from)));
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

// Gifts and swaps. "me" always comes from Telegram, so nobody can move another user's badge.
async function onTrade(env, user, kind, other, edit) {
  const me = user.username?.toLowerCase();
  const done = (text) => edit(text, keyboard([BACK]));
  if (!me) return done('Сначала задай себе @username в настройках Telegram.');
  if (!/^[a-z0-9_]{4,32}$/.test(other || '') || other === me) return done('Так не получится.');

  if (kind === 'no') {
    const removed = await run(env, 'DELETE FROM offers WHERE from_user = ? AND to_user = ?', other, me);
    if (removed.meta.changes) await notify(env, other, `@${me} отказался от обмена.`);
    return done('Обмен отклонён.');
  }
  if (kind === 'yes') {
    const offer = await row(env, 'SELECT from_badge, to_badge FROM offers WHERE from_user = ? AND to_user = ?', other, me);
    if (!offer) return done('Это предложение уже не действует.');
    await run(env, 'DELETE FROM offers WHERE from_user = ? AND to_user = ?', other, me);
    // Swaps only if both still hold the badges the offer was about.
    const swapped = await run(env,
      `UPDATE badges SET badge = CASE username WHEN ?1 THEN ?4 ELSE ?2 END, updated_at = datetime('now')
       WHERE username IN (?1, ?3)
       AND (SELECT COUNT(*) FROM badges WHERE (username = ?1 AND badge = ?2) OR (username = ?3 AND badge = ?4)) = 2`,
      other, offer.from_badge, me, offer.to_badge);
    if (!swapped.meta.changes) return done('Значки уже изменились, обмен отменён.');
    await notify(env, other, `@${me} согласился: теперь у тебя «${BADGES[offer.to_badge]}».`);
    return done(`Готово: теперь у тебя «${BADGES[offer.from_badge]}».`);
  }

  const own = await badgeOf(env, me);
  if (!own) return done('У тебя нет значка.');
  if (kind === 'gift') {
    const moved = await run(env,
      `UPDATE badges SET username = ?1, updated_at = datetime('now')
       WHERE username = ?2 AND NOT EXISTS (SELECT 1 FROM badges WHERE username = ?1)`,
      other, me);
    if (!moved.meta.changes) return done(`У @${other} уже есть значок.`);
    await notify(env, other, `@${me} подарил тебе значок «${BADGES[own]}» 🎁`);
    return done(`Готово: «${BADGES[own]}» теперь у @${other}.`);
  }

  const theirs = await badgeOf(env, other);
  if (!theirs || theirs === own) return done('Меняться не на что.');
  await run(env,
    'INSERT INTO offers (from_user, to_user, from_badge, to_badge) VALUES (?, ?, ?, ?) ON CONFLICT(from_user) DO UPDATE SET to_user = excluded.to_user, from_badge = excluded.from_badge, to_badge = excluded.to_badge',
    me, other, own, theirs);
  const sent = await notify(env, other, offerText(me, { from_badge: own, to_badge: theirs }), keyboard([offerButtons(me)]));
  return done(sent
    ? `Предложение отправлено @${other}.`
    : `Предложение сохранено. Попроси @${other} открыть этого бота: оно будет у него в меню.`);
}

async function onButton(env, query) {
  await tg(env, 'answerCallbackQuery', { callback_query_id: query.id });
  if (!query.message) return;
  const [badge, username] = String(query.data).split(':');
  const edit = (text, extra = {}) =>
    tg(env, 'editMessageText', { chat_id: query.message.chat.id, message_id: query.message.message_id, text, ...extra });
  await remember(env, query.from, query.message.chat.id, badge === 'menu' && (username === 'gift' || username === 'swap') ? username : null);
  if (badge === 'menu') return edit(...(await screen(env, username, query.from)));
  if (['gift', 'offer', 'yes', 'no'].includes(badge)) return onTrade(env, query.from, badge, username, edit);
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
