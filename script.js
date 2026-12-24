'use strict';

// Fable landing: mobile nav, cosmetics showcase, Fable ID account + API keys, direct install.
(function () {
  const HUB_HTTP = 'http://201.58.181.245:25001';
  const DOWNLOAD_URL = HUB_HTTP + '/download';
  const KEY_STORAGE = 'fable.id.key';

  // The hub also serves this site on its own origin: prefer same-origin API when it answers.
  let API = HUB_HTTP;
  const isMixed = () => location.protocol === 'https:' && /^http:/i.test(API);

  async function detectApi() {
    if (location.protocol !== 'http:') return;
    try {
      const r = await fetch('/api/health', { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.ok) API = '';
    } catch (e) { /* not served by the hub */ }
  }

  const $ = (id) => document.getElementById(id);
  const toast = $('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  // -------------------------------------------------------------------------
  // Mobile menu + active nav
  // -------------------------------------------------------------------------
  const toggle = $('menuToggle');
  const links = $('islandLinks');

  function closeMenu() {
    if (!links || !toggle) return;
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    links.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.island')) closeMenu(); });
  }

  const navAnchors = Array.from(document.querySelectorAll('.island-links a[href^="#"]'));
  const sections = navAnchors.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = '#' + entry.target.id;
        navAnchors.forEach((a) => {
          const active = a.getAttribute('href') === id;
          a.style.color = active ? 'var(--text)' : '';
          a.style.background = active ? 'rgba(255,255,255,.06)' : '';
        });
      }
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  // -------------------------------------------------------------------------
  // Direct install from the site
  // -------------------------------------------------------------------------
  document.querySelectorAll('[data-download]').forEach((a) => {
    a.setAttribute('href', DOWNLOAD_URL);
    a.addEventListener('click', () => {
      showToast('Скачиваем установщик Fable…');
    });
  });

  // -------------------------------------------------------------------------
  // Cosmetics showcase
  // -------------------------------------------------------------------------
  const SLOT_LABELS = {
    wings: 'Крылья', cape: 'Плащи', hat: 'Головные уборы', pet: 'Питомцы',
    weapon: 'Оружие', back: 'Рюкзаки', face: 'Аксессуары', item: 'Предметы'
  };
  const SLOT_ORDER = ['wings', 'cape', 'hat', 'pet', 'weapon', 'back', 'face', 'item'];
  const COSMETICS = [
    { id: 'frost_wings', name: 'Иней', slot: 'wings' },
    { id: 'phoenix_wings', name: 'Феникс', slot: 'wings' },
    { id: 'aurora_wings', name: 'Аврора', slot: 'wings' },
    { id: 'angel_wings', name: 'Серафим', slot: 'wings' },
    { id: 'cyber_wings', name: 'Нейрон', slot: 'wings' },
    { id: 'aurora_cape', name: 'Северное сияние', slot: 'cape' },
    { id: 'nebula_cape', name: 'Туманность', slot: 'cape' },
    { id: 'crown_hat', name: 'Корона', slot: 'hat' },
    { id: 'fox_mask', name: 'Маска кицунэ', slot: 'hat' },
    { id: 'neko_ears', name: 'Неко', slot: 'hat' },
    { id: 'horns_hat', name: 'Рога', slot: 'hat' },
    { id: 'dragon_pet', name: 'Дракоша', slot: 'pet' },
    { id: 'kitsune_pet', name: 'Кицунэ', slot: 'pet' },
    { id: 'jelly_pet', name: 'Медуза', slot: 'pet' },
    { id: 'spark_pet', name: 'Искорка', slot: 'pet' },
    { id: 'cat_pet', name: 'Пушок', slot: 'pet' },
    { id: 'weapon_wanderer_katana', name: 'Wanderer Katana', slot: 'weapon' },
    { id: 'weapon_knight_longsword', name: 'Knight Longsword', slot: 'weapon' },
    { id: 'weapon_cyber_blade', name: 'Cyber Blade', slot: 'weapon' },
    { id: 'weapon_pirate_cutlass', name: 'Pirate Cutlass', slot: 'weapon' },
    { id: 'jetpack', name: 'Джетпак', slot: 'back' },
    { id: 'cat_pack', name: 'Котопак', slot: 'back' },
    { id: 'bunny_pack', name: 'Плюшевый кролик', slot: 'back' },
    { id: 'cyber_visor', name: 'Кибер-визор', slot: 'face' },
    { id: 'round_glasses', name: 'Круглые', slot: 'face' },
    { id: 'item_gapple_crown', name: 'Gapple Crown', slot: 'item' }
  ];

  const cosGrid = $('cosmeticGrid');
  const cosFilters = $('cosmeticFilters');

  function buildCosmetics() {
    if (!cosGrid || !cosFilters) return;
    const frag = document.createDocumentFragment();
    COSMETICS.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'cos-card';
      card.dataset.slot = item.slot;
      const thumb = document.createElement('div');
      thumb.className = 'cos-thumb';
      const img = document.createElement('img');
      img.src = 'assets/cosmetics/' + item.id + '.png';
      img.alt = (SLOT_LABELS[item.slot] || 'Косметика') + ' «' + item.name + '»';
      img.width = 320;
      img.height = 320;
      img.loading = 'lazy';
      img.decoding = 'async';
      thumb.appendChild(img);
      const meta = document.createElement('div');
      meta.className = 'cos-meta';
      const name = document.createElement('span');
      name.className = 'cos-name';
      name.textContent = item.name;
      const slot = document.createElement('span');
      slot.className = 'cos-slot';
      slot.textContent = SLOT_LABELS[item.slot] || item.slot;
      meta.append(name, slot);
      card.append(thumb, meta);
      frag.appendChild(card);
    });
    cosGrid.appendChild(frag);

    const chips = [{ key: 'all', label: 'Все' }].concat(
      SLOT_ORDER.filter((s) => COSMETICS.some((c) => c.slot === s)).map((s) => ({ key: s, label: SLOT_LABELS[s] }))
    );
    chips.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = c.label;
      btn.dataset.filter = c.key;
      btn.setAttribute('aria-pressed', String(i === 0));
      cosFilters.appendChild(btn);
    });
    cosFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      const key = btn.dataset.filter;
      cosFilters.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cosGrid.querySelectorAll('.cos-card').forEach((card) => {
        card.hidden = key !== 'all' && card.dataset.slot !== key;
      });
    });
  }
  buildCosmetics();

  // -------------------------------------------------------------------------
  // Fable ID: account + API keys
  // -------------------------------------------------------------------------
  const state = { mode: 'login', key: '', user: null, keys: [], busy: false };

  async function api(path, opts) {
    const o = opts || {};
    const headers = { Accept: 'application/json' };
    if (o.body) headers['Content-Type'] = 'application/json';
    if (o.token) headers.Authorization = 'Bearer ' + o.token;
    let res;
    try {
      res = await fetch(API + path, {
        method: o.method || 'GET',
        headers,
        body: o.body ? JSON.stringify(o.body) : undefined,
        mode: 'cors',
        cache: 'no-store'
      });
    } catch (e) {
      if (isMixed()) {
        throw new Error('Браузер блокирует вход с HTTPS-страницы — откройте http://201.58.181.245:25001/');
      }
      throw new Error('Сервер аккаунтов недоступен. Попробуйте чуть позже.');
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* non-json */ }
    if (!res.ok || !data || data.ok === false) {
      throw new Error((data && data.error) || 'Ошибка сервера (' + res.status + ')');
    }
    return data;
  }

  const fmtDate = (ts) => {
    if (!ts) return '—';
    try {
      return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(ts));
    } catch (e) { return '—'; }
  };
  const roleText = (u) => (u && u.roleLabel) || 'Игрок';

  function setAuthMsg(text, ok) {
    const el = $('authMsg');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('ok', Boolean(ok));
  }

  function setAuthMode(mode) {
    state.mode = mode === 'register' ? 'register' : 'login';
    const isReg = state.mode === 'register';
    $('tabLogin').setAttribute('aria-selected', String(!isReg));
    $('tabRegister').setAttribute('aria-selected', String(isReg));
    $('authPass2Field').classList.toggle('hidden', !isReg);
    $('authPass2').required = isReg;
    $('authPass').setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
    $('authSubmit').textContent = isReg ? 'Создать Fable ID' : 'Войти';
    $('authFoot').innerHTML = isReg
      ? 'Уже есть аккаунт? <button class="link-inline" type="button" data-auth-switch="login">Войдите</button>.'
      : 'Нет аккаунта? <button class="link-inline" type="button" data-auth-switch="register">Зарегистрируйтесь</button> — это займёт полминуты.';
    setAuthMsg('');
  }

  function renderAccount() {
    const logged = Boolean(state.user);
    $('accountLayout').classList.toggle('hidden', logged);
    $('profilePanel').classList.toggle('hidden', !logged);
    const navBtn = $('navAccountBtn');
    if (navBtn) navBtn.textContent = logged ? state.user.name : 'Войти';
    if (!logged) return;

    const u = state.user;
    $('profAvatar').textContent = (u.name || 'F').slice(0, 1).toUpperCase();
    $('profName').textContent = u.name;
    $('profSub').textContent = 'Fable ID · ' + roleText(u);
    $('profStatus').textContent = u.online ? 'В сети' : 'Аккаунт активен';
    $('profBalance').textContent = String(u.balance != null ? u.balance : 0);
    const ownedCount = Array.isArray(u.owned) ? u.owned.length : 0;
    $('profOwned').textContent = ownedCount > 0 ? 'В коллекции' : 'Пока пусто';
    renderKeys();
  }

  function renderKeys() {
    const list = $('keysList');
    if (!list) return;
    list.innerHTML = '';
    const keys = Array.isArray(state.keys) ? state.keys : [];
    $('keysEmpty').classList.toggle('hidden', keys.length > 0);
    const sessionPrefix = state.key ? state.key.slice(0, 12) : '';
    keys.slice().reverse().forEach((k) => {
      const li = document.createElement('li');
      li.className = 'key-row';
      const main = document.createElement('div');
      main.className = 'key-main';
      const pref = document.createElement('div');
      pref.className = 'key-prefix';
      pref.textContent = k.prefix + '…';
      const meta = document.createElement('div');
      meta.className = 'key-meta';
      meta.textContent = 'Создан ' + fmtDate(k.created) + ' · Использован ' + (k.lastUsed ? fmtDate(k.lastUsed) : 'ни разу');
      main.append(pref, meta);
      li.appendChild(main);
      if (k.prefix === sessionPrefix) {
        const tag = document.createElement('span');
        tag.className = 'key-tag';
        tag.textContent = 'Этот вход';
        li.appendChild(tag);
      }
      const label = document.createElement('span');
      label.className = 'key-tag';
      label.textContent = k.label || 'Ключ';
      li.appendChild(label);
      const rev = document.createElement('button');
      rev.type = 'button';
      rev.className = 'key-revoke';
      rev.textContent = 'Отозвать';
      rev.addEventListener('click', () => revokeKey(k.id));
      li.appendChild(rev);
      list.appendChild(li);
    });
  }

  function showNewKey(raw) {
    const box = $('keyNew');
    if (!box) return;
    $('keyNewVal').textContent = raw;
    box.classList.remove('hidden');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fallback below */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  async function submitAuth(e) {
    e.preventDefault();
    if (state.busy) return;
    const name = $('authName').value.trim();
    const pass = $('authPass').value;
    const pass2 = $('authPass2').value;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) {
      setAuthMsg('Ник: 3–16 символов — латиница, цифры и «_»');
      $('authName').focus();
      return;
    }
    if (pass.length < 6 || pass.length > 64) {
      setAuthMsg('Пароль должен быть от 6 до 64 символов');
      $('authPass').focus();
      return;
    }
    if (state.mode === 'register' && pass !== pass2) {
      setAuthMsg('Пароли не совпадают');
      $('authPass2').focus();
      return;
    }
    state.busy = true;
    const btn = $('authSubmit');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = state.mode === 'register' ? 'Создаём аккаунт…' : 'Входим…';
    setAuthMsg('');
    try {
      const data = await api(state.mode === 'register' ? '/api/register' : '/api/login', {
        method: 'POST',
        body: { name, password: pass }
      });
      state.key = data.apiKey || '';
      state.user = data.user || null;
      try { if (state.key) localStorage.setItem(KEY_STORAGE, state.key); } catch (err) { /* ignore */ }
      $('authPass').value = '';
      $('authPass2').value = '';
      await refreshMe();
      showNewKey(state.key);
      showToast(state.mode === 'register' ? 'Fable ID создан: ' + state.user.name : 'С возвращением, ' + state.user.name + '!');
      renderAccount();
      $('profilePanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      setAuthMsg(err && err.message ? err.message : 'Не удалось выполнить вход');
    } finally {
      state.busy = false;
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  async function refreshMe() {
    if (!state.key) { state.user = null; state.keys = []; return false; }
    try {
      const data = await api('/api/me', { token: state.key });
      state.user = data.user || null;
      state.keys = data.keys || [];
      return true;
    } catch (err) {
      state.user = null;
      state.keys = [];
      state.key = '';
      try { localStorage.removeItem(KEY_STORAGE); } catch (e) { /* ignore */ }
      return false;
    }
  }

  async function createKey(e) {
    e.preventDefault();
    if (!state.key || state.busy) return;
    const input = $('keyLabel');
    const btn = $('keyCreateBtn');
    state.busy = true;
    btn.disabled = true;
    try {
      const data = await api('/api/keys', {
        method: 'POST',
        token: state.key,
        body: { label: input.value.trim() || 'Лаунчер' }
      });
      state.keys = data.keys || [];
      input.value = '';
      showNewKey(data.apiKey || '');
      renderKeys();
      showToast('Ключ создан — скопируйте его сейчас');
    } catch (err) {
      showToast(err && err.message ? err.message : 'Не удалось создать ключ');
    } finally {
      state.busy = false;
      btn.disabled = false;
    }
  }

  async function revokeKey(id) {
    if (!state.key || state.busy) return;
    state.busy = true;
    try {
      const data = await api('/api/keys/' + encodeURIComponent(id), { method: 'DELETE', token: state.key });
      state.keys = data.keys || [];
      if (!state.keys.some((k) => state.key.slice(0, 12) === k.prefix)) {
        // current session key was revoked
        await logout(true);
        showToast('Ключ отозван — войдите снова');
        return;
      }
      renderKeys();
      showToast('Ключ отозван');
    } catch (err) {
      showToast(err && err.message ? err.message : 'Не удалось отозвать ключ');
    } finally {
      state.busy = false;
    }
  }

  async function logout(silent) {
    state.key = '';
    state.user = null;
    state.keys = [];
    try { localStorage.removeItem(KEY_STORAGE); } catch (e) { /* ignore */ }
    $('keyNew').classList.add('hidden');
    renderAccount();
    setAuthMode('login');
    if (!silent) showToast('Вы вышли из Fable ID');
  }

  function initAccount() {
    if (!$('authForm')) return;
    $('mixedNote').classList.toggle('hidden', !isMixed());
    $('tabLogin').addEventListener('click', () => setAuthMode('login'));
    $('tabRegister').addEventListener('click', () => setAuthMode('register'));
    $('authForm').addEventListener('submit', submitAuth);
    $('authFoot').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-auth-switch]');
      if (btn) setAuthMode(btn.dataset.authSwitch);
    });
    $('logoutBtn').addEventListener('click', () => logout(false));
    $('keyCreateForm').addEventListener('submit', createKey);
    $('keyCopyBtn').addEventListener('click', async () => {
      const ok = await copyText($('keyNewVal').textContent || '');
      showToast(ok ? 'Ключ скопирован' : 'Не удалось скопировать — выделите ключ вручную');
    });
    setAuthMode('login');

    let saved = '';
    try { saved = localStorage.getItem(KEY_STORAGE) || ''; } catch (e) { /* ignore */ }
    if (saved) {
      state.key = saved;
      refreshMe().then((ok) => { if (ok) renderAccount(); else renderAccount(); });
    }
    renderAccount();
  }
  detectApi().then(initAccount);
})();
