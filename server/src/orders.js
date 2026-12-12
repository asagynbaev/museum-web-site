import crypto from 'node:crypto';

import { config } from './config.js';
import { orders } from './db.js';
import { kicb, KicbError, QR_STATUS, QR_STATUS_NAME } from './kicb.js';
import { sendTicket } from './mailer.js';
import { assertBookable, entryWindow, httpError } from './slots.js';
import { priceCart, CURRENCY } from './tariffs.js';

/** Не дёргаем банк чаще, чем раз в 1.5 с на заказ — фронт опрашивает нас чаще. */
const CHECK_THROTTLE_MS = 1500;
/** Статус 0 (NotFound) сразу после создания — банк ещё не разнёс QR. Ждём. */
const NOT_FOUND_GRACE_MS = 60_000;
/**
 * Сколько ещё ждём заказ, который на момент истечения QR был в InProgress:
 * человек уже подтверждает списание в приложении банка, и отмена в этот момент
 * рискует снять деньги без билета.
 */
const IN_FLIGHT_GRACE_MS = 5 * 60_000;

const TERMINAL_STATUSES = new Set(['paid', 'failed', 'expired', 'cancelled']);

/** id заказа уходит в банк как есть, ограничение — MAX(36) (раздел 3.1). */
function newOrderId() {
  return `aim-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

/**
 * Код билета: без похожих символов, без дефисов и пробелов. Турникетный
 * считыватель кладёт весь скан QR в поле «Card No.» как есть и ругается на
 * что угодно, кроме букв и цифр, — поэтому чисто буквенно-цифровой код.
 */
function newTicketCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) =>
    Array.from(crypto.randomBytes(n), (b) => alphabet[b % alphabet.length]).join('');
  return `AIM${pick(4)}${pick(4)}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function normaliseEmail(raw) {
  const email = String(raw ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    const err = new Error('Некорректный e-mail');
    err.statusCode = 400;
    throw err;
  }
  return email;
}

/**
 * Создаёт заказ на сеанс и получает QR у банка. Сумму считает `priceCart` —
 * из тела запроса берутся только id тарифов, количества и сеанс.
 */
export async function createOrder({ items, email, lang, slot }) {
  const cart = priceCart(items);
  return createPricedOrder({ ...cart, email, lang, slot: assertBookable(slot) });
}

/**
 * То же самое, но без прайс-листа: админ сам называет сумму. Нужен, чтобы
 * прогнать боевой контур банка на минимальной сумме (1 сом), не трогая
 * настоящие цены на витрине. Доступ — только через /api/admin/*.
 */
export async function createTestOrder({ amountSom, email, lang }) {
  const amount = Math.round(Number(amountSom) * 100);
  if (!Number.isFinite(amount) || amount < 1 || amount > 100_000) {
    const err = new Error('amountSom должен быть от 0.01 до 1000');
    err.statusCode = 400;
    throw err;
  }
  return createPricedOrder({
    amount,
    seats: 1,
    items: [{ tariff: 'test', qty: 1, price: amount }],
    email,
    lang,
  });
}

/**
 * Общая часть createOrder/createTestOrder: запись в базу (с бронью мест, если
 * есть сеанс), потом звонок в банк за QR.
 *
 * Порядок важен: места бронируются ДО банка. Если бы мы сначала шли за QR, а
 * потом проверяли остаток, два покупателя последних мест оба получили бы QR —
 * а проверка между ними прошла бы у обоих.
 */
async function createPricedOrder({ amount, seats, items, email, lang, slot = null }) {
  const address = normaliseEmail(email);

  // Простой предохранитель от накрутки: не больше 5 живых заказов на адрес.
  if (orders.openCountForEmail(address, 10 * 60_000) >= 5) {
    const err = new Error('Слишком много незавершённых заказов. Завершите или отмените их.');
    err.statusCode = 429;
    throw err;
  }

  const now = Date.now();
  const id = newOrderId();

  const row = {
    id,
    created_at: now,
    updated_at: now,
    expires_at: now + config.orderTtlMs,
    status: 'pending',
    amount,
    currency: CURRENCY,
    seats,
    items,
    email: address,
    lang: ['ru', 'ky', 'en'].includes(lang) ? lang : 'ru',
    qr_link: null,
    slot,
  };

  if (slot) {
    const res = orders.reserve(row, config.slots.capacity);
    if (!res.ok) {
      throw httpError(
        409,
        'slot_full',
        res.remaining > 0
          ? `На этот сеанс осталось мест: ${res.remaining}`
          : 'На этот сеанс мест не осталось',
        { remaining: res.remaining }
      );
    }
  } else {
    orders.insert(row);
  }

  // Сумма уходит в банк в сомах: decimal NUMERIC(10,2).
  let link;
  try {
    link = await kicb.getLink({ id, amount: amount / 100 });
  } catch (err) {
    // QR не выдан — бронь снимаем сразу, не дожидаясь истечения заказа.
    orders.setStatus(id, 'failed', { error: `GetLink: ${err.message}` });
    throw err;
  }

  return orders.setQrLink(id, link.qrLink, link.currency || CURRENCY);
}

/**
 * Приводит локальный статус заказа в соответствие с банком.
 * Вызывается и из запроса браузера, и из фонового поллера.
 */
export async function syncOrder(order) {
  if (!order || TERMINAL_STATUSES.has(order.status)) return order;

  // Время QR вышло — гасим его в банке, чтобы не оплатили просроченный.
  // Но не тогда, когда банк уже говорит «платёж идёт»: человек стоит в
  // приложении банка и подтверждает списание, обрывать его на полпути нельзя —
  // деньги могут уйти, а билета не будет. Такому заказу даём отдельный запас.
  const inFlight = order.kicb_status === QR_STATUS.IN_PROGRESS;
  const deadline = order.expires_at + (inFlight ? IN_FLIGHT_GRACE_MS : 0);

  if (Date.now() > deadline) {
    try {
      await kicb.abortPayment(order.id);
    } catch (err) {
      // QR мог уже протухнуть на стороне банка — это не повод падать.
      if (!(err instanceof KicbError)) throw err;
    }
    if (inFlight) {
      console.warn(`Заказ ${order.id}: платёж висел в InProgress дольше запаса, гасим QR`);
    }
    return orders.setStatus(order.id, 'expired', { kicbStatus: order.kicb_status });
  }

  if (order.last_checked_at && Date.now() - order.last_checked_at < CHECK_THROTTLE_MS) {
    return order;
  }

  let state;
  try {
    state = await kicb.checkStatus(order.id);
  } catch (err) {
    // Банк недоступен — оставляем статус как есть, фронт продолжит опрашивать.
    orders.touchChecked(order.id);
    return orders.setStatus(order.id, order.status, {
      kicbStatus: order.kicb_status,
      error: err.message,
    });
  }

  // Историю платежа в БД не храним — достаточно следа в журнале: по нему потом
  // видно, дошёл ли банк до Success и на каком шаге всё встало.
  if (state.status !== order.kicb_status) {
    const was = QR_STATUS_NAME[order.kicb_status] ?? order.kicb_status ?? '—';
    console.info(`Заказ ${order.id}: банк ${was} → ${QR_STATUS_NAME[state.status] ?? state.status}`);
  }

  switch (state.status) {
    case QR_STATUS.SUCCESS: {
      const code = newTicketCode();
      // markPaid отдаёт true только тому, кто реально совершил переход, —
      // письмо уходит один раз даже при гонке поллера и браузера.
      if (orders.markPaid(order.id, code)) {
        deliverTicket(orders.byId(order.id));
      }
      return orders.byId(order.id);
    }

    case QR_STATUS.FAILED:
      return orders.setStatus(order.id, 'failed', {
        kicbStatus: state.status,
        error: state.description,
      });

    case QR_STATUS.IN_PROGRESS:
      return orders.setStatus(order.id, 'processing', { kicbStatus: state.status });

    case QR_STATUS.NOT_FOUND:
      // Молодой заказ — банк ещё не успел; старый — QR потерян, это провал.
      if (Date.now() - order.created_at > NOT_FOUND_GRACE_MS) {
        return orders.setStatus(order.id, 'failed', {
          kicbStatus: state.status,
          error: 'QR не найден на стороне банка',
        });
      }
      orders.touchChecked(order.id);
      return orders.byId(order.id);

    default:
      return orders.setStatus(order.id, 'pending', { kicbStatus: state.status });
  }
}

/** Отмена по кнопке «закрыть». Оплаченный заказ отменить нельзя. */
export async function cancelOrder(order) {
  if (order.status === 'paid') return order;
  if (TERMINAL_STATUSES.has(order.status)) return order;

  try {
    await kicb.abortPayment(order.id);
  } catch (err) {
    if (!(err instanceof KicbError)) throw err;
  }
  return orders.setStatus(order.id, 'cancelled', { kicbStatus: QR_STATUS.FAILED });
}

/** Отправка билета в фоне: оплата не должна ждать SMTP. */
function deliverTicket(order) {
  if (!order?.ticket_code) return;

  sendTicket(order)
    .then((result) => {
      // Без SMTP письмо только печатается в журнал. Отправленным его помечать
      // нельзя: в админке появилось бы «письмо ушло», которого не было.
      if (result?.mocked) {
        orders.bumpMailAttempts(order.id, 'SMTP не настроен — письмо не отправлено');
        return;
      }
      orders.markMailSent(order.id);
    })
    .catch((err) => {
      console.error(`Не удалось отправить билет ${order.ticket_code}:`, err.message);
      orders.bumpMailAttempts(order.id, err.message);
    });
}

/**
 * Отправка билета вручную из админки: «человек говорит, что письмо не дошло».
 * Счётчик попыток обнуляем — это осознанное действие кассира, а не автоповтор.
 */
export async function resendTicket(order) {
  if (order.status !== 'paid' || !order.ticket_code) {
    const err = new Error('Билет ещё не выписан: заказ не оплачен');
    err.statusCode = 400;
    throw err;
  }

  const result = await sendTicket(order);
  if (result?.mocked) {
    const err = new Error('SMTP не настроен — письмо напечатано в журнал сервера');
    err.statusCode = 409;
    throw err;
  }

  orders.markMailSent(order.id);
  return orders.byId(order.id);
}

/**
 * Фоновая сверка. Нужна, потому что вебхуков у KICB нет: если человек оплатил
 * и закрыл вкладку, узнать об этом можно только опросив банк самим.
 * Заодно повторяет неотправленные письма.
 */
export function startReconciler({ intervalMs = 5000 } = {}) {
  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      for (const order of orders.openOrders()) {
        await syncOrder(order).catch((err) =>
          console.error(`Сверка заказа ${order.id} не удалась:`, err.message)
        );
      }
      for (const order of orders.pendingMail()) {
        deliverTicket(order);
      }
    } finally {
      running = false;
    }
  };

  const timer = setInterval(tick, intervalMs);
  timer.unref?.();
  return () => clearInterval(timer);
}

