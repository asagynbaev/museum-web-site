import { useCallback, useEffect, useState } from 'react';

import { ApiError, api } from '../lib/api.js';
import './AdminVouchers.css';

/**
 * Раздел «Сертификаты» в админке: выпуск пачки ваучеров (билетов без сеанса)
 * и лист с QR для печати. Всё на русском — внутренний инструмент кассы.
 */

const todayBishkek = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);

const dateLabel = (ms) =>
  ms
    ? new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
        new Date(ms + 6 * 3600_000)
      )
    : 'без срока';

const errorText = (err) =>
  err instanceof ApiError && err.code !== 'network' ? err.message : 'Нет связи с сервером';

/** Скачивает лист для печати: запрос с паролем, файл сохраняется локально. */
async function downloadSheet(token, codes, setError) {
  try {
    const blob = await api.admin.voucherSheet({ token, codes });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vouchers-sheet.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch (err) {
    setError(errorText(err));
  }
}

export function VoucherBoard({ token }) {
  const [vouchers, setVouchers] = useState(null);
  const [count, setCount] = useState(50);
  const [seats, setSeats] = useState(1);
  const [validUntil, setValidUntil] = useState('2027-12-31');
  const [lastBatch, setLastBatch] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => {
    api.admin
      .vouchers({ token })
      .then((list) => setVouchers(list))
      .catch((err) => setError(errorText(err)));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const issue = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const batch = await api.admin.issueVouchers({
        token,
        count: Number(count),
        seats: Number(seats),
        validUntil,
      });
      setLastBatch(batch.map((v) => v.code));
      setNotice(`Выпущено сертификатов: ${batch.length}. Скачайте лист ниже.`);
      load();
    } catch (err) {
      setError(
        err instanceof ApiError && err.payload?.message
          ? err.payload.message
          : errorText(err)
      );
    } finally {
      setBusy(false);
    }
  };

  const unused = (vouchers || []).filter((v) => v.remaining > 0).map((v) => v.code);

  return (
    <section className="av">
      <div className="av-head">
        <h2 className="av-title">Сертификаты</h2>
        <button className="ad-btn sm" type="button" onClick={load}>
          Обновить
        </button>
      </div>

      <form className="av-form" onSubmit={issue}>
        <label>
          Количество
          <input
            className="av-input"
            type="number"
            min="1"
            max="500"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            required
          />
        </label>
        <label>
          Входов на сертификат
          <input
            className="av-input"
            type="number"
            min="1"
            max="50"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            required
          />
        </label>
        <label>
          Действует до
          <input
            className="av-input"
            type="date"
            min={todayBishkek()}
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
          />
        </label>
        <button className="ad-btn" type="submit" disabled={busy}>
          {busy ? 'Выпускаю…' : 'Выпустить'}
        </button>
      </form>
      <p className="av-warn">
        Выпущенные сертификаты нельзя отменить: их не удаляют даже по ошибке. Проверьте число и срок.
      </p>

      {error && <div className="ad-error">{error}</div>}
      {notice && <div className="ad-notice">{notice}</div>}

      <div className="av-actions">
        <button
          className="ad-btn sm"
          type="button"
          disabled={lastBatch.length === 0}
          onClick={() => downloadSheet(token, lastBatch, setError)}
        >
          Лист: последняя пачка ({lastBatch.length})
        </button>
        <button
          className="ad-btn sm"
          type="button"
          disabled={unused.length === 0}
          onClick={() => downloadSheet(token, unused.slice(0, 500), setError)}
        >
          Лист: все непогашенные ({unused.length})
        </button>
      </div>

      <div className="av-table" role="table">
        <div className="av-row av-row-head" role="row">
          <span>Код</span>
          <span>Входы</span>
          <span>Действует до</span>
          <span>Выпущен</span>
        </div>
        {vouchers && vouchers.length === 0 && <div className="ad-empty">Сертификатов пока нет</div>}
        {(vouchers || []).map((v) => (
          <div className="av-row" role="row" key={v.code}>
            <span>
              <a href={`/ticket/${v.code}`} target="_blank" rel="noopener noreferrer">
                {v.code}
              </a>
            </span>
            <span className={v.remaining > 0 ? '' : 'ad-dim'}>
              {v.entriesUsed} из {v.seats}
            </span>
            <span className="ad-dim">{dateLabel(v.validUntil)}</span>
            <span className="ad-dim">{dateLabel(v.createdAt)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
