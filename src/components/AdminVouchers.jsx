import { useCallback, useEffect, useMemo, useState } from 'react';

import { api } from '../lib/api.js';
import { day, errorText, isUnauthorized, plural, todayBishkek, when } from './adminShared.js';
import './AdminVouchers.css';

/**
 * Вкладка «Сертификаты»: подарочные сертификаты на посещение.
 *
 * Сертификат — это обычный билет с QR, только без сеанса: пускает в любой
 * день и час до даты окончания. Выпускаются пачками; пачка = один выпуск,
 * у всех её сертификатов общее время выпуска (по нему же скачивается лист).
 */

const DEFAULT_UNTIL = '2027-12-31';

function voucherState(v, now) {
  if (v.remaining <= 0) return 'used';
  if (v.validUntil && now > v.validUntil) return 'expired';
  if (v.entriesUsed > 0) return 'partly';
  return 'fresh';
}

const STATE_LABEL = {
  fresh: 'не использован',
  partly: 'частично',
  used: 'использован',
  expired: 'просрочен',
};

async function downloadSheet(token, batch) {
  const blob = await api.admin.voucherSheet({ token, batch: batch.createdAt });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sertifikaty-${day(batch.createdAt).split('.').reverse().join('-')}-${batch.items.length}sht.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function VoucherBoard({ token, onUnauthorized }) {
  const [vouchers, setVouchers] = useState(null);
  const [error, setError] = useState(null);
  const [freshBatch, setFreshBatch] = useState(null);
  const [search, setSearch] = useState('');

  const fail = useCallback(
    (err) => {
      if (isUnauthorized(err)) onUnauthorized();
      else setError(errorText(err));
    },
    [onUnauthorized]
  );

  const load = useCallback(
    () =>
      api.admin
        .vouchers({ token })
        .then((list) => {
          setVouchers(list);
          setError(null);
        })
        .catch(fail),
    [token, fail]
  );

  useEffect(() => {
    load();
  }, [load]);

  const now = Date.now();

  const batches = useMemo(() => {
    const map = new Map();
    for (const v of vouchers || []) {
      if (!map.has(v.createdAt)) map.set(v.createdAt, []);
      map.get(v.createdAt).push(v);
    }
    return [...map.entries()]
      .map(([createdAt, items]) => ({ createdAt, items }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [vouchers]);

  const totals = useMemo(() => {
    const t = { all: 0, fresh: 0, used: 0, expired: 0 };
    for (const v of vouchers || []) {
      t.all += 1;
      const s = voucherState(v, now);
      if (s === 'used') t.used += 1;
      else if (s === 'expired') t.expired += 1;
      else t.fresh += 1;
    }
    return t;
    // `now` меняется каждый рендер — пересчитываем только при новом списке.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vouchers]);

  const found = useMemo(() => {
    const q = search.trim().toUpperCase();
    if (q.length < 3) return null;
    return (vouchers || []).filter((v) => v.code.includes(q));
  }, [search, vouchers]);

  return (
    <>
      <section className="ad-section">
        <div className="ad-section-head">
          <h2>Сертификаты</h2>
          <p className="ad-hint">
            Подарочный сертификат — это QR-код, который пускает в музей в любой день и час до
            даты окончания. На входе его сканируют так же, как обычный билет. Оплата идёт мимо
            сайта: сертификаты выдаёте вы сами, например компании по договору.
          </p>
        </div>

        {error && <div className="ad-error">{error}</div>}

        <div className="ad-stats">
          <Stat label="Выпущено" value={vouchers ? totals.all : '…'} />
          <Stat label="Ещё не использованы" value={vouchers ? totals.fresh : '…'} />
          <Stat label="Использованы" value={vouchers ? totals.used : '…'} />
          <Stat label="Просрочены" value={vouchers ? totals.expired : '…'} />
        </div>
      </section>

      <IssueForm
        token={token}
        onFail={fail}
        onIssued={(batch) => {
          setFreshBatch(batch.createdAt);
          load();
        }}
      />

      <section className="ad-section">
        <div className="ad-section-head">
          <h2>Выпущенные пачки</h2>
          <input
            className="ad-search av-search"
            type="search"
            placeholder="Найти сертификат по коду"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="ad-hint">
          «Скачать лист с QR» — HTML-файл со всеми QR пачки и подписанными кодами. Откройте его в
          браузере и распечатайте (Ctrl+P) или отдайте дизайнеру для макета сертификата.
        </p>

        {found && (
          <div className="av-found">
            {found.length === 0 ? (
              <div className="ad-empty">Сертификата с таким кодом нет</div>
            ) : (
              <CodeList items={found} now={now} />
            )}
          </div>
        )}

        {vouchers === null && <div className="ad-empty">Загружаю…</div>}
        {vouchers && batches.length === 0 && (
          <div className="ad-empty">Сертификатов пока нет — выпустите первую пачку выше</div>
        )}

        <div className="av-batches">
          {batches.map((b) => (
            <BatchCard
              key={b.createdAt}
              batch={b}
              now={now}
              token={token}
              highlight={b.createdAt === freshBatch}
              onFail={fail}
            />
          ))}
        </div>
      </section>
    </>
  );
}

/* ── Выпуск ────────────────────────────────────────────────────────────── */

function IssueForm({ token, onFail, onIssued }) {
  const [count, setCount] = useState('50');
  const [seats, setSeats] = useState('1');
  const [until, setUntil] = useState(DEFAULT_UNTIL);
  const [step, setStep] = useState('form'); // form → confirm → done
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState(null);
  const [formError, setFormError] = useState(null);

  const n = Number(count);
  const s = Number(seats);

  const validate = () => {
    if (!Number.isInteger(n) || n < 1 || n > 500) return 'Количество — от 1 до 500 за раз';
    if (!Number.isInteger(s) || s < 1 || s > 50) return 'Человек по одному сертификату — от 1 до 50';
    if (until && until <= todayBishkek()) return 'Дата окончания должна быть позже сегодняшней';
    return null;
  };

  const issue = async () => {
    setBusy(true);
    try {
      const list = await api.admin.issueVouchers({ token, count: n, seats: s, validUntil: until || null });
      // createdAt у пачки общий; сервер отдаёт его в списке, а тут хватит кодов.
      const batch = { count: list.length, seats: s, until, codes: list.map((v) => v.code) };
      setIssued(batch);
      setStep('done');
      // Время выпуска пачки берём из свежего списка — по нему скачивается лист.
      const all = await api.admin.vouchers({ token });
      const mine = all.find((v) => v.code === batch.codes[0]);
      if (mine) onIssued({ ...batch, createdAt: mine.createdAt });
    } catch (err) {
      onFail(err);
      setStep('form');
    } finally {
      setBusy(false);
    }
  };

  const summary = (
    <>
      <b>{n}</b> {plural(n, ['сертификат', 'сертификата', 'сертификатов'])}, каждый пускает{' '}
      <b>
        {s} {plural(s, ['человека', 'человек', 'человек'])}
      </b>
      , {until ? (
        <>
          действуют <b>до {until.split('-').reverse().join('.')} включительно</b>
        </>
      ) : (
        <b>без срока</b>
      )}
    </>
  );

  return (
    <section className="ad-section av-issue">
      <div className="ad-section-head">
        <h2>Выпустить сертификаты</h2>
      </div>

      {step === 'form' && (
        <form
          className="av-form"
          onSubmit={(e) => {
            e.preventDefault();
            const problem = validate();
            setFormError(problem);
            if (!problem) setStep('confirm');
          }}
        >
          <label className="av-field">
            <span>Сколько сертификатов</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="500"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              required
            />
            <small>до 500 за раз</small>
          </label>
          <label className="av-field">
            <span>Сколько человек по одному</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="50"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              required
            />
            <small>1 — на одного, 4 — на семью</small>
          </label>
          <label className="av-field">
            <span>Действует до (включительно)</span>
            <input type="date" value={until} min={todayBishkek()} onChange={(e) => setUntil(e.target.value)} />
            <small>очистите поле — будет без срока</small>
          </label>
          <button className="ad-btn primary" type="submit">
            Дальше
          </button>
          {formError && <div className="ad-error av-wide">{formError}</div>}
        </form>
      )}

      {step === 'confirm' && (
        <div className="av-confirm">
          <p>Проверьте: будет выпущено {summary}.</p>
          <p className="av-warn">
            Отменить выпуск нельзя — коды сразу начинают работать на входе.
          </p>
          <div className="ad-actions">
            <button className="ad-btn primary" type="button" onClick={issue} disabled={busy}>
              {busy ? 'Выпускаю…' : 'Да, выпустить'}
            </button>
            <button className="ad-btn" type="button" onClick={() => setStep('form')} disabled={busy}>
              Изменить
            </button>
          </div>
        </div>
      )}

      {step === 'done' && issued && (
        <div className="av-confirm av-done">
          <p>
            Готово: выпущено <b>{issued.count}</b>{' '}
            {plural(issued.count, ['сертификат', 'сертификата', 'сертификатов'])}. Пачка
            подсвечена ниже — скачайте для неё лист с QR.
          </p>
          <div className="ad-actions">
            <button className="ad-btn" type="button" onClick={() => setStep('form')}>
              Выпустить ещё
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ── Пачка ─────────────────────────────────────────────────────────────── */

function BatchCard({ batch, now, token, highlight, onFail }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const first = batch.items[0];
  const total = batch.items.length;
  const used = batch.items.filter((v) => v.remaining <= 0).length;
  const expired = first.validUntil && now > first.validUntil;

  const download = async () => {
    setBusy(true);
    try {
      await downloadSheet(token, batch);
    } catch (err) {
      onFail(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className={`av-batch${highlight ? ' is-new' : ''}${expired ? ' is-expired' : ''}`}>
      <div className="av-batch-main">
        <div>
          <h3>
            {total} {plural(total, ['сертификат', 'сертификата', 'сертификатов'])}
            {highlight && <span className="av-tag">только что</span>}
            {expired && <span className="av-tag is-off">срок вышел</span>}
          </h3>
          <p className="ad-dim">
            выпущены {when(batch.createdAt)} · по {first.seats}{' '}
            {plural(first.seats, ['человеку', 'человека', 'человек'])} ·{' '}
            {first.validUntil ? `до ${day(first.validUntil)}` : 'без срока'}
          </p>
        </div>
        <div className="av-progress" title={`Использовано ${used} из ${total}`}>
          <span>
            использовано <b>{used}</b> из {total}
          </span>
          <i aria-hidden="true">
            <i style={{ width: `${(used / total) * 100}%` }} />
          </i>
        </div>
      </div>

      <div className="ad-actions">
        <button className="ad-btn primary sm" type="button" onClick={download} disabled={busy}>
          {busy ? 'Готовлю файл…' : 'Скачать лист с QR'}
        </button>
        <button className="ad-btn sm" type="button" onClick={() => setOpen((v) => !v)}>
          {open ? 'Скрыть коды' : 'Показать коды'}
        </button>
      </div>

      {open && <CodeList items={batch.items} now={now} />}
    </article>
  );
}

function CodeList({ items, now }) {
  return (
    <div className="av-codes">
      {items.map((v) => {
        const state = voucherState(v, now);
        return (
          <div className={`av-code is-${state}`} key={v.code}>
            <a href={`/ticket/${v.code}`} target="_blank" rel="noopener noreferrer">
              {v.code}
            </a>
            <span>
              {state === 'partly' ? `вошли ${v.entriesUsed} из ${v.seats}` : STATE_LABEL[state]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="ad-stat">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
