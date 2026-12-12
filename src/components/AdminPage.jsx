import { useCallback, useEffect, useState } from 'react';

import { api } from '../lib/api.js';
import { OrdersTab } from './AdminOrders.jsx';
import { VoucherBoard } from './AdminVouchers.jsx';
import {
  REFRESH_MS,
  TOKEN_KEY,
  errorText,
  isUnauthorized,
  money,
  todayBishkek,
} from './adminShared.js';
import './AdminPage.css';

/**
 * Служебная страница `/admin`. Три вкладки:
 *  - «Обзор» — продажи за сегодня и загрузка сеансов;
 *  - «Заказы» — все покупки на сайте, проверка оплаты, повторное письмо;
 *  - «Сертификаты» — выпуск подарочных сертификатов и листы с QR.
 * Вкладка живёт в адресе (#orders, #vouchers) — после обновления не слетает.
 *
 * Интерфейс только на русском: это внутренний инструмент, а не часть сайта.
 * Пароль — ADMIN_TOKEN из server/.env. Держим его в sessionStorage: закрыл
 * вкладку — вход слетел.
 */

const TABS = [
  { id: 'overview', label: 'Обзор', hint: 'Продажи сегодня и сеансы' },
  { id: 'orders', label: 'Заказы', hint: 'Покупки билетов на сайте' },
  { id: 'vouchers', label: 'Сертификаты', hint: 'Подарочные с QR' },
];

const tabFromHash = () => {
  const id = window.location.hash.slice(1);
  return TABS.some((t) => t.id === id) ? id : 'overview';
};

export function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(() => Boolean(sessionStorage.getItem(TOKEN_KEY)));
  const [loginError, setLoginError] = useState(null);
  const [tab, setTab] = useState(tabFromHash);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const logout = useCallback((message = null) => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setAuthed(false);
    setLoginError(message);
  }, []);

  const onUnauthorized = useCallback(() => logout('Пароль больше не подходит — войдите заново'), [logout]);

  // Проверяем пароль одним лёгким запросом, прежде чем показывать вкладки.
  useEffect(() => {
    if (!token) {
      setChecking(false);
      return undefined;
    }
    const ctrl = new AbortController();
    setChecking(true);
    api.admin
      .orders({ token, limit: 1, signal: ctrl.signal })
      .then(() => {
        setAuthed(true);
        setLoginError(null);
        setChecking(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (isUnauthorized(err)) logout('Неверный пароль');
        else setLoginError(errorText(err));
        setChecking(false);
      });
    return () => ctrl.abort();
  }, [token, logout]);

  if (!authed) {
    return (
      <Login
        checking={checking}
        error={loginError}
        onSubmit={(value) => {
          sessionStorage.setItem(TOKEN_KEY, value);
          setLoginError(null);
          setToken(value);
        }}
      />
    );
  }

  return (
    <main className="ad">
      {/* Не <header>: у сайта глобальный стиль header { position: fixed } —
          шапка админки прилипала к верху и наезжала на всё остальное. */}
      <div className="ad-head">
        <div>
          <div className="ad-eyebrow">AI Museum</div>
          <h1 className="ad-title">Админка</h1>
        </div>
        <div className="ad-head-actions">
          <a className="ad-btn sm" href="/" target="_blank" rel="noopener noreferrer">
            Открыть сайт
          </a>
          <button className="ad-btn sm" type="button" onClick={() => logout()}>
            Выйти
          </button>
        </div>
      </div>

      <nav className="ad-tabs" aria-label="Разделы админки">
        {TABS.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className={`ad-tab${tab === t.id ? ' on' : ''}`}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            <b>{t.label}</b>
            <small>{t.hint}</small>
          </a>
        ))}
      </nav>

      {tab === 'overview' && <Overview token={token} onUnauthorized={onUnauthorized} />}
      {tab === 'orders' && <OrdersTab token={token} onUnauthorized={onUnauthorized} />}
      {tab === 'vouchers' && <VoucherBoard token={token} onUnauthorized={onUnauthorized} />}
    </main>
  );
}

/* ── Обзор ─────────────────────────────────────────────────────────────── */