/**
 * Сеанс билета и окно входа по нему. У билетов, купленных до сеансов
 * (slot = NULL), окна нет — они пускают в любое время.
 */
export function ticketVisit(order) {
  if (!order.slot) return { slot: null, entryFrom: null, entryUntil: null };
  const { from, until } = entryWindow(order.slot);
  return { slot: order.slot, entryFrom: from, entryUntil: until };
}

/**
 * Выпуск ваучеров (подарочных сертификатов): пачка оплаченных билетов без
 * сеанса. Каждый — свой код, QR на него ведёт на страницу билета. Сумма 0:
 * деньги уже получены на стороне того, кто купил сертификат.
 *
 * `validUntil` — дата `YYYY-MM-DD`, действует до конца этого дня по Бишкеку.
 * Пусто — без срока.
 */
export function createVouchers({ count = 1, seats = 1, validUntil = null } = {}) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < 1 || n > 500) {
    throw httpError(400, 'bad_count', 'count — целое число от 1 до 500');
  }
  const s = Number(seats);
  if (!Number.isInteger(s) || s < 1 || s > 50) {
    throw httpError(400, 'bad_seats', 'seats — целое число от 1 до 50');
  }

  let until = null;
  if (validUntil) {
    const text = String(validUntil);
    const ms = /^\d{4}-\d{2}-\d{2}$/.test(text) ? Date.parse(`${text}T23:59:59+06:00`) : NaN;
    if (!Number.isFinite(ms) || ms <= Date.now()) {
      throw httpError(400, 'bad_valid_until', 'validUntil — дата YYYY-MM-DD в будущем');
    }
    until = ms;
  }

  const now = Date.now();
  const items = JSON.stringify([{ tariff: 'voucher', qty: 1, price: 0 }]);
  const rows = Array.from({ length: n }, () => ({
    id: newOrderId(),
    ticket_code: newTicketCode(),
    seats: s,
    items,
    currency: CURRENCY,
    valid_until: until,
    now,
  }));
  orders.insertVouchers(rows);

  return rows.map((row) => ({
    code: row.ticket_code,
    seats: s,
    validUntil: until,
    url: `${config.publicUrl}/ticket/${row.ticket_code}`,
  }));
}

