// The phone app for home expenses. It draws everything from a copy of the sheet's numbers that is kept on the phone.
// Every change is shown at once, put in a line ("ops"), and sent to the sheet when there is internet.
// Each change can safely be sent twice: the sheet knows its ID. rules.js holds the rules shared with the script.
(() => {
  'use strict';
  const R = Rules, LINK = /https:\/\/script\.google\.com\/[\w.\/-]+\/exec\?[^\s"'<>]+/;
  const WAIT = 30000, UNDO = 5000, FRESH = 60000;
  const root = document.getElementById('app');

  // ---------- Kept on the phone ----------
  const read = (name, other) => { try { return JSON.parse(localStorage.getItem('hx-' + name)) || other; } catch (e) { return other; } };
  const write = (name, value) => localStorage.setItem('hx-' + name, JSON.stringify(value));
  const forget = name => localStorage.removeItem('hx-' + name);
  let base = null, ops = read('ops', []), seen = null;
  let current = null, reached = true, dead = '', lastTry = 0, touched = false;
  let links = null; // the people with their secret links: only while the app is open, never written down
  const ui = { tab: 'home', sub: '', month: '', q: '', cat: '', who: '', check: false };

  const online = () => navigator.onLine;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  const thisMonth = () => today().slice(0, 7);
  const newBatch = () => 'b' + Date.now().toString(36) + [...crypto.getRandomValues(new Uint8Array(6))].map(b => (b % 36).toString(36)).join('');
  function useBase(data) { base = data; seen = null; R.use(data.cats); }
  function saveOps() { seen = null; write('ops', ops); }

  // The expenses as they will be once everything is sent.
  function view() {
    if (seen) return seen;
    const rows = base.rows.map(a => ({ id: a[0], date: a[1], item: a[2], amt: a[3], cat: a[4], who: a[5], guess: !!(a[6] & 1), picked: !!(a[6] & 2), auto: !!(a[6] & 4), by: a[7] }));
    const at = id => rows.findIndex(r => r.id === id);
    ops.forEach(o => {
      if (o.err) return;
      if (o.kind === 'add') o.list.forEach((x, i) => {
        const id = o.batch + '-' + (i + 1);
        if (at(id) < 0) rows.push({ id, date: x.date, item: x.item, amt: x.amount, cat: x.cat, who: x.who, guess: x.how === 'guess', picked: x.how === 'picked', by: base.me, wait: true });
      });
      const i = o.kind === 'add' ? -1 : at(o.id);
      if (i < 0) return;
      if (o.kind === 'delete') rows.splice(i, 1);
      else rows[i] = Object.assign({}, rows[i], { item: o.x.item, amt: o.x.amount, date: o.x.date, cat: o.x.cat, who: o.x.who, guess: false, picked: true, wait: true });
    });
    const months = {};
    rows.forEach(r => { r.ym = r.date.slice(0, 7); r.day = Number(r.date.slice(8)); (months[r.ym] = months[r.ym] || []).push(r); });
    return seen = { rows, months, past: R.memory_(rows) };
  }

  // ---------- Talking to the sheet ----------
  // Fails only when there was no proper answer. An answer with { error } is still an answer.
  function post(fn, args, link) {
    const to = link || read('link', null), stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT);
    return fetch(to.url, { method: 'POST', body: JSON.stringify({ fn, args: [to.key, ...args], lean: true }), credentials: 'omit', signal: stop.signal })
      .then(r => r.text()).then(t => {
        const r = JSON.parse(t);
        reached = true;
        if (r.k && r.k !== to.key) write('link', { url: to.url, key: r.k });
        return r;
      }).catch(e => { reached = false; throw e; }).finally(() => clearTimeout(timer));
  }
  function take(r) {
    if (!r.data || base && base.at > r.at) return;
    const data = Object.assign(r.data, { at: r.at });
    useBase(data);
    try { write('data', data); } catch (e) { toast('This phone is low on space, so the app may not open offline.'); }
  }
  const isDead = text => /link no longer works/i.test(text);

  function commit(op) {
    ops.push(op);
    try { saveOps(); } catch (e) { ops.pop(); seen = null; toast('This phone has no room left to keep that. Free up some space and try again.'); return false; }
    render();
    flush();
    return true;
  }
  async function flush() {
    if (current || !base || !online() || dead) return;
    current = {};
    try {
      for (;;) {
        const op = ops.find(o => !o.err);
        if (!op) break;
        if (op.until > Date.now()) { setTimeout(flush, op.until - Date.now() + 50); break; }
        current = op;
        op.tried = true;
        saveOps();
        status();
        const r = await (op.kind === 'add' ? post('addItems', [op.batch, op.list]) : op.kind === 'delete' ? post('deleteExpense', [op.id]) : post('changeExpense', [op.x]));
        if (r.error && isDead(r.error)) { dead = r.error; break; }
        if (r.error && /did not answer/.test(r.error)) { reached = false; break; }
        if (r.error) { ops.find(o => o === op || o.key === op.key).err = r.error; saveOps(); render(); continue; }
        take(r);
        ops = ops.filter(o => o.key !== op.key);
        saveOps();
        render();
      }
    } catch (e) { /* no answer: it stays in line */ }
    current = null;
    render();
  }
  const make = (kind, rest) => Object.assign({ kind, key: newBatch() }, rest);

  async function refresh(loud) {
    if (!online()) { reached = false; status(); if (loud) toast('No internet. What you add is kept on this phone.'); return; }
    lastTry = Date.now();
    try {
      const r = await post('openPage', []);
      if (r.error) { if (isDead(r.error)) dead = r.error; else if (loud) toast(r.error); } else {
        dead = '';
        if (!r.data) throw Error('old script');
        const first = !base || base.partial;
        take(r);
        if (first) moveOld();
        if (r.note) toast(r.note);
        else if (loud) toast('Up to date');
      }
    } catch (e) { if (loud) toast('Could not reach your sheet. Try again in a moment.'); }
    render();
    flush();
  }
  // For what can only be done with internet: monthly bills, categories, people.
  async function ask(fn, args, button) {
    if (!online()) return { error: 'This needs internet. Try again when you are connected.' };
    const words = button && button.textContent;
    if (button) { button.disabled = true; button.textContent = 'Saving...'; }
    try {
      const r = await post(fn, args);
      if (r.settings) links = r.settings;
      if (!r.error) { take(r); if (button) render(); }
      return r;
    } catch (e) { return { error: 'Could not reach your sheet. Try again. It will not save twice.' }; } finally { if (button) { button.disabled = false; button.textContent = words; } }
  }

  // ---------- The app before this one ----------
  // Saves that still waited there are taken over. Without internet, its names are enough to go on adding.
  function moveOld() {
    read('queue', []).forEach(q => {
      const got = R.parseText_(q.text, q.day, base.people).entries;
      if (got.length && !ops.some(o => o.batch === q.batch)) ops.push(make('add', { batch: q.batch, list: got.map(x => ready(x)) }));
    });
    saveOps();
    ['queue', 'page', 'months'].forEach(forget);
  }
  function oldBase() {
    const p = read('page', null);
    if (!p || !p.app || !p.app.opts) return null;
    const cats = p.app.opts.cats, all = cats.slice(-1).concat(cats.slice(0, -1));
    return { partial: true, at: 0, today: today(), me: p.app.me, home: 'Home', people: p.app.opts.people, limits: {}, rows: [], due: [], repeats: [], skipped: [], unclear: [],
      cats: all.map(name => { const c = R.CATLIST.find(x => x[1] === name); return { id: c ? c[0] : name, name, bill: !!(c && c[2]), words: '', budget: 0 }; }) };
  }

  // ---------- Small tools for the screen ----------
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k in e && !/^(list|form)$/.test(k)) e[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    e.append(...kids.flat(3).filter(k => k || k === 0));
    return e;
  }
  function s(tag, attrs, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    e.append(...kids.flat().filter(k => k || k === 0));
    return e;
  }
  const icon = (name, small) => s('svg', { class: 'i' + (small ? ' s' : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: ICONS[name] || ICONS.tag }));
  const HUES = { rent: 260, help: 300, family: 20, grocery: 140, health: 10, insurance: 230, food: 50, commute: 90, car: 210, travel: 195, power: 95, phone: 270, subs: 320, loan: 240, kids: 175, clothes: 345, care: 330, repair: 70, house: 60, gadgets: 285, gifts: 0, charity: 15 };
  const catOf = name => base.cats.find(c => c.name === name) || { id: 'others', name };
  function tile(name, small) {
    const id = catOf(name).id, e = h('span', { class: 'tile' + (small ? ' sm' : '') }, icon(ICONS[id] ? id : 'tag'));
    if (HUES[id] !== undefined) { e.dataset.h = '1'; e.style.setProperty('--h', HUES[id]); }
    return e;
  }
  const rs = n => (n < 0 ? '−₹' : '₹') + R.inr_(Math.abs(n));
  const whole = n => rs(Math.round(n));
  const many = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const button = (cls, words, onclick, more) => h('button', Object.assign({ type: 'button', class: cls, onclick }, more), words);
  const iconButton = (name, label, onclick, more) => h('button', Object.assign({ type: 'button', class: 'icon', 'aria-label': label, onclick }, more), icon(name));
  // Asks once more in place, instead of with a window.
  function sure(cls, words, again, run) {
    const b = button(cls, words, () => { if (b.textContent === words) { b.textContent = again; setTimeout(() => { if (b.isConnected && b.textContent === again) b.textContent = words; }, 4000); } else run(b); });
    return b;
  }
  function dayName(date) {
    const now = today();
    if (date === now) return 'Today';
    if (date === R.addDays_(now, -1)) return 'Yesterday';
    const d = new Date(date + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short' }) + ', ' + R.dayLabel_(date) + (date.slice(0, 4) === now.slice(0, 4) ? '' : ' ' + date.slice(0, 4));
  }

  let toastTimer = 0;
  function toast(words, action, run) {
    let t = document.getElementById('toast');
    if (t) t.remove();
    t = h('div', { id: 'toast', role: 'status', popover: 'manual' }, h('span', {}, words), action && button('', action, () => { t.remove(); run(); }));
    // Inside an open window the message has to live in that window, or it can not be tapped.
    (document.querySelector('dialog[open]') || document.body).append(t);
    if (t.showPopover) t.showPopover();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), action ? UNDO : 4000);
  }

  function sheet(title, body, end) {
    const d = h('dialog', { 'aria-label': title }, h('div', { class: 'sheet-top' }, h('h2', {}, title), iconButton('close', 'Close', () => d.close())),
      h('div', { class: 'sheet' }, body), end && h('div', { class: 'sheet-end' }, end));
    d.onclick = ev => { if (ev.target === d) d.close(); };
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  }

  // ---------- The numbers of a month ----------
  // The same sums as on the web page: bills, big one-time buys and refunds count once, the rest at the pace so far.
  function sums(month) {
    const { months } = view(), cur = months[month] || [], now = today(), isNow = month === thisMonth();
    const days = R.daysIn_(month), elapsed = isNow ? Number(now.slice(8)) : month < thisMonth() ? days : 0, left = days - elapsed;
    const total = R.sum_(cur), byCat = R.group_(cur, 'cat'), L = base.limits[month] || null;
    const history = [1, 2, 3].map(k => R.shift_(month, -k)).filter(k => (months[k] || []).some(r => !r.auto)), usual = {};
    history.forEach(k => months[k].forEach(r => { usual[r.cat] = (usual[r.cat] || 0) + r.amt / history.length; }));
    const bill = r => r.auto || R.isBill(r.cat), toCome = {}, est = {};
    const paced = r => !bill(r) && r.amt > 0 && r.amt < R.BIG && r.date <= now ? r.amt * Math.min(1, (R.BIG - r.amt) / (R.BIG - R.SMALL)) : 0;
    if (isNow) {
      if (base.today.slice(0, 7) === month) base.due.forEach(x => { toCome[x.cat] = (toCome[x.cat] || 0) + x.amt; });
      if (L) Object.keys(L.plan).filter(c => R.isBill(c) && (byCat[c] || 0) < L.plan[c] / 2).forEach(c => { toCome[c] = Math.max(toCome[c] || 0, L.plan[c] - Math.max(0, byCat[c] || 0)); });
    }
    const out = { month, cur, now: isNow, days, elapsed, left, total, byCat, L, usual, history, bill, estimate: null };
    if (isNow && elapsed >= 5 && left > 0 && cur.length) {
      cur.forEach(r => { est[r.cat] = (est[r.cat] || 0) + r.amt + paced(r) * (days / elapsed - 1); });
      Object.keys(toCome).forEach(c => { est[c] = (est[c] || 0) + toCome[c]; });
      out.estimate = R.round100_(Object.keys(est).reduce((t, c) => t + est[c], 0));
    }
    const before = months[R.shift_(month, -1)] || [];
    out.before = R.running_(before, R.daysIn_(R.shift_(month, -1)));
    out.sofar = R.running_(cur, days);
    out.then = before.length && elapsed ? out.before[Math.min(elapsed, out.before.length) - 1] : null;
    if (L) {
      const planned = o => Object.keys(o).reduce((t, c) => t + (L.plan[c] ? o[c] : 0), 0);
      out.spent = planned(byCat);
      out.loose = total - out.spent;
      out.rest = L.total - out.spent;
      const kept = isNow ? Object.keys(L.plan).reduce((t, c) => t + Math.max(toCome[c] || 0, R.isBill(c) ? L.by[c] - (byCat[c] || 0) : 0, 0), 0) : 0;
      out.kept = kept;
      out.daily = left ? Math.floor((out.rest - kept) / left) : 0;
      out.over = Object.keys(L.by).filter(c => (byCat[c] || 0) - L.by[c] > 0.004).sort((a, b) => (byCat[b] - L.by[b]) - (byCat[a] - L.by[a]));
      out.estPlanned = out.estimate === null ? null : R.round100_(planned(est));
    }
    return out;
  }
  const newest = rows => rows.slice().reverse().sort((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : 0);

  // ---------- Parts that several screens use ----------
  function monthBar() {
    const last = R.shift_(thisMonth(), 1);
    const go = k => { ui.month = R.shift_(ui.month, k); render(); };
    return h('div', { class: 'month' }, iconButton('left', 'Previous month', () => go(-1)), h('button', { type: 'button', class: 'mth', 'aria-label': R.monthName_(ui.month) + '. Pick another month', 'aria-haspopup': 'dialog', onclick: monthSheet }, R.monthName_(ui.month), icon('down', true)),
      iconButton('right', 'Next month', () => go(1), { disabled: ui.month >= last }));
  }
  // Every month of a year at once, with what was spent, so any month is two taps away.
  function monthSheet() {
    const { months } = view(), now = thisMonth(), last = R.shift_(now, 1), box = h('div');
    const years = [...new Set(Object.keys(months).concat(now, ui.month).filter(m => m <= last).map(m => m.slice(0, 4)))].sort();
    const go = m => { d.close(); Object.assign(ui, { month: m, q: '' }); render(true); };
    const draw = year => {
      const sum = m => R.sum_(months[m] || []), all = Array.from({ length: 12 }, (_, i) => year + '-' + ('0' + (i + 1)).slice(-2)), total = all.reduce((t, m) => t + sum(m), 0);
      const chip = (words, on, onclick) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on), onclick }, words);
      box.replaceChildren(h('div', { class: 'chips' }, years.length > 1 ? years.map(y => chip(y, y === year, () => draw(y))) : [chip('This month', ui.month === now, () => go(now)), chip('Last month', ui.month === R.shift_(now, -1), () => go(R.shift_(now, -1)))]),
        h('p', { class: 'sub yr', role: 'status' }, total ? whole(total) + ' spent in ' + year : 'Nothing written down in ' + year),
        h('div', { class: 'mths' }, all.map(m => h('button', { type: 'button', class: 'mon' + (m === now ? ' now' : ''), 'aria-pressed': String(m === ui.month), 'aria-label': R.monthName_(m) + (months[m] ? ', ' + whole(sum(m)) : ', nothing'), disabled: m > last, onclick: () => go(m) },
          h('b', {}, R.MON[Number(m.slice(5)) - 1]), h('span', { class: 'num' }, months[m] ? R.short_(sum(m)) : '–')))));
    };
    const d = sheet('Pick a month', box, ui.month !== now && years.length > 1 && button('btn quiet', 'Back to this month', () => go(now)));
    draw(ui.month.slice(0, 4));
  }
  function pill() {
    const n = ops.filter(o => !o.err && !(o.until > Date.now())).length;
    const [name, words] = dead ? ['alert', 'Link stopped'] : !online() ? ['offline', n ? 'Offline · ' + n + ' waiting' : 'Offline'] : current && n ? ['clock', 'Sending'] : !reached ? ['alert', n ? n + ' waiting' : 'Not updated'] : n ? ['clock', n + ' waiting'] : [];
    return h('button', { type: 'button', class: 'pill', id: 'pill', hidden: !name, onclick: () => { if (dead) setup(dead); else refresh(true); } }, name && icon(name, true), words);
  }
  function status() { const p = document.getElementById('pill'); if (p) p.replaceWith(pill()); }

  function row(r, opt) {
    // The category leads, and what was typed goes below it. A long name is cut short, never what comes after it.
    const more = [base.people.length > 1 || r.who !== base.me ? r.who : '', r.guess && !r.wait ? 'Check category' : ''].filter(Boolean);
    const main = [tile(r.cat), h('span', { class: 't' }, h('b', {}, r.cat + (r.guess ? '?' : '')), h('span', { class: 'sub' }, r.auto && !r.wait && icon('repeat', true), h('span', { class: 'cut' }, r.item),
      more.length > 0 && h('span', {}, '· ' + more.join(' · ')), r.wait && [h('span', {}, '·'), icon('clock', true), h('span', {}, 'Waiting to send')])),
      h('span', { class: 'a num' + (r.amt < 0 ? ' good' : '') }, r.amt < 0 ? rs(-r.amt) + ' back' : rs(r.amt))];
    if (opt === 'check') return h('div', { class: 'row' }, h('button', { type: 'button', class: 'row t', onclick: () => editor(r) }, main), iconButton('check', r.cat + ' is right for ' + r.item, () => {
      commit(make('change', { id: r.id, x: { id: r.id, item: r.item, amount: r.amt, date: r.date, cat: r.cat, who: r.who } }));
    }));
    return r.id ? h('button', { type: 'button', class: 'row', onclick: () => editor(r) }, main) : h('div', { class: 'row' }, main);
  }
  function byDay(rows, opt) {
    const out = [], totals = R.group_(rows.map(r => ({ d: r.date, amt: r.amt })), 'd');
    newest(rows).forEach((r, i, all) => {
      if (!i || all[i - 1].date !== r.date) out.push(h('div', { class: 'day' }, h('span', {}, dayName(r.date)), h('span', { class: 'num' }, rs(totals[r.date]))));
      out.push(row(r, opt));
    });
    return out;
  }
  const empty = (name, title, words, action) => h('div', { class: 'empty' }, h('span', { class: 'tile' }, icon(name)), h('h2', {}, title), h('p', {}, words), action);
  const note = (name, words, onclick, warn) => h(onclick ? 'button' : 'div', { class: 'note' + (warn ? ' warn' : ''), type: onclick && 'button', onclick }, icon(name), h('span', {}, words), onclick && icon('right', true));

  // ---------- Home ----------
  function home() {
    const c = sums(ui.month), L = c.L, name = R.MONTH[Number(ui.month.slice(5)) - 1];
    const facts = [];
    let pace = null;
    if (L) {
      const share = L.total > 0 ? Math.max(0, Math.min(1, c.spent / L.total)) : 1, fill = h('i'), mark = h('u'), label = h('em', {}, 'today');
      fill.style.width = share * 100 + '%';
      const at = Math.min(97, Math.max(3, (c.elapsed - .5) / c.days * 100)) + '%';
      mark.style.left = label.style.left = at;
      pace = h('div', { class: 'pace', role: 'img', 'aria-label': Math.round(share * 100) + '% of the budget is spent' + (c.now ? ', on day ' + c.elapsed + ' of ' + c.days : '') }, fill, c.now && [mark, label]);
      facts.push(h('div', {}, h('b', { class: 'num' }, c.rest >= 0 ? whole(c.rest) + ' left' : whole(-c.rest) + ' over'), h('span', { class: 'sub' }, 'of ' + whole(L.total) + ' budget')));
      if (c.now && c.left && c.daily > 0) facts.push(h('div', {}, h('b', { class: 'num' }, whole(c.daily) + ' a day'), h('span', { class: 'sub' }, 'for ' + many(c.left, 'day') + (c.kept >= 1 ? ', bills kept aside' : ''))));
    } else {
      if (c.then !== null && c.then > 0) {
        const diff = c.total - c.then;
        facts.push(h('div', {}, h('b', { class: 'num' }, Math.abs(diff) < 1 ? 'Same' : whole(Math.abs(diff)) + (diff > 0 ? ' more' : ' less')), h('span', { class: 'sub' }, c.now ? 'than by this day last month' : 'than the month before')));
      }
      if (!base.partial) facts.push(h('div', {}, button('lk', 'Set a budget', () => open('more', 'cats'))));
    }
    const notes = [], stuck = ops.filter(o => o.err), check = c.cur.filter(r => r.guess && !r.wait).length;
    if (dead) notes.push(note('alert', 'Your private link stopped working. Tap to paste the new one.', () => setup(dead), true));
    if (stuck.length) notes.push(note('alert', (stuck.length === 1 ? 'One change was' : stuck.length + ' changes were') + ' not saved. Tap to see why.', stuckSheet, true));
    if (base.partial) notes.push(note('offline', 'You can add expenses now. Your month shows once there is internet.'));
    if (check) notes.push(note('tag', check === 1 ? 'One expense needs a category check' : check + ' expenses need a category check', () => { open('list'); ui.check = true; render(); }));
    if (c.over && c.over.length) { const k = c.over[0]; notes.push(note('alert', k + ' is ' + whole(c.byCat[k] - L.by[k]) + ' over its budget' + (c.over.length > 1 ? ', and ' + (c.over.length - 1) + ' more' : ''), () => open('insights'), true)); }
    else if (c.estPlanned && c.estPlanned > L.total) notes.push(note('chart', 'At this pace the month ends near ' + whole(c.estPlanned) + ', ' + whole(c.estPlanned - L.total) + ' over budget', () => open('insights')));
    if (base.skipped.length) notes.push(note('alert', 'Row ' + base.skipped.join(', ') + ' of the Log tab can not be read. Please fix it in the sheet.'));
    const recent = newest(c.cur).slice(0, 12);
    // Whole days only, so the total of a day is never cut in half.
    const show = c.cur.filter(r => !recent.length || r.date >= recent[recent.length - 1].date);
    return [
      h('div', { class: 'field' }, h('div', { class: 'top' }, monthBar(), pill()),
        h('div', { class: 'total' }, h('div', { class: 'sub' }, (c.now ? 'Spent so far' : 'Spent in ' + name) + (c.loose >= 1 && c.total > 0 ? ', ' + whole(c.loose) + ' of it with no budget' : '')), h('div', { class: 'big num' }, whole(c.total)), pace, facts.length > 0 && h('div', { class: 'facts' }, facts)),
        h('button', { type: 'button', class: 'type', onclick: () => editor(null, 'many') }, h('span', {}, 'Type it: uber 350 lunch 600'), icon('plus'))),
      notes.length > 0 && h('section', {}, notes.slice(0, 3)),
      c.cur.length ? h('section', {}, h('div', { class: 'head' }, h('h2', {}, 'Latest'), button('lk', 'See all ' + c.cur.length, () => open('list'))), byDay(show))
        : !base.partial && empty('list', c.now ? 'Nothing spent yet' : 'Nothing in ' + name, c.now ? 'Tap the plus button and add your first one, like milk 60.' : 'No expenses are written down for this month.'),
    ];
  }

  // ---------- All expenses ----------
  function results() {
    const v = view(), q = R.plain_(ui.q).trim();
    let rows = q ? v.rows : v.months[ui.month] || [];
    const check = rows.filter(r => r.guess && !r.wait).length;
    if (q) rows = rows.filter(r => (R.plain_(r.item) + R.plain_(r.cat) + ' ' + r.amt + ' ').includes(q));
    if (ui.cat) rows = rows.filter(r => r.cat === ui.cat);
    if (ui.who) rows = rows.filter(r => r.who === ui.who);
    if (ui.check) rows = rows.filter(r => r.guess && !r.wait);
    const chip = (words, on, onclick, extra) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on), onclick }, extra, words);
    const set = o => () => { Object.assign(ui, o); render(); };
    const chips = h('div', { class: 'chips' },
      chip('All', !ui.cat && !ui.who && !ui.check, set({ cat: '', who: '', check: false })),
      (check > 0 || ui.check) && chip('To check' + (check ? ' ' + check : ''), ui.check, set({ check: !ui.check })),
      chip(ui.cat || 'Category', !!ui.cat, () => { if (ui.cat) set({ cat: '' })(); else pickSheet(name => set({ cat: name })()); }, ui.cat ? icon('close', true) : icon('tag', true)),
      base.people.length > 1 && base.people.map(p => chip(p, ui.who === p, set({ who: ui.who === p ? '' : p }))));
    const filtered = q || ui.cat || ui.who || ui.check, few = rows.length > 300 ? newest(rows).slice(0, 300) : rows;
    return [chips, rows.length ? [h('p', { class: 'sub', role: 'status' }, many(rows.length, 'expense') + (q ? ' in all months' : '') + ' · ' + rs(R.sum_(rows)) + (few !== rows ? ' · showing the newest 300' : '')), byDay(few, ui.check && 'check')]
      : ui.check ? empty('check', 'All checked', 'Every expense has a category you agreed with.', button('btn quiet', 'Show all expenses', set({ check: false })))
      : filtered ? empty('search', 'Nothing found', 'Try another word, or take off a filter.', button('btn quiet', 'Clear search and filters', set({ q: '', cat: '', who: '', check: false })))
      : empty('list', 'Nothing here yet', 'Expenses of this month show up here.')];
  }
  function list() {
    const box = h('div', {}, results());
    const input = h('input', { class: 'in', type: 'search', placeholder: 'Search all months', value: ui.q, 'aria-label': 'Search all months', enterKeyHint: 'search', autocomplete: 'off',
      oninput: () => { ui.q = input.value; box.replaceChildren(...results().flat(3).filter(Boolean)); } });
    return [h('div', { class: 'top plain' }, monthBar(), pill()), h('section', {}, h('h1', { class: 'vh' }, 'Expenses'), h('div', { class: 'find' }, icon('search'), input), box)];
  }

  // ---------- Insights ----------
  function insights() {
    const c = sums(ui.month), L = c.L, { months } = view();
    const cats = Object.keys(c.byCat).concat(L ? Object.keys(L.plan).filter(k => !(k in c.byCat)) : []).sort((a, b) => (c.byCat[b] || 0) - (c.byCat[a] || 0));
    const max = Math.max(1, ...cats.map(k => Math.max(c.byCat[k] || 0, L && L.by[k] || 0)));
    const catRow = k => {
      const v = c.byCat[k] || 0, cap = L && L.plan[k] ? L.by[k] : null, over = cap !== null && v - cap > 0.004, fill = h('i', { class: over && 'over' }), mark = h('u'), bits = [];
      fill.style.width = Math.max(0, v / max * 100) + '%';
      if (cap !== null) { mark.style.left = Math.max(0, cap) / max * 100 + '%'; bits.push(over ? h('b', { class: 'bad' }, 'Over by ' + whole(v - cap)) : whole(cap - v) + ' left of ' + whole(cap)); }
      if (c.usual[k] > 0) bits.push((bits.length ? ' · ' : '') + 'usually ' + whole(R.round100_(c.usual[k])));
      return h('button', { type: 'button', class: 'cat', onclick: () => { open('list'); ui.cat = k; render(); } },
        h('span', { class: 'l' }, tile(k, true), h('b', {}, k), h('span', { class: 'num' }, whole(v))), h('span', { class: 'track' }, fill, cap !== null && mark), bits.length > 0 && h('span', { class: 'sub' }, bits));
    };
    const people = R.group_(c.cur, 'who'), big = c.cur.filter(r => !c.bill(r) && r.amt > 0).sort((a, b) => b.amt - a.amt).slice(0, 5);
    const six = [-5, -4, -3, -2, -1, 0].map(k => R.shift_(ui.month, k));
    return [h('div', { class: 'top plain' }, monthBar(), pill()), h('h1', { class: 'vh' }, 'Insights'),
      !c.cur.length && empty('chart', 'Nothing to show yet', 'Charts appear once this month has expenses.'),
      c.cur.length > 0 && Math.max(c.elapsed, 0) >= 2 && h('section', {}, h('h2', {}, 'Running total'), running(c)),
      cats.length > 0 && h('section', {}, h('div', { class: 'head' }, h('h2', {}, 'By category'), button('lk', L ? 'Edit budgets' : 'Set budgets', () => open('more', 'cats'))), L && h('p', { class: 'sub' }, 'The line marks the budget.'), cats.map(catRow)),
      six.filter(k => (months[k] || []).length).length > 1 && h('section', {}, h('h2', {}, 'Last 6 months'), bars(six, months)),
      Object.keys(people).length > 1 && h('section', {}, h('h2', {}, 'Who paid'), Object.keys(people).sort((a, b) => people[b] - people[a]).map(p =>
        h('div', { class: 'row' }, h('span', { class: 'tile' }, icon('user')), h('span', { class: 't' }, h('b', {}, p)), h('span', { class: 'a num' }, whole(people[p]))))),
      big.length > 1 && h('section', {}, h('h2', {}, 'Biggest spends'), h('p', { class: 'sub' }, 'Bills are left out.'), big.map(r => row(r)))];
  }
  function running(c) {
    const W = 340, H = 176, l = 42, r = 10, t = 12, b = 22, cur = c.sofar.slice(0, c.now ? c.elapsed : c.days), prev = c.then === null ? [] : c.before, n = Math.max(c.days, prev.length);
    const top = R.nice_(Math.max(0, ...cur, ...prev)), x = d => l + (d - 1) / (n - 1) * (W - l - r), y = v => t + (1 - Math.max(0, v) / top.max) * (H - t - b);
    const path = a => a.map((v, i) => (i ? 'L' : 'M') + x(i + 1).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
    const a = R.MON[Number(c.month.slice(5)) - 1], p = R.MON[Number(R.shift_(c.month, -1).slice(5)) - 1];
    const key = h('div', { class: 'key', 'aria-live': 'off' }), dot = s('circle', { class: 'dot', r: 4.5 }), hair = s('line', { class: 'hair', y1: t, y2: H - b, visibility: 'hidden' });
    const point = day => {
      const i = day || cur.length;
      key.replaceChildren(...[h('span', { class: 'num' }, h('i'), a + ' ' + (i <= cur.length ? whole(cur[i - 1]) : 'not yet')), prev.length && h('span', { class: 'num p' }, h('i'), p + ' ' + whole(prev[Math.min(i, prev.length) - 1])), h('span', {}, 'by day ' + i)].filter(Boolean));
      const j = Math.min(i, cur.length);
      dot.setAttribute('cx', x(j)); dot.setAttribute('cy', y(cur[j - 1]));
      hair.setAttribute('x1', x(i)); hair.setAttribute('x2', x(i)); hair.setAttribute('visibility', day ? 'visible' : 'hidden');
    };
    const plot = s('svg', { class: 'plot', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Running total. ${a}: ${whole(cur[cur.length - 1])}.` + (prev.length ? ` ${p} by the same day: ${whole(c.then)}.` : '') },
      top.ticks.map(v => [s('line', { class: 'g', x1: l, x2: W - r, y1: y(v), y2: y(v) }), s('text', { x: l - 6, y: y(v) + 4, 'text-anchor': 'end' }, R.short_(v))]).flat(),
      [1, 10, 20, n].map(d => s('text', { x: x(d), y: H - 5, 'text-anchor': 'middle' }, String(d))), hair,
      prev.length > 0 && s('path', { class: 'prev', d: path(prev) }), s('path', { class: 'cur', d: path(cur) }), dot);
    const move = ev => { const box = plot.getBoundingClientRect(); point(Math.max(1, Math.min(n, Math.round(((ev.clientX - box.left) / box.width * W - l) / (W - l - r) * (n - 1)) + 1))); };
    plot.addEventListener('pointerdown', move);
    plot.addEventListener('pointermove', move);
    plot.addEventListener('pointerleave', () => point(0));
    point(0);
    return [key, plot];
  }
  function bars(keys, months) {
    const W = 340, H = 150, vals = keys.map(k => Math.max(0, R.sum_(months[k] || []))), max = Math.max(1, ...vals), slot = W / 6, bw = 34, y0 = H - 24;
    return s('svg', { class: 'plot', viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Spending in the last 6 months' }, keys.map((k, i) => {
      const hgt = vals[i] / max * (y0 - 22), x = i * slot + (slot - bw) / 2, on = k === ui.month, q = Math.min(5, hgt);
      const g = s('g', { role: 'button', tabindex: 0, 'aria-label': R.monthName_(k) + ', ' + whole(vals[i]) }, s('rect', { x: i * slot, y: 0, width: slot, height: H, fill: 'transparent' }),
        vals[i] > 0 && s('path', { class: 'b' + (on ? ' on' : ''), d: `M${x} ${y0}v${-(hgt - q)}q0 ${-q} ${q} ${-q}h${bw - 2 * q}q${q} 0 ${q} ${q}v${hgt - q}z` }),
        s('text', { x: x + bw / 2, y: y0 - hgt - 7, 'text-anchor': 'middle', class: on ? 'strong' : '' }, vals[i] ? R.short_(vals[i]) : '–'), s('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle', class: on ? 'strong' : '' }, R.MON[Number(k.slice(5)) - 1]));
      const go = () => { ui.month = k; render(); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
      return g;
    }));
  }

  // ---------- Adding and editing ----------
  // An expense as the sheet wants it, with its category worked out.
  function ready(x) {
    const picked = !!x.picked, g = picked ? { cat: x.cat, sure: true } : R.pickCat_({ item: x.item, cat: x.cat || '' }, view().past);
    return { item: x.item, amount: x.amount, date: x.date, cat: g.cat, how: picked ? 'picked' : g.sure ? 'sure' : 'guess', who: x.who || base.me };
  }
  const twinOf = (x, id) => view().rows.find(r => r.id !== id && R.repeat_(x, r));
  // What is bought often, most often first, with the price if it is always the same.
  function favourites(typed) {
    const from = R.addDays_(today(), -120), all = {}, want = R.plain_(typed).trim();
    view().rows.forEach(r => {
      if (r.date < from || r.auto || r.amt <= 0) return;
      const k = R.itemKey_(r.item), f = all[k] = all[k] || { n: 0, same: true };
      f.same = f.same && (!f.n || f.amt === r.amt);
      Object.assign(f, { n: f.n + 1, item: r.item, amt: r.amt, cat: r.cat, last: r.date });
    });
    return Object.keys(all).filter(k => want ? k.includes(' ' + want) && k.trim() !== want : all[k].n > 1).map(k => all[k]).sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : -1)).slice(0, 6);
  }
  function grid(chosen, pick) {
    const cats = base.cats.slice(1).concat(base.cats[0]);
    return h('div', { class: 'grid' }, cats.map(c => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(c.name === chosen), onclick: () => pick(c.name) }, tile(c.name), c.name)));
  }
  function pickSheet(done) { const d = sheet('Pick a category', grid('', name => { d.close(); done(name); })); }

  function editor(old, mode) {
    const blank = { mode: read('mode', { m: 'many' }).m, fix: {}, item: '', amount: '', date: today(), cat: '', picked: false, who: base.me, back: false, text: '', on: today() };
    const f = old ? { mode: 'one', item: old.item, amount: String(Math.abs(old.amt)), date: old.date, cat: old.cat, picked: true, who: old.who, back: old.amt < 0 } : Object.assign(blank, read('draft', {}));
    if (!old && f.date === f.on) f.date = f.on = today(); // left open since another day
    if (mode) f.mode = mode;
    const keep = () => { if (!old) try { write('draft', f); } catch (e) {} };
    const body = h('div'), err = h('p', { class: 'err', role: 'alert' }), save = button('btn', 'Save', () => done());
    let showGrid = false, d;

    const now = () => {
      const amount = Math.abs(R.money_(f.amount)) || 0, item = f.item.trim() || (f.picked ? f.cat : '');
      return ready({ item, amount: f.back ? -amount : amount, date: f.date, cat: f.picked ? f.cat : '', picked: f.picked, who: f.who });
    };
    const several = () => {
      const got = R.parseText_(f.text, today(), base.people);
      return { problems: got.problems, list: got.entries.map(x => { const own = f.fix[R.itemKey_(x.item)]; return ready(own ? Object.assign(x, { cat: own, picked: true }) : x); }) };
    };

    function one() {
      err.className = 'err';
      const amount = h('input', { inputMode: 'decimal', value: f.amount, placeholder: '0', 'aria-label': 'Amount in rupees', enterKeyHint: 'next', autocomplete: 'off', maxLength: 11 });
      const item = h('input', { class: 'in', value: f.item, placeholder: 'What was it for?', 'aria-label': 'What was it for?', maxLength: 80, enterKeyHint: 'done', autocomplete: 'off', autocapitalize: 'none' });
      const often = h('div', { class: 'chips' }), cat = h('div', { class: 'fieldset' }), twin = h('div'), when = h('div', { class: 'chips' });
      const size = () => { amount.style.width = Math.max(1, amount.value.length) + .3 + 'ch'; };
      const chip = (words, on, onclick) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(on), onclick }, words);
      const drawOften = () => {
        const list = old ? [] : favourites(f.item);
        often.hidden = !list.length;
        often.replaceChildren(...list.map(x => h('button', { type: 'button', class: 'chip', onclick: () => {
          Object.assign(f, { item: x.item, cat: x.cat, picked: true });
          item.value = x.item;
          if (!f.amount && x.same && x.n > 1) { f.amount = amount.value = String(x.amt); size(); }
          drawOften(); update();
          if (!f.amount) amount.focus();
        } }, x.item)));
      };
      const drawCat = () => {
        const x = now(), known = f.picked || f.item.trim();
        cat.replaceChildren(h('span', { class: 'l' }, 'Category'), h('button', { type: 'button', class: 'row in', 'aria-expanded': String(showGrid), onclick: () => { showGrid = !showGrid; drawCat(); } },
          known ? tile(x.cat, true) : h('span', { class: 'tile sm' }, icon('tag')), h('span', { class: 't' }, h('b', {}, known ? x.cat : 'Picked for you as you type')), h('span', { class: 'sub' }, known && x.how === 'guess' ? 'Is this right?' : 'Change')),
          ...(showGrid ? [grid(known ? x.cat : '', name => { Object.assign(f, { cat: name, picked: true }); showGrid = false; update(); })] : []));
      };
      const drawWhen = () => {
        const y = R.addDays_(today(), -1), other = f.date !== today() && f.date !== y, input = h('input', { type: 'date', value: f.date, 'aria-label': 'Pick another date', onclick: () => { try { input.showPicker(); } catch (e) {} },
          onchange: () => { if (R.realDate_(input.value)) { f.date = input.value; update(); } } });
        const pick = date => () => { f.date = date; update(); };
        const box = h('span', { class: 'chip date', 'aria-pressed': String(other) }, icon('calendar', true), other ? dayName(f.date) : 'Other day', input);
        when.replaceChildren(chip('Today', f.date === today(), pick(today())), chip('Yesterday', f.date === y, pick(y)), box);
      };
      const who = h('div', { class: 'chips' });
      const drawWho = () => who.replaceChildren(...base.people.concat(base.people.includes(f.who) ? [] : f.who).map(p => chip(p, f.who === p, () => { f.who = p; update(); })));
      const back = h('div', { class: 'chips' });
      const update = () => {
        const x = now(), same = x.item && x.amount && twinOf(x, old && old.id);
        drawCat(); drawWhen(); drawWho();
        back.replaceChildren(chip('Money came back to me', f.back, () => { f.back = !f.back; update(); }));
        twin.replaceChildren(...(same && !old ? [h('div', { class: 'fieldset' }, note('alert', 'Already there? ' + same.item + ' ' + rs(same.amt) + ', ' + dayName(same.date).toLowerCase() + (same.who === base.me ? '' : ', ' + same.who + ' paid') + '. Save only if this is another one.'))] : []));
        save.disabled = !x.item || !x.amount;
        save.textContent = old ? 'Save changes' : x.amount ? 'Save ' + rs(Math.abs(x.amount)) : 'Save';
        err.textContent = '';
        keep();
      };
      amount.oninput = () => { amount.value = amount.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d\d)\d+/, '$1'); f.amount = amount.value; size(); update(); };
      amount.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); item.focus(); } };
      item.oninput = () => { f.item = item.value; if (!old && f.picked && !f.byHand) f.picked = false; drawOften(); update(); };
      item.onkeydown = ev => { if (ev.key === 'Enter' && !save.disabled) { ev.preventDefault(); done(); } };
      body.replaceChildren(h('label', { class: 'amount' }, h('span', {}, '₹'), amount), item, often, twin, cat,
        h('div', { class: 'fieldset' }, h('span', { class: 'l' }, 'When'), when),
        base.people.length > 1 ? h('div', { class: 'fieldset' }, h('span', { class: 'l' }, 'Who paid'), who) : '', h('div', { class: 'fieldset' }, back),
        ...(old ? [old.auto ? h('p', { class: 'sub fieldset' }, 'This comes in every month. Here you change only this month. To change it for good, go to More, then Monthly bills.') : '',
          h('div', { class: 'fieldset' }, sure('btn quiet bad', 'Delete', 'Tap again to delete', remove))] : []));
      size(); drawOften(); update();
      return amount;
    }

    // Type it like a note: "uber 350 lunch 600". Every expense shows up below with its category, which can be tapped to correct it.
    function lots() {
      const text = h('textarea', { class: 'in', value: f.text, rows: 3, placeholder: 'uber 350 lunch 600\npetrol 2000 yesterday', 'aria-label': 'Type your expenses', autocomplete: 'off', autocapitalize: 'none' });
      const often = h('div', { class: 'chips' }), out = h('div', { 'aria-live': 'polite' });
      let open = '';
      // The words after the last price: what is being typed now.
      const part = () => (f.text.match(/(?:^|[\n;,]|\d\s)\s*([^\d\n;,]*)$/) || ['', ''])[1];
      const drawOften = () => {
        const typed = part(), list = favourites(typed);
        often.hidden = !list.length;
        often.replaceChildren(...list.map(x => h('button', { type: 'button', class: 'chip', onclick: () => {
          const before = f.text.slice(0, f.text.length - typed.length).trimEnd();
          text.value = f.text = (before ? before + '\n' : '') + x.item + ' ' + (x.same ? x.amt : '');
          update();
          text.focus();
        } }, x.item + (x.same ? ' ' + rs(x.amt) : ''))));
      };
      const update = () => {
        const got = several(), typed = f.text.trim();
        const rows = got.list.filter(x => x.item && x.amount).map((x, n) => {
          const id = n + x.item, same = twinOf(x), when = x.date === today() ? '' : ' · ' + dayName(x.date);
          return [h('button', { type: 'button', class: 'row', 'aria-expanded': String(open === id), 'aria-label': x.item + ', ' + rs(x.amount) + ', ' + x.cat + '. Change category', onclick: () => { open = open === id ? '' : id; update(); } },
            tile(x.cat), h('span', { class: 't' }, h('b', {}, x.item), h('span', { class: 'sub' }, h('span', { class: 'cc' + (x.how === 'guess' ? ' ask' : '') }, x.cat + (x.how === 'guess' ? '?' : '')), when + (x.who === base.me ? '' : ' · ' + x.who) + (same ? ' · already there?' : ''))),
            h('span', { class: 'a num' }, x.amount < 0 ? rs(-x.amount) + ' back' : rs(x.amount))),
          open === id && [h('p', { class: 'sub' }, 'Pick the right one. It is remembered for next time.'), grid(x.cat, name => { f.fix[R.itemKey_(x.item)] = name; open = ''; update(); })]];
        });
        out.replaceChildren(...(typed ? [] : [h('p', { class: 'sub fieldset' }, 'Write the thing and its price. Add "yesterday", a date' + (base.people.length > 1 ? ', or "paid by ' + base.people.find(p => p !== base.me) + '"' : '') + ' if you need to.')]), ...rows.flat(3).filter(Boolean));
        // Halfway through a word there is no price yet. That is a hint, not a mistake.
        const half = part().trim() && got.problems.length === 1 && /^No amount/.test(got.problems[0]);
        err.className = half ? 'sub hint' : 'err';
        err.textContent = half ? 'Now add the price of "' + part().trim() + '"' : typed ? got.problems.join(' ') : '';
        save.disabled = !got.list.length || got.problems.length > 0;
        save.textContent = !save.disabled ? 'Save ' + (got.list.length === 1 ? got.list[0].item + ' ' + rs(got.list[0].amount) : many(got.list.length, 'expense') + ', ' + rs(R.sum_(got.list.map(x => ({ amt: x.amount }))))) : 'Save';
        drawOften();
        keep();
      };
      text.oninput = () => { f.text = text.value; update(); };
      body.replaceChildren(text, often, out);
      update();
      return text;
    }

    function done() {
      if (save.disabled) return;
      if (old) {
        const x = now();
        const op = make('change', { id: old.id, x: { id: old.id, item: x.item, amount: x.amount, date: x.date, cat: x.cat, who: x.who } });
        if (commit(op)) { d.close(); toast('Changed'); }
        return;
      }
      const list = f.mode === 'one' ? [now()] : several().list, op = make('add', { batch: newBatch(), list });
      if (!commit(op)) return;
      forget('draft');
      d.close();
      const month = list[0].date.slice(0, 7);
      if (ui.month !== month && list.every(x => x.date.slice(0, 7) === month)) { ui.month = month; render(); }
      toast((list.length === 1 ? 'Saved ' + list[0].item + ' ' + rs(list[0].amount) : 'Saved ' + list.length + ' expenses') + (online() ? '' : ' on this phone'), 'Undo', () => {
        // Once it was sent, or may have been, it has to be deleted in the sheet too.
        if (!op.tried) { ops = ops.filter(o => o.key !== op.key); saveOps(); render(); } else list.forEach((x, i) => commit(make('delete', { id: op.batch + '-' + (i + 1) })));
      });
    }
    function remove() {
      const op = make('delete', { id: old.id, until: Date.now() + UNDO });
      if (!commit(op)) return;
      d.close();
      toast('Deleted ' + old.item, 'Undo', () => { ops = ops.filter(o => o.key !== op.key); saveOps(); render(); });
    }

    const seg = h('div', { class: 'seg' });
    const draw = () => {
      seg.replaceChildren(...[['many', 'Quick type'], ['one', 'Fill a form']].map(([m, words]) => h('button', { type: 'button', 'aria-pressed': String(f.mode === m), onclick: () => { f.mode = m; write('mode', { m }); draw().focus(); } }, words)));
      return f.mode === 'one' ? one() : lots();
    };
    d = sheet(old ? 'Edit expense' : 'Add expense', [!old && seg, body, err], save);
    const first = old ? one() : draw();
    if (!old) first.focus();
  }

  function stuckSheet() {
    const list = ops.filter(o => o.err), gone = (o, retry) => { if (retry) delete o.err; else ops = ops.filter(x => x !== o); saveOps(); d.close(); render(); flush(); };
    const d = sheet('Not saved', list.map(o => h('div', { class: 'fieldset' }, h('b', {}, o.kind === 'add' ? o.list.map(x => x.item + ' ' + rs(x.amount)).join(', ') : o.kind === 'delete' ? 'Deleting an expense' : 'Change to ' + o.x.item + ' ' + rs(o.x.amount)), h('p', { class: 'sub' }, o.err),
      h('div', { class: 'two' }, button('btn quiet', 'Try again', () => gone(o, true)), sure('btn quiet bad', 'Throw away', 'Tap again', () => gone(o))))));
  }

  // ---------- More ----------
  const link = (name, title, words, onclick) => h('button', { type: 'button', class: 'row', onclick }, h('span', { class: 'tile' }, icon(name)), h('span', { class: 't' }, h('b', {}, title), h('span', { class: 'sub' }, words)), icon('right', true));
  const options = (list, value) => { const e = h('select', { class: 'in' }, list.map(([v, words]) => h('option', { value: v }, words))); e.value = value; return e; };
  const field = (words, input) => h('label', { class: 'fieldset' }, h('span', { class: 'l' }, words), input);
  const screen = (title, ...kids) => [h('div', { class: 'top back plain' }, iconButton('left', 'Back', () => history.back()), h('h1', {}, title), pill()), h('section', {}, kids)];
  // A window with a form. "run" gives { fn, args } for the sheet.
  function form(title, fields, run, extra) {
    const err = h('p', { class: 'err', role: 'alert' }), save = button('btn', 'Save', () => go(run(), save));
    const go = async (q, b) => { err.textContent = ''; const r = await ask(q.fn, q.args, b); if (r.error) err.textContent = r.error; else { d.close(); toast((r.msg || 'Saved').replace(/^✅\s*/, '')); } };
    const d = sheet(title, [fields, extra && extra(go), err], save);
    return d;
  }

  function more() {
    if (ui.sub === 'bills') return bills();
    if (ui.sub === 'cats') return cats();
    if (ui.sub === 'people') return people();
    const n = base.repeats.length, withBudget = base.cats.filter(c => c.budget).length;
    return [h('div', { class: 'top plain' }, h('h1', {}, base.home === 'Home' ? 'More' : base.home), pill()), h('section', {},
      link('repeat', 'Monthly bills', n ? many(n, 'bill') + ', ' + whole(base.repeats.reduce((t, x) => t + x.amount, 0)) + ' a month' : 'Rent, school fees, a cook: added by themselves', () => open('more', 'bills')),
      link('tag', 'Categories and budgets', withBudget ? many(withBudget, 'budget') + ' set' : 'No budgets set yet', () => open('more', 'cats')),
      link('user', 'People and links', base.people.join(', '), () => open('more', 'people')),
      link('home', 'Home name and leftover budgets', base.carry ? 'Leftovers move to the next month' : 'Leftovers do not carry over', homeForm),
      link('link', 'Use another private link', 'If you were sent a new one', () => setup(''))),
    h('section', {}, h('p', { class: 'sub' }, base.at ? 'Last updated ' + new Date(base.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '. ' : '', 'Adding, changing and deleting expenses also works without internet.'),
      h('div', { class: 'two' }, button('btn quiet', 'Update now', () => refresh(true))))];
  }
  function homeForm() {
    const name = h('input', { class: 'in', value: base.home, maxLength: 30 }), carry = h('input', { type: 'checkbox', checked: !!base.carry });
    form('Your home', [field('Name', name), h('label', { class: 'tick' }, carry, 'Move what is left of a budget to the next month, and take off what was overspent')], () => ({ fn: 'saveHome', args: [{ name: name.value, carry: carry.checked }] }));
  }
  function bills() {
    const now = thisMonth();
    return screen('Monthly bills', base.repeats.length ? base.repeats.map(x => h('button', { type: 'button', class: 'row', onclick: () => billForm(x) }, tile(x.cat), h('span', { class: 't' }, h('b', {}, x.name),
      h('span', { class: 'sub' }, [x.until ? 'Until ' + R.monthName_(x.until) : x.from > now ? 'From ' + R.monthName_(x.from) : 'Day ' + x.day + ' of the month', base.people.length > 1 && ' · ' + x.who, x.typed ? ' · typed in this month' : ''].filter(Boolean))), h('span', { class: 'a num' }, rs(x.amount))))
      : empty('repeat', 'No monthly bills yet', 'Add rent, fees or salaries once. They come in by themselves each month.'),
    base.unclear.length > 0 && note('alert', 'Row ' + base.unclear.join(', ') + ' of the Recurring tab can not be read. Please fix it in the sheet.'), h('div', { class: 'two' }, button('btn', 'Add a monthly bill', () => billForm({}))));
  }
  function billForm(x) {
    const now = thisMonth(), from = x.from > now ? x.from : now, name = h('input', { class: 'in', value: x.name || '', maxLength: 40, placeholder: 'Rent', readOnly: !!x.name }), amount = h('input', { class: 'in', value: x.amount || '', inputMode: 'decimal' });
    const cat = options(base.cats.slice(1).concat(base.cats[0]).map(c => [c.name, c.name]), x.cat || base.cats[1].name), who = options(base.people.map(p => [p, p]), x.who || base.me);
    const day = options(Array.from({ length: 28 }, (_, i) => [i + 1, i + 1]), x.day || 1), start = options([-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(k => R.shift_(now, k)).map(m => [m, R.monthName_(m)]), from);
    form(x.name ? 'Change ' + x.name : 'New monthly bill', [field('Name', name), field('Amount', amount), field('Category', cat), base.people.length > 1 && field('Who pays', who), field('Day of the month', day), field(x.name ? 'Change it from' : 'Starting', start)],
      () => ({ fn: 'saveRepeat', args: [{ name: name.value, amount: amount.value, cat: cat.value, who: who.value, day: day.value, from: start.value }] }),
      go => x.name && [x.loose && h('div', { class: 'fieldset' }, h('p', { class: 'sub' }, 'Not added this month, because "' + x.loose + '" is the same amount.'), h('div', { class: 'two' }, button('btn quiet', 'Add ' + x.name + ' too', ev => go({ fn: 'addRepeatNow', args: [x.name] }, ev.target)))),
        h('div', { class: 'fieldset' }, sure('btn quiet bad', 'Stop this bill', 'Tap again to stop', b => go({ fn: 'stopRepeat', args: [x.name] }, b)))]);
  }
  function cats() {
    const spent = R.group_(view().months[thisMonth()] || [], 'cat'), total = base.cats.reduce((t, c) => t + c.budget, 0);
    return screen('Categories and budgets', total > 0 && h('p', { class: 'sub' }, 'All budgets together: ' + whole(total) + ' a month'),
      base.cats.slice().sort((a, b) => b.budget - a.budget).map(c => h('button', { type: 'button', class: 'row', onclick: () => catForm(c) }, tile(c.name), h('span', { class: 't' }, h('b', {}, c.name), h('span', { class: 'sub' }, whole(spent[c.name] || 0) + ' this month' + (c.bill ? ' · bill' : ''))),
        h('span', { class: 'a num' + (c.budget ? '' : ' sub') }, c.budget ? whole(c.budget) : 'Set budget'))), h('div', { class: 'two' }, button('btn', 'Add a category', () => catForm({ name: '', words: '', budget: 0 }))));
  }
  function catForm(c) {
    const name = h('input', { class: 'in', value: c.name, maxLength: 40 }), budget = h('input', { class: 'in', value: c.budget || '', inputMode: 'decimal', placeholder: 'No budget' }), words = h('input', { class: 'in', value: c.words, maxLength: 150, placeholder: 'words, with, commas' }), bill = h('input', { type: 'checkbox', checked: !!c.bill });
    form(c.id ? c.name : 'New category', [!c.id && field('Name', name), field('Budget for a month', budget), field('Always put these here', words), h('label', { class: 'tick' }, bill, 'A bill that comes once a month'), c.id && field('Name', name)],
      () => ({ fn: 'saveCategory', args: [{ id: c.id || '', name: name.value, budget: budget.value, words: words.value, bill: bill.checked }] }),
      go => c.id && c.id !== 'others' && h('div', { class: 'fieldset' }, sure('btn quiet bad', 'Remove category', 'Tap again to remove', b => go({ fn: 'removeCategory', args: [c.id] }, b))));
  }
  // The links of people are secret, so they are asked for each time and never kept on the phone.
  function people() {
    const box = h('div', {}, h('div', { class: 'wait' }), h('div', { class: 'wait' }));
    const draw = set => box.replaceChildren(...set.people.map(p => h('button', { type: 'button', class: 'row', onclick: () => personForm(p) }, h('span', { class: 'tile' }, icon('user')), h('span', { class: 't' }, h('b', {}, p.name + (p.me ? ' (you)' : '')), h('span', { class: 'sub' }, 'Name and private link')), icon('right', true))));
    if (links) draw(links);
    else ask('openSettings', []).then(r => { if (r.settings) draw(r.settings); else box.replaceChildren(empty('offline', 'Not available now', r.error, button('btn quiet', 'Try again', () => render()))); });
    const add = () => { const name = h('input', { class: 'in', maxLength: 20, placeholder: 'First name' }); form('Add someone', [field('Name', name), h('p', { class: 'sub fieldset' }, 'They will see and can change everything here. After saving, open their name to send them their own link.')], () => ({ fn: 'savePerson', args: [{ name: name.value }] })); };
    return screen('People and links', box, h('div', { class: 'two' }, button('btn', 'Add someone', add)));
  }
  function personForm(p) {
    const name = h('input', { class: 'in', value: p.name, maxLength: 20 });
    const copy = button('btn quiet', 'Copy link', async () => { try { await navigator.clipboard.writeText(p.link); toast('Copied. Send it only to ' + (p.me ? 'yourself' : p.name) + '.'); } catch (e) { toast('Could not copy. Try the WhatsApp button.'); } });
    form(p.name, [field('Name', name), h('div', { class: 'fieldset' }, h('span', { class: 'l' }, 'Private link'), h('p', { class: 'sub' }, 'Anyone who has it can see and change your expenses.'),
      h('div', { class: 'two' }, copy, h('a', { class: 'btn quiet', href: p.wa, target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp')))], () => ({ fn: 'savePerson', args: [{ id: p.id, name: name.value }] }),
    go => h('div', { class: 'fieldset' }, sure('btn quiet', 'Make a new link', 'The old one stops. Sure?', b => go({ fn: 'newLink', args: [p.id] }, b)), !p.first && !p.me && h('div', { class: 'two' }, sure('btn quiet bad', 'Remove ' + p.name, 'Tap again to remove', b => go({ fn: 'removePerson', args: [p.id] }, b)))));
  }

  // ---------- Moving around ----------
  function open(tab, sub) {
    const same = ui.tab === tab && ui.sub === (sub || '');
    Object.assign(ui, { tab, sub: sub || '', q: '', cat: '', who: '', check: false });
    // Back always leads to Home first, and out of the app from there.
    const was = history.state || {}, st = { tab, sub: ui.sub, d: was.tab && !sub ? was.d : (was.d || 0) + 1 };
    if (!same) { if (tab === 'home') { if (was.d) { history.go(-was.d); return; } } else if (was.tab && !sub) history.replaceState(st, ''); else history.pushState(st, ''); }
    render(true);
  }
  window.addEventListener('popstate', () => {
    const st = history.state || {};
    Object.assign(ui, { tab: st.tab || 'home', sub: st.sub || '', q: '', cat: '', who: '', check: false });
    if (base) render(true);
  });
  let shown = false;
  function render(toTop) {
    if (!base || !shown) return;
    const y = window.scrollY, find = document.activeElement && document.activeElement.type === 'search';
    const main = h('main', {}, { home, list, insights, more }[ui.tab]());
    const tab = (id, name, words) => h('button', { type: 'button', class: 'tab', 'aria-current': ui.tab === id ? 'page' : undefined, onclick: () => open(id) }, h('span', {}, icon(name)), words);
    root.replaceChildren(main, h('nav', { 'aria-label': 'Main' }, h('div', {}, tab('home', 'home', 'Home'), tab('list', 'list', 'Expenses'), h('button', { type: 'button', class: 'add', 'aria-label': 'Add expense', onclick: () => editor() }, icon('plus')), tab('insights', 'chart', 'Insights'), tab('more', 'more', 'More'))));
    window.scrollTo(0, toTop === true ? 0 : y);
    if (find) { const i = root.querySelector('input[type=search]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }

  // ---------- The first time ----------
  function setup(problem) {
    shown = false;
    const input = h('input', { class: 'in', placeholder: 'https://script.google.com/...', autocomplete: 'off', inputMode: 'url' }), err = h('p', { class: 'err', role: 'alert' }, problem), go = h('button', { class: 'btn' }, 'Open my expenses');
    const n = ops.length;
    const f = h('form', { onsubmit: async ev => {
      ev.preventDefault();
      const found = input.value.match(LINK), key = found && new URL(found[0]).searchParams.get('k');
      if (!key) { err.textContent = 'That is not your private link. It starts with https://script.google.com and has ?k= in it.'; return; }
      if (!online()) { err.textContent = 'Connect to the internet for this step.'; return; }
      const to = { url: found[0].split('?')[0], key };
      go.disabled = true;
      go.textContent = 'Opening...';
      err.textContent = '';
      try {
        const r = await post('openPage', [], to);
        if (r.error || !r.data) { err.textContent = r.error || 'The script in your sheet is older than this app.'; return; }
        write('link', to);
        links = null;
        dead = '';
        base = null;
        take(r);
        moveOld();
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
        begin();
      } catch (e) { err.textContent = 'Could not reach your sheet. Check your internet and the link, then try again.'; } finally { go.disabled = false; go.textContent = 'Open my expenses'; }
    } }, field('Your private link', input), err, h('div', { class: 'two' }, go));
    root.replaceChildren(h('div', { class: 'setup' }, h('div', { class: 'field' }, h('h1', {}, 'Home expenses'), h('p', {}, 'Paste your private link once. After that, the app opens by itself, with or without internet.')), f,
      h('p', { class: 'sub fieldset' }, 'To find it, open your sheet on a computer, then the menu "Home expenses", then "Get my link".'), n > 0 && h('p', { class: 'sub fieldset' }, many(n, 'change') + ' on this phone will be sent to the home of the link you paste.'),
      base && button('btn quiet', 'Go back', begin)));
  }

  function begin() {
    shown = true;
    ui.month = ui.month || thisMonth();
    render();
    flush();
  }
  // Back in the app, or back on the internet.
  function wake() {
    if (document.hidden || !shown || !read('link', null)) return;
    if (ui.month < thisMonth() && ui.at !== thisMonth()) { ui.at = ui.month = thisMonth(); render(); }
    if (online() && (Date.now() - lastTry > FRESH || !reached)) refresh(); else { status(); flush(); }
  }
  window.addEventListener('online', () => { lastTry = 0; wake(); });
  window.addEventListener('offline', () => { if (shown) render(); });
  document.addEventListener('visibilitychange', wake);
  setInterval(() => { if (ops.length || !reached) wake(); }, 30000);
  window.addEventListener('pointerdown', () => { touched = true; }, { once: true });
  // Another window of this app changed something.
  window.addEventListener('storage', ev => { if (ev.key === 'hx-ops' || ev.key === 'hx-data') { ops = read('ops', []); const d = read('data', null); if (d) useBase(d); render(); } });

  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had) return;
      if (!touched && !document.querySelector('dialog[open]')) location.reload();
      else toast('A new version of the app is ready.', 'Show it', () => location.reload());
    });
  }

  history.replaceState(null, '');
  ui.at = thisMonth();
  const kept = read('data', null) || oldBase();
  if (!read('link', null)) setup('');
  else if (kept) { useBase(kept); begin(); refresh(); }
  else {
    root.replaceChildren(h('main', {}, h('section', {}, h('p', { class: 'sub' }, 'Getting your expenses...'), [1, 2, 3, 4].map(() => h('div', { class: 'wait' })))));
    refresh().then(() => { if (base) begin(); else setup(dead || 'Could not reach your sheet. Check your internet, then paste your link again.'); });
  }
})();