function Overview({ token, onUnauthorized }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const load = () =>
      api.admin
        .orders({ token, limit: 1, signal: ctrl.signal })
        .then((r) => {
          setStats(r.stats);
          setError(null);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          if (isUnauthorized(err)) onUnauthorized();
          else setError(errorText(err));
        });

    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, REFRESH_MS);
    return () => {
      clearInterval(timer);
      ctrl.abort();
    };
  }, [token, onUnauthorized]);

  const waiting = stats ? (stats.byStatus.pending || 0) + (stats.byStatus.processing || 0) : 0;

  return (
    <>
      <section className="ad-section">
        <div className="ad-section-head">
          <h2>Сегодня</h2>
          <p className="ad-hint">Только покупки на сайте, с полуночи. Сертификаты сюда не входят.</p>
        </div>

        {error && <div className="ad-error">{error}</div>}

        <div className="ad-stats">
          <Stat label="Оплачено заказов" value={stats ? stats.today.paid : '…'} />
          <Stat label="Выручка" value={stats ? `${money(stats.today.amount)} сом` : '…'} />
          <Stat
            label="Продано билетов"
            value={stats ? stats.today.seats : '…'}
            hint="человек по оплаченным заказам"
          />
          <Stat
            label="Ждут оплаты сейчас"
            value={stats ? waiting : '…'}
            hint="QR открыт, денег пока нет"
          />
          <Stat
            label="Оплачено за всё время"
            value={stats ? stats.byStatus.paid || 0 : '…'}
            hint="заказов"
          />
        </div>
      </section>

      <SlotBoard token={token} onUnauthorized={onUnauthorized} />
    </>
  );
}

/**
 * Загрузка сеансов дня: сколько мест оплачено, сколько держат неоплаченные QR
 * и сколько человек уже прошло турникет.
 */
function SlotBoard({ token, onUnauthorized }) {
  const [date, setDate] = useState(todayBishkek);
  const [slots, setSlots] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    const load = () =>
      api.admin
        .slots({ token, date, signal: ctrl.signal })
        .then((r) => {
          setSlots(r.slots);
          setFailed(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          if (isUnauthorized(err)) onUnauthorized();
          else setFailed(true);
        });

    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, REFRESH_MS);
    return () => {
      clearInterval(timer);
      ctrl.abort();
    };
  }, [token, date, onUnauthorized]);

  return (
    <section className="ad-section">
      <div className="ad-section-head">
        <h2>Сеансы</h2>
        <label className="ad-date">
          <span>День</span>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
      </div>
      <p className="ad-hint">
        Вход по сеансам каждый час. Число — сколько мест занято из всех.
      </p>
      <div className="ad-legend" aria-hidden="true">
        <span>
          <i className="paid" /> оплачено
        </span>
        <span>
          <i className="held" /> ждут оплаты (места держатся несколько минут)
        </span>
        <span>«вошли» — сколько человек уже прошли турникет</span>
      </div>

      {failed && <div className="ad-error">Не удалось загрузить сеансы</div>}
      {slots && slots.length === 0 && <div className="ad-empty">В этот день музей закрыт</div>}

      {slots && slots.length > 0 && (
        <div className="ad-slot-grid">
          {slots.map((x) => {
            const taken = x.paid + x.held;
            return (
              <div className={`ad-slot is-${x.status}`} key={x.slot}>
                <b>{x.time}</b>
                <span className="ad-slot-count">
                  {taken} <small>из {x.capacity}</small>
                </span>
                <span className="ad-slot-bar" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, (x.paid / x.capacity) * 100)}%` }} />
                  <i
                    className="held"
                    style={{ width: `${Math.min(100, (x.held / x.capacity) * 100)}%` }}
                  />
                </span>
                <em>
                  оплачено {x.paid}
                  {x.held > 0 ? ` · ждут ${x.held}` : ''} · вошли {x.entered}
                </em>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Stat({ label, value, hint }) {
  return (
    <div className="ad-stat">
      <span>{label}</span>
      <b>{value}</b>
      {hint && <small>{hint}</small>}
    </div>
  );
}

/* ── Вход ──────────────────────────────────────────────────────────────── */

function Login({ checking, error, onSubmit }) {
  const [value, setValue] = useState('');

  return (
    <main className="ad ad-login">
      <form
        className="ad-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onSubmit(value.trim());
        }}
      >
        <div className="ad-eyebrow">AI Museum</div>
        <h1 className="ad-title">Вход в админку</h1>
        <label className="ad-field">
          <span>Пароль</span>
          <input
            type="password"
            autoComplete="current-password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={checking}
          />
        </label>
        {error && <div className="ad-error">{error}</div>}
        <button className="ad-btn wide" type="submit" disabled={checking}>
          {checking ? 'Проверяю…' : 'Войти'}
        </button>
      </form>
    </main>
  );
}