/** Ваучер для админки: код, ссылка, сколько входов осталось, срок. */
export function voucherView(order) {
  return {
    code: order.ticket_code,
    seats: order.seats,
    entriesUsed: order.entries_used,
    remaining: order.seats - order.entries_used,
    validUntil: order.valid_until ?? null,
    createdAt: order.created_at,
    url: `${config.publicUrl}/ticket/${order.ticket_code}`,
  };
}

/** Можно ли войти по билету сейчас: 'ok' | 'early' | 'late' | 'expired'. */
function entryTiming(order, now = Date.now()) {
  if (order.valid_until && now > order.valid_until) return 'expired';
  if (!order.slot) return 'ok';
  const { from, until } = entryWindow(order.slot);
  if (now < from) return 'early';
  if (now > until) return 'late';
  return 'ok';
}

/** Вид билета для турникета: только то, что нужно показать на экране сканера. */
function gateTicket(order) {
  return {
    code: order.ticket_code,
    items: order.items.map((i) => ({ tariff: i.tariff, qty: i.qty })),
    seats: order.seats,
    entriesUsed: order.entries_used,
    remaining: order.seats - order.entries_used,
    paidAt: order.paid_at,
    validUntil: order.valid_until ?? null,
    ...ticketVisit(order),
    timing: entryTiming(order),
  };
}

