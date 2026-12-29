// The phone version of the home expenses page. It shows the same page as the web app, from a copy kept on the phone,
// and stands in for "google.script.run", which the page uses to talk to the sheet.
// Without internet: new expenses wait here, and the last month that was loaded is shown.
(function () {
  'use strict';
  var LINK = /https:\/\/script\.google\.com\/[\w.\/-]+\/exec\?[^\s"'<>]+/;
  var WAIT = 25000; // the page itself gives up after 45 seconds
  var root = document.getElementById('root'), sending = false, reached = true, booted = false;

  // ---------- What is kept on the phone ----------
  function read(name, other) { try { return JSON.parse(localStorage.getItem('hx-' + name)) || other; } catch (e) { return other; } }
  function write(name, value) { localStorage.setItem('hx-' + name, JSON.stringify(value)); }
  function queue() { return read('queue', []); }
  function drop(batch) { write('queue', queue().filter(function (q) { return q.batch !== batch; })); }
  function keepMonth(r) {
    var all = read('months', {});
    all[r.month] = { html: r.html, month: r.month, at: r.at };
    // The six newest months are plenty, and keep the phone's storage small.
    Object.keys(all).sort(function (a, b) { return all[b].at - all[a].at; }).slice(6).forEach(function (m) { delete all[m]; });
    try { write('months', all); } catch (e) { try { localStorage.removeItem('hx-months'); } catch (e2) {} }
  }

  function make(tag, cls, words) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (words !== undefined) e.textContent = words;
    return e;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  // ---------- Talking to the sheet ----------
  // Fails only if there was no proper answer. An answer with { error } is still an answer.
  function post(fn, args) {
    var link = read('link', null), stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, WAIT);
    return fetch(link.url, { method: 'POST', body: JSON.stringify({ fn: fn, args: [link.key].concat(args) }), credentials: 'omit', signal: stop.signal })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var r = JSON.parse(t);
        reached = true;
        if (r.k && r.k !== link.key) write('link', { url: link.url, key: r.k });
        if (r.html && r.at) keepMonth(r);
        return r;
      })
      .catch(function (e) { reached = false; throw e; })
      .finally(function () { clearTimeout(timer); bar(); });
  }

  function run(fn, args, ok, bad) {
    args = args.slice(1); // the page puts the key first; ours comes from the link that is kept here
    if (fn === 'saveDraft') { if (navigator.onLine) post(fn, args).catch(function () {}); return; }
    if (fn === 'addExpenses') { add(args, ok); return; }
    if (fn === 'openPage') {
      var old = read('months', {})[args[0]];
      if (old) window.showMonth({ html: old.html, month: old.month, at: Math.max(old.at, window.shownAt + 1) });
    }
    if (!navigator.onLine) { reached = false; bar(); setTimeout(function () { bad(new Error('offline')); }, 0); return; }
    post(fn, args).then(ok, bad);
  }
  function runner(ok, bad) {
    return new Proxy({}, { get: function (t, name) {
      if (name === 'withSuccessHandler') return function (f) { return runner(f, bad); };
      if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () { run(name, [].slice.call(arguments), ok, bad); };
    } });
  }
  function nothing() {}
  window.google = { script: { run: runner(nothing, nothing) } };

  // ---------- Saving, with or without internet ----------
  function add(args, ok) {
    var batch = args[0], text = args[1], day = today();
    var hold = function () {
      var list = queue();
      if (!list.some(function (q) { return q.batch === batch; })) list.push({ batch: batch, text: text, day: day });
      try { write('queue', list); } catch (e) {
        ok({ error: 'This phone has no room left to keep it. Free up some space, then tap Save again.' });
        return;
      }
      ok({ saved: [] });
      window.say('ok', '📥 Kept on this phone. It goes to your sheet when there is internet.');
      waiting();
      bar();
    };
    if (!navigator.onLine) { reached = false; hold(); return; }
    // If the answer gets lost, the expense may be in the sheet already. Sending it again is safe: the sheet knows the batch.
    post('addExpenses', [batch, text, args[2], day]).then(ok, hold);
  }

  function flush() {
    if (sending || !booted || !navigator.onLine || !queue().length) return;
    sending = true;
    waiting();
    var saved = [], last = null;
    var next = function (list) {
      if (!list.length) return Promise.resolve();
      var q = list[0];
      return post('addExpenses', [q.batch, q.text, window.APP.m, q.day]).then(function (r) {
        if (r.error || !r.saved) {
          write('queue', queue().map(function (x) { return x.batch === q.batch ? Object.assign(x, { err: r.error || 'Something went wrong.' }) : x; }));
        } else {
          drop(q.batch);
          saved = saved.concat(r.saved);
          last = r;
        }
        return next(list.slice(1));
      });
    };
    next(queue()).catch(nothing).then(function () {
      sending = false;
      waiting();
      bar();
      if (!saved.length) return;
      if (last && last.html) window.showMonth(last);
      var look = saved.filter(function (x) { return !x.sure; }).map(function (x) { return x.item; });
      var twins = saved.filter(function (x) { return x.twin; }).map(function (x) { return x.item + ' (' + x.twin + ')'; });
      window.say('ok', '✅ Sent ' + saved.length + (saved.length === 1 ? ' expense' : ' expenses') + ' that waited on this phone.' +
        (look.length ? ' I am not sure of the category for: ' + look.join(', ') + '. Tap it in the list below to check.' : '') +
        (twins.length ? ' Is this a repeat? ' + twins.join('; ') + '. If so, tap it in the list below to delete it.' : ''));
    });
  }

  // ---------- The bar at the top, and the list of what is waiting ----------
  function bar() {
    var b = document.getElementById('hx-bar');
    if (!b) return;
    var off = !navigator.onLine || !reached;
    b.hidden = !off;
    if (!off) return;
    var old = window.APP && read('months', {})[window.APP.m];
    b.textContent = (navigator.onLine ? 'Could not reach your sheet.' : 'No internet.') + ' You can still add expenses.' +
      (old ? ' The month below is from ' + new Date(old.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '.' : '');
  }
  function waiting() {
    var box = document.getElementById('hx-wait'), list = queue();
    if (!box) return;
    box.hidden = !list.length;
    box.textContent = '';
    if (!list.length) return;
    box.append(make('h2', '', sending ? 'Sending...' : 'Waiting to be sent'));
    list.forEach(function (q) {
      var got = window.parseText_(q.text, q.day, window.APP.opts.people), row = make('div', 'hx-item');
      row.append(make('div', '', got.entries.map(function (x) { return x.item + ' ₹' + window.inr_(x.amount) + ' · ' + window.dayLabel_(x.date); }).join('\n') || q.text));
      if (q.err) row.append(make('div', 'err', 'Not sent yet: ' + q.err));
      var b = make('button', 'btn plain', 'Remove');
      b.disabled = sending;
      b.onclick = function () {
        if (b.textContent === 'Remove') { b.textContent = 'Tap again to remove'; return; }
        drop(q.batch);
        waiting();
      };
      row.append(b);
      box.append(row);
    });
  }

  // ---------- Showing the page ----------
  function show(page, app) {
    root.textContent = '';
    var css = make('style', '', page.css), wrap = make('div', 'wrap'), code = make('script');
    document.head.append(css);
    wrap.innerHTML = page.html;
    var top = make('div'), wait = make('div', 'card'), foot = make('p', 'foot'), other = make('button', 'lk', 'Use another link');
    top.id = 'hx-bar';
    top.hidden = true;
    top.setAttribute('role', 'status');
    wait.id = 'hx-wait';
    wait.hidden = true;
    other.onclick = function () { setup(''); };
    foot.append('Phone version. ', other);
    wrap.prepend(top);
    wrap.querySelector('#note').before(wait);
    wrap.append(foot);
    root.append(wrap);
    document.title = page.title;
    window.APP = app;
    code.textContent = page.js;
    document.body.append(code);
    booted = true;
    waiting();
    window.loadMonth();
    flush();
  }

  function start() {
    var page = read('page', null);
    if (!read('link', null)) { setup(''); return; }
    // The kept draft is old by now. What was typed on this phone is kept by the page itself.
    if (page) show(page, Object.assign({}, page.app, { draft: null }));
    else root.replaceChildren(make('div', 'hx-setup', 'Getting your page...'));
    if (!navigator.onLine) { if (!page) setup('Connect to the internet once, so the page can be kept on this phone.'); return; }
    post('phonePage_', []).then(function (r) {
      if (r.error || !r.js) {
        if (!page) setup(r.error || 'That link did not give a page. Check it and try again.');
        else if (r.badLink) window.say('err', r.error + ' Then tap "Use another link" at the bottom of this page.');
        return;
      }
      write('page', r); // a newer version of the page is used the next time it opens
      if (page) window.showMonth({ me: r.app.me, opts: r.app.opts });
      else show(r, r.app);
    }, function () { if (!page) setup('Could not reach your sheet. Check your internet and the link, then try again.'); });
  }

  // ---------- The first time ----------
  function setup(problem) {
    var box = make('div', 'hx-setup'), form = make('form'), label = make('label', '', 'Your private link'), input = make('input'), go = make('button', '', 'Open my expenses');
    var msg = make('div', 'msg', problem), n = queue().length;
    input.id = 'hx-link';
    input.placeholder = 'https://script.google.com/...';
    input.autocomplete = 'off';
    label.htmlFor = 'hx-link';
    msg.setAttribute('role', 'alert');
    form.append(label, input, go, msg);
    box.append(make('h1', '', 'Home expenses'), make('p', '', 'Paste your private link here once. In your sheet, open the menu "Home expenses" and pick "Get my link".'), form);
    if (n) box.append(make('p', '', (n === 1 ? '1 save is' : n + ' saves are') + ' still waiting on this phone. They will go to the home of the link you paste.'));
    if (read('link', null)) {
      var back = make('button', '', read('page', null) ? 'Go back' : 'Try again');
      back.type = 'button';
      back.onclick = function () { location.reload(); };
      box.append(back);
    }
    form.onsubmit = function (ev) {
      ev.preventDefault();
      var found = input.value.match(LINK), key = found && new URL(found[0]).searchParams.get('k');
      if (!key) { msg.textContent = 'That is not your private link. It starts with https://script.google.com and has ?k= in it.'; return; }
      write('link', { url: found[0].split('?')[0], key: key });
      localStorage.removeItem('hx-page');
      localStorage.removeItem('hx-months');
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(nothing);
      location.reload();
    };
    booted = false;
    root.replaceChildren(box);
  }

  // Back on the internet: send what waited, or at least get the month again.
  function catchUp() {
    if (!booted || !navigator.onLine) return;
    if (queue().length) flush();
    else if (!reached) window.loadMonth();
  }
  window.addEventListener('online', catchUp);
  window.addEventListener('offline', bar);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) catchUp(); });
  setInterval(function () { if (!document.hidden) catchUp(); }, 30000);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(nothing);
  start();
})();
