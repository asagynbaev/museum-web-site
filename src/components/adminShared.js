/**
 * Общие мелочи админки: подписи, форматирование, разбор ошибок.
 * Всё время показываем по Бишкеку — касса работает по времени музея,
 * а не по часам того, кто открыл страницу.
 */

import { ApiError } from '../lib/api.js';

export const TOKEN_KEY = 'aim-admin-token';
export const REFRESH_MS = 10_000;

const TZ = 'Asia/Bishkek';

/** Сегодня по Бишкеку строкой YYYY-MM-DD (для <input type="date">). */
export const todayBishkek = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

export const money = (v) => new Intl.NumberFormat('ru-RU').format(v);

/** «12.12, 22:57» */
export const when = (ms) =>
  ms
    ? new Intl.DateTimeFormat('ru-RU', {
        timeZone: TZ,
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ms))
    : '—';

/** «31.12.2027» */
export const day = (ms) =>
  ms
    ? new Intl.DateTimeFormat('ru-RU', {
        timeZone: TZ,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(ms))
    : '—';

/** Сеанс коротко: «10.11 в 14:00». */
export const shortSlot = (slot) => `${slot.slice(8, 10)}.${slot.slice(5, 7)} в ${slot.slice(11, 16)}`;

export const TARIFF_LABEL = {
  adult: 'Взрослый',
  reduced: 'Детский / студент',
  family: 'Семейный (2+2)',
  test: 'Тестовый',
  voucher: 'Сертификат',
};

/** Статус заказа человеческими словами и что он значит. */
export const STATUS = {
  pending: { label: 'Ждёт оплаты', hint: 'QR показан, денег пока нет' },
  processing: { label: 'Банк проверяет', hint: 'Покупатель подтверждает платёж в банке' },
  paid: { label: 'Оплачен', hint: 'Билет выписан' },
  failed: { label: 'Отклонён', hint: 'Банк отказал, деньги не списаны' },
  expired: { label: 'Не оплачен', hint: 'QR истёк, оплаты не было' },
  cancelled: { label: 'Отменён', hint: 'Покупатель отменил оплату' },
};

/** Склонение: plural(5, ['вход', 'входа', 'входов']) → «входов». */
export function plural(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const isUnauthorized = (err) => err instanceof ApiError && err.status === 401;

/** Текст ошибки, который можно показать кассиру. */
export const errorText = (err) => {
  if (err instanceof ApiError && err.code === 'network') return 'Нет связи с сервером. Проверьте интернет.';
  if (err instanceof ApiError) return err.payload?.message || err.message;
  return 'Что-то пошло не так. Обновите страницу.';
};