/**
 * Прочитать билет по коду, не списывая вход. Для экрана турникета до
 * подтверждения прохода («прислонили — увидели имя/остаток — пропустили»).
 */
export function gateLookup(code) {
  const order = orders.byTicket(String(code || '').toUpperCase());
  if (!order || order.status !== 'paid') return { ok: false, reason: 'not_found' };
  return { ok: true, ticket: gateTicket(order) };
}

/**
 * Списывает `count` входов по билету (семейный = до 4 раз одним кодом).
 * Один SQL UPDATE решает и проверку, и списание — никакой гонки между
 * «посмотрели остаток» и «списали» физически быть не может (см. db.js).
 */
export function gateCheckIn(code, { count = 1 } = {}) {
  const ticketCode = String(code || '').toUpperCase();
  const n = Math.max(1, Math.min(50, Math.trunc(count) || 1));

  // Сеанс проверяем до списания: пришёл не в своё время — вход не тратится.
  // Гонки тут нет: сеанс у билета не меняется, а время идёт только вперёд.
  const before = orders.byTicket(ticketCode);
  if (before?.status === 'paid') {
    const timing = entryTiming(before);
    if (timing !== 'ok') {
      const reason = { early: 'too_early', late: 'too_late', expired: 'expired' }[timing];
      return { ok: false, reason, ticket: gateTicket(before) };
    }
  }

  if (orders.gateCheckIn(ticketCode, n)) {
    const order = orders.byTicket(ticketCode);
    return { ok: true, ticket: gateTicket(order) };
  }

  // Не списалось — выясняем почему, отдельным чтением (не часть транзакции,
  // просто для внятного ответа турникету: нет билета / не оплачен / мест не хватает).
  const order = orders.byTicket(ticketCode);
  if (!order || order.status !== 'paid') return { ok: false, reason: 'not_found' };

  const remaining = order.seats - order.entries_used;
  return {
    ok: false,
    reason: remaining <= 0 ? 'already_used' : 'insufficient_remaining',
    ticket: gateTicket(order),
  };
}

/** То, что можно показывать браузеру: без внутренних полей и ошибок банка. */
export function publicOrder(order) {
  return {
    id: order.id,
    status: order.status,
    amount: order.amount / 100,
    currency: order.currency,
    items: order.items.map((i) => ({ tariff: i.tariff, qty: i.qty, price: i.price / 100 })),
    seats: order.seats,
    email: order.email,
    qrLink: order.status === 'pending' || order.status === 'processing' ? order.qr_link : null,
    expiresAt: order.expires_at,
    validUntil: order.valid_until ?? null,
    ...ticketVisit(order),
    ticketCode: order.ticket_code ?? null,
    mailSent: Boolean(order.mail_sent_at),
  };
}
