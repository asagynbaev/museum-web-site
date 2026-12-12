import { useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../lib/api.js';
import {
  REFRESH_MS,
  STATUS,
  TARIFF_LABEL,
  errorText,
  isUnauthorized,
  money,
  plural,
  shortSlot,
  when,
} from './adminShared.js';

/**
 * Вкладка «Заказы»: покупки билетов на сайте. Сертификаты сюда не попадают
 * (у них своя вкладка), но поиск по коду находит и их.
 */

const FILTERS = [
  { id: '', label: 'Все' },
  { id: 'paid', label: 'Оплачены' },
  { id: 'pending', label: 'Ждут оплаты' },
  { id: 'processing', label: 'Банк проверяет' },
  { id: 'expired', label: 'Не оплачены' },
  { id: 'failed', label: 'Отклонены' },
  { id: 'cancelled', label: 'Отменены' },
];

export function OrdersTab({ token, onUnauthorized }) {
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(null);

  // Таймер автообновления читает фильтры отсюда, чтобы не перезапускаться
  // на каждое нажатие клавиши в поиске.
  const filters = useRef({ status, query });
  filters.current = { status, query };

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      try {
        const fresh = await api.admin.orders({
          token,
          status: filters.current.status,
          q: filters.current.query,
          signal,
        });
        setList(fresh.orders);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (isUnauthorized(err)) onUnauthorized();
        else setError(errorText(err));
      } finally {
        setLoading(false);
      }
    },
    [token, onUnauthorized]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load, status, query]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  /** Кнопки строки: вызвать ручку и подменить заказ в списке ответом сервера. */
  const act = async (id, run) => {
    setBusy(id);
    setNotice(null);
    setError(null);
    try {
      const { order } = await run();
      setList((prev) => (prev || []).map((o) => (o.id === order.id ? order : o)));
      return order;
    } catch (err) {
      if (isUnauthorized(err)) onUnauthorized();
      else setError(errorText(err));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const checkPayment = async (id) => {
    const order = await act(id, () => api.admin.sync(id, token));
    if (order) setNotice(`Банк ответил: ${STATUS[order.status]?.label.toLowerCase() || order.status}`);
  };

  const resend = async (id) => {
    const order = await act(id, () => api.admin.resend(id, token));
    if (order) setNotice(`Билет отправлен ещё раз на ${order.email}`);
  };

  return (
    <section className="ad-section">
      <div className="ad-section-head">
        <h2>Заказы</h2>
        <p className="ad-hint">
          Покупки билетов на сайте, новые сверху. Оплату сервер узнаёт у банка KICB сам —
          обычно за несколько секунд.
        </p>
      </div>

      <div className="ad-controls">
        <div className="ad-filters" role="group" aria-label="Статус заказа">
          {FILTERS.map((f) => (
            <button
              key={f.id || 'all'}
              type="button"
              className={`ad-chip${status === f.id ? ' on' : ''}`}
              onClick={() => setStatus(f.id)}
              disabled={Boolean(query)}
              title={query ? 'Во время поиска фильтр не работает' : undefined}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          className="ad-search"
          type="search"
          placeholder="Поиск: почта, код билета или номер заказа"
          value={query}
          onChange={(e) => setQuery(e.target.value.trim())}
        />
      </div>

      {error && <div className="ad-error">{error}</div>}
      {notice && <div className="ad-notice">{notice}</div>}

      <div className="ad-table" role="table">
        <div className="ad-row ad-row-head" role="row">
          <span>Покупатель</span>
          <span>Билеты</span>
          <span>Сеанс</span>
          <span>Сумма</span>
          <span>Статус</span>
          <span>Билет</span>
          <span>Действия</span>
        </div>

        {list === null && <div className="ad-empty">Загружаю…</div>}
        {list && list.length === 0 && (
          <div className="ad-empty">{query ? 'Ничего не нашлось' : 'Заказов пока нет'}</div>
        )}

        {(list || []).map((o) => (
          <OrderRow
            key={o.id}
            order={o}
            busy={busy === o.id}
            onCheck={() => checkPayment(o.id)}
            onResend={() => resend(o.id)}
          />
        ))}
      </div>

      <p className="ad-foot">
        Список обновляется сам каждые 10 секунд{loading ? ' · обновляю…' : ''}.
        «Проверить оплату» спрашивает банк прямо сейчас — если покупатель говорит
        «я оплатил, а билета нет». «Отправить ещё раз» — если письмо с билетом не дошло.
      </p>
    </section>
  );
}

function OrderRow({ order: o, busy, onCheck, onResend }) {
  const status = STATUS[o.status] || { label: o.status, hint: '' };
  const isPaid = o.status === 'paid';

  return (
    <div className="ad-row" role="row">
      <span className="ad-cell-main" data-label="Покупатель">
        <b className="ad-email">{o.email || (o.isVoucher ? 'сертификат' : '—')}</b>
        <em className="ad-dim">
          {when(o.createdAt)} · <span title={o.id}>№ {o.id.slice(-8)}</span>
        </em>
      </span>

      <span data-label="Билеты">
        {o.items.map((i) => (
          <span className="ad-line" key={i.tariff}>
            {TARIFF_LABEL[i.tariff] || i.tariff} × {i.qty}
          </span>
        ))}
        {isPaid && (
          <em className="ad-dim">
            вошли {o.entriesUsed ?? 0} из {o.seats}
          </em>
        )}
      </span>

      <span data-label="Сеанс">
        {o.slot ? shortSlot(o.slot) : <span className="ad-dim">в любое время</span>}
      </span>

      <span className="ad-amount" data-label="Сумма">
        {money(o.amount)} сом
      </span>

      <span data-label="Статус">
        <b className={`ad-badge is-${o.status}`}>{status.label}</b>
        <em className="ad-dim">{status.hint}</em>
        {o.lastError && !isPaid && (
          <em className="ad-err" title={o.lastError}>
            {o.lastError}
          </em>
        )}
      </span>

      <span className="ad-ticket" data-label="Билет">
        {o.ticketCode ? (
          <>
            <a href={`/ticket/${o.ticketCode}`} target="_blank" rel="noopener noreferrer">
              {o.ticketCode}
            </a>
            {!o.isVoucher && (
              <em className={o.mailSent ? 'ad-dim' : 'ad-err'}>
                {o.mailSent
                  ? 'письмо отправлено'
                  : `письмо не дошло (${o.mailAttempts} ${plural(o.mailAttempts, ['попытка', 'попытки', 'попыток'])})`}
              </em>
            )}
          </>
        ) : (
          <span className="ad-dim">появится после оплаты</span>
        )}
      </span>

      <span className="ad-actions" data-label="Действия">
        {!isPaid && (
          <button
            className="ad-btn sm"
            type="button"
            onClick={onCheck}
            disabled={busy}
            title="Спросить у банка KICB статус этого платежа прямо сейчас"
          >
            {busy ? 'Спрашиваю…' : 'Проверить оплату'}
          </button>
        )}
        {isPaid && !o.isVoucher && (
          <button
            className="ad-btn sm"
            type="button"
            onClick={onResend}
            disabled={busy}
            title={`Отправить письмо с билетом на ${o.email}`}
          >
            {busy ? 'Отправляю…' : 'Отправить ещё раз'}
          </button>
        )}
      </span>
    </div>
  );
}
