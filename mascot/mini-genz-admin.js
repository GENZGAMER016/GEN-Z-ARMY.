/* =============================================================================
   MINI GEN-Z · admin management card
   Mounted inside the existing Website settings page. It writes the public
   `mascot` row in site_settings, which the mascot reads on every page load.
   Nothing here touches the rest of the dashboard.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var KEY = 'mascot';
  var SB = {
    url: 'https://mmczrnpughjddmcrigoe.supabase.co',
    key: 'sb_publishable_U4U23tTYqZgEz_seOHbP2g_Dc0mwEQF',
    fn: 'mini-genz-chat'
  };
  var DEFAULT_CFG = {
    enabled: true,
    size: 1,
    defaultMood: 'idle',
    jokes: true,
    jokeEvery: 95,
    voice: true,
    hover: true,
    bubble: '',
    aiPrompt: '',
    kb: { jokes: [], greetings: [], idleLines: [], suggested: [], hover: {}, entries: [] }
  };

  var state = { cfg: null, stats: null, loading: false, mounting: false };

  function G() { return w.GZ; }

  function ready() {
    var g = G();
    return !!(g && g.q && g.sb && g.saveSetting && g.el);
  }

  function esc(s) {
    var g = G();
    if (g && g.esc) return g.esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(msg, kind) {
    var g = G();
    if (g && g.toast) g.toast(msg, kind || 'ok');
  }

  function errText(e) {
    var g = G();
    return (g && g.errText) ? g.errText(e) : String(e && e.message ? e.message : e);
  }

  function lines(list) {
    return (list || []).join('\n');
  }

  function parseLines(text) {
    return String(text || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 120);
  }

  function parseHover(text) {
    var out = {};
    parseLines(text).forEach(function (line) {
      var i = line.indexOf('|');
      if (i < 1) return;
      var key = line.slice(0, i).trim().toLowerCase();
      var value = line.slice(i + 1).trim();
      if (!key || !value) return;
      out[key] = (out[key] || []).concat(value);
    });
    return out;
  }

  function hoverLines(map) {
    var rows = [];
    Object.keys(map || {}).forEach(function (key) {
      (map[key] || []).forEach(function (line) { rows.push(key + ' | ' + line); });
    });
    return rows.join('\n');
  }

  /* -------------------------------------------------------------------- brain */
  function paintBrain(text, ok) {
    var node = d.getElementById('mgzAdmBrain');
    if (!node) return;
    node.textContent = 'Brain: ' + text;
    node.style.color = ok === true ? '#7bd8a0' : ok === false ? '#e5b45c' : '#b9b3aa';
  }

  function callBrain(body) {
    return fetch(SB.url + '/functions/v1/' + SB.fn, {
      method: 'POST',
      headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (res.status === 404 || res.status === 501) throw new Error('function not deployed');
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    });
  }

  function checkBrain() {
    if (!d.getElementById('mgzAdmBrain')) return;
    paintBrain('checking…', null);
    callBrain({ status: true }).then(function (data) {
      if (data && data.configured) paintBrain('AI online · ' + (data.provider || 'server model'), true);
      else paintBrain('deployed, no AI key yet · local knowledge base', false);
    }).catch(function () {
      paintBrain('not reachable · local knowledge base', false);
    });
  }

  function testBrain() {
    var q = String(val('mgzAdmBrainQ') || '').trim() || 'Who is GEN-Z GAMER?';
    var out = d.getElementById('mgzAdmBrainOut');
    var btn = d.getElementById('mgzAdmBrainTest');
    if (out) { out.style.display = 'block'; out.textContent = 'Thinking…'; }
    if (btn) btn.disabled = true;

    callBrain({ message: q, history: [], test: true }).then(function (data) {
      if (data && data.configured === false) {
        if (out) out.textContent = 'The function is deployed but no AI key is set, so visitors get the local knowledge base. Add GROQ_API_KEY in Supabase secrets, then reload this page.';
        return;
      }
      var lines = [];
      if (data && data.reply) lines.push(data.reply);
      if (data && Array.isArray(data.suggest) && data.suggest.length) lines.push('Suggested next: ' + data.suggest.slice(0, 3).join(' · '));
      if (!lines.length) lines.push('The brain did not answer' + (data && data.error ? ': ' + data.error : '. Check the function logs for the provider error.'));
      if (out) out.textContent = lines.join(' — ');
    }).catch(function (e) {
      if (out) out.textContent = 'No answer from the server brain: ' + errText(e) + '. Visitors still get the local knowledge base.';
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  }

  /* --------------------------------------------------------------------- load */
  function load() {
    if (!ready()) return Promise.resolve();
    state.loading = true;
    var g = G();
    return g.q(g.sb().from('site_settings').select('*').eq('key', KEY)).then(function (rows) {
      var value = rows && rows[0] ? rows[0].value : null;
      if (typeof value === 'string') {
        try { value = JSON.parse(value); } catch (e) { value = null; }
      }
      state.cfg = merge(DEFAULT_CFG, value || {});
      state.loading = false;
      paint();
      loadStats();
    }).catch(function (e) {
      state.loading = false;
      state.cfg = merge(DEFAULT_CFG, {});
      paint();
      var hint = d.getElementById('mgzAdmStatus');
      if (hint) hint.textContent = 'Could not read settings: ' + errText(e);
    });
  }

  function merge(base, patch) {
    var out = {};
    Object.keys(base).forEach(function (k) {
      out[k] = base[k];
      if (patch && patch[k] !== undefined && patch[k] !== null) out[k] = patch[k];
    });
    if (patch && patch.kb && typeof patch.kb === 'object') {
      out.kb = {
        jokes: patch.kb.jokes || [],
        greetings: patch.kb.greetings || [],
        idleLines: patch.kb.idleLines || patch.kb.idle || [],
        suggested: patch.kb.suggested || [],
        hover: patch.kb.hover || {},
        entries: patch.kb.entries || []
      };
    }
    return out;
  }

  /* -------------------------------------------------------------------- stats */
  function loadStats() {
    if (!ready()) return;
    var g = G();
    g.q(g.sb().from('mini_genz_stats').select('*').order('created_at', { ascending: false }).limit(60))
      .then(function (rows) {
        var list = rows || [];
        var chats = list.filter(function (r) { return r.kind === 'chat'; });
        var answered = chats.filter(function (r) { return r.answered; });
        state.stats = {
          total: list.length,
          chats: chats.length,
          answered: answered.length,
          recent: chats.slice(0, 6),
          unanswered: chats.filter(function (r) { return !r.answered; }).slice(0, 4)
        };
        paintStats();
      })
      .catch(function () {
        state.stats = null;
        paintStats();
      });
  }

  function paintStats() {
    var box = d.getElementById('mgzAdmStats');
    if (!box) return;
    if (!state.stats) {
      box.innerHTML = '<p class="mgzadm-note">Usage stats appear here after the <code>mini_genz_stats</code> table exists (run the migration once). Chat still works without it.</p>';
      return;
    }
    var s = state.stats;
    var rate = s.chats ? Math.round((s.answered / s.chats) * 100) : 0;
    box.innerHTML =
      '<div class="mgzadm-grid" style="margin-bottom:10px">' +
        '<div class="mgzadm-stat"><b>' + s.chats + '</b><span>AI chats</span></div>' +
        '<div class="mgzadm-stat"><b>' + rate + '%</b><span>Answered by AI</span></div>' +
        '<div class="mgzadm-stat"><b>' + s.unanswered.length + '</b><span>Fell back to knowledge base</span></div>' +
      '</div>' +
      (s.recent.length ? '<p class="mgzadm-note" style="margin:0 0 4px">Latest questions</p>' +
        s.recent.map(function (r) {
          return '<div class="mgzadm-note" style="display:flex;gap:8px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05)">' +
            '<span style="color:' + (r.answered ? '#7bd8a0' : '#e5b45c') + '">●</span>' +
            '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.question) + '</span></div>';
        }).join('')
        : '<p class="mgzadm-note" style="margin:0">No visitor questions yet.</p>');
  }

  /* -------------------------------------------------------------------- paint */
  function card() { return d.getElementById('mgzAdmCard'); }

  function paint() {
    var host = card();
    if (!host || !state.cfg) return;
    var c = state.cfg;
    var kb = c.kb || {};

    set('mgzAdmEnabled', c.enabled, 'checked');
    set('mgzAdmVoice', c.voice, 'checked');
    set('mgzAdmJokes', c.jokes, 'checked');
    set('mgzAdmHover', c.hover, 'checked');
    set('mgzAdmSize', c.size, 'value');
    set('mgzAdmEvery', c.jokeEvery, 'value');
    set('mgzAdmBubble', c.bubble || '', 'value');
    set('mgzAdmPrompt', c.aiPrompt || '', 'value');
    set('mgzAdmJokesList', lines(kb.jokes), 'value');
    set('mgzAdmGreetList', lines(kb.greetings), 'value');
    set('mgzAdmIdleList', lines(kb.idleLines), 'value');
    set('mgzAdmHoverList', hoverLines(kb.hover), 'value');
    set('mgzAdmSuggestList', lines(kb.suggested), 'value');
    set('mgzAdmEntries', JSON.stringify(kb.entries || [], null, 2), 'value');

    var mood = d.getElementById('mgzAdmMood');
    if (mood) mood.value = c.defaultMood || 'idle';

    var status = d.getElementById('mgzAdmStatus');
    if (status) status.textContent = 'Loaded from site_settings · key "' + KEY + '"';

    var prev = d.getElementById('mgzAdmPreview');
    if (prev) prev.style.width = Math.round(86 * (c.size || 1)) + 'px';
  }

  function set(id, value, kind) {
    var node = d.getElementById(id);
    if (!node) return;
    if (kind === 'checked') node.checked = !!value;
    else node.value = value;
  }

  function val(id) {
    var node = d.getElementById(id);
    return node ? node.value : '';
  }

  function checked(id) {
    var node = d.getElementById(id);
    return !!(node && node.checked);
  }

  /* --------------------------------------------------------------------- save */
  function collect() {
    var c = state.cfg || merge(DEFAULT_CFG, {});
    var next = {
      enabled: checked('mgzAdmEnabled'),
      voice: checked('mgzAdmVoice'),
      jokes: checked('mgzAdmJokes'),
      hover: checked('mgzAdmHover'),
      size: Math.max(0.7, Math.min(1.5, Number(val('mgzAdmSize')) || 1)),
      jokeEvery: Math.max(35, Math.min(240, Number(val('mgzAdmEvery')) || 95)),
      defaultMood: val('mgzAdmMood') || 'idle',
      bubble: String(val('mgzAdmBubble') || '').slice(0, 160),
      aiPrompt: String(val('mgzAdmPrompt') || '').slice(0, 2000),
      kb: {
        jokes: parseLines(val('mgzAdmJokesList')),
        greetings: parseLines(val('mgzAdmGreetList')),
        idleLines: parseLines(val('mgzAdmIdleList')),
        hover: parseHover(val('mgzAdmHoverList')),
        suggested: parseLines(val('mgzAdmSuggestList')),
        entries: []
      }
    };

    var raw = String(val('mgzAdmEntries') || '').trim();
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          next.kb.entries = parsed.filter(function (e) {
            return e && e.answer && Array.isArray(e.keywords);
          }).slice(0, 80).map(function (e) {
            return {
              id: String(e.id || 'custom').slice(0, 40),
              keywords: e.keywords.map(function (k) { return String(k).slice(0, 40); }).slice(0, 20),
              answer: String(e.answer).slice(0, 1500),
              links: Array.isArray(e.links) ? e.links.slice(0, 4) : [],
              mood: /^[a-z]+$/.test(e.mood || '') ? e.mood : 'happy'
            };
          });
        }
      } catch (e) {
        throw new Error('Knowledge-base entries must be valid JSON.');
      }
    }
    return next;
  }

  function save() {
    if (!ready()) return;
    var g = G();
    var next;
    try { next = collect(); } catch (e) { return toast(e.message, 'err'); }
    if (Array.isArray(next.kb.entries) && next.kb.entries.length > 80) next.kb.entries = next.kb.entries.slice(0, 80);

    var btn = d.getElementById('mgzAdmSave');
    if (btn) btn.disabled = true;

    g.saveSetting(KEY, next).then(function () {
      state.cfg = next;
      paint();
      if (g.logActivity) g.logActivity('mascot.settings', 'site_settings', KEY);
      toast('MINI GEN-Z settings saved', 'ok');
      if (btn) btn.disabled = false;
    }).catch(function (e) {
      if (btn) btn.disabled = false;
      toast('Could not save: ' + errText(e), 'err');
    });
  }

  function askConfirm() {
    var g = G();
    var next = { enabled: checked('mgzAdmEnabled') };
    if (!g.confirmAction) return save();
    g.confirmAction({
      title: next.enabled ? 'Save mascot settings?' : 'Turn MINI GEN-Z off?',
      message: next.enabled ? 'The mascot reads these settings on its next page load for every visitor.' :
        'The mascot will disappear for every visitor until you turn it back on.',
      confirmLabel: 'Save'
    }).then(function (ok) { if (ok) save(); });
  }

  /* --------------------------------------------------------------------- card */
  function mount() {
    if (state.mounting) return;
    if (!ready()) return;
    var view = d.getElementById('view');
    if (!view) return;
    var heading = view.querySelector('.page-head h2');
    if (!heading || !/website settings/i.test(heading.textContent)) return;
    if (card()) return;
    var grid = view.querySelector('.grid.grid--2') || view.querySelector('.grid');
    if (!grid) return;

    state.mounting = true;

    var section = d.createElement('section');
    section.className = 'card mgzadm';
    section.id = 'mgzAdmCard';
    section.innerHTML =
      '<div class="section-title" style="margin-top:0"><h3>MINI GEN-Z · mascot</h3>' +
        '<span id="mgzAdmStatus" style="font-size:10px;color:var(--muted-2)">Loading…</span></div>' +
      '<p class="hint" style="margin-bottom:12px">The floating AI mascot on the public site. These settings are global: every visitor reads them on their next page load. Visitor voice, size and mute choices stay on their own device.</p>' +

      '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">' +
        '<img id="mgzAdmPreview" class="mgzadm-prev" src="mascot/frame-idle.webp" alt="MINI GEN-Z preview">' +
        '<div style="flex:1;min-width:200px">' +
          '<label class="mgzadm-note" style="display:flex;gap:9px;align-items:center;font-size:12px;color:#d6d1c8;margin-bottom:9px">' +
            '<input type="checkbox" id="mgzAdmEnabled" style="accent-color:#e5b45c"> Mascot enabled for visitors</label>' +
          '<div class="mgzadm-grid">' +
            '<label class="field"><span>Default expression</span><select id="mgzAdmMood">' +
              ['idle', 'happy', 'thinking', 'laughing', 'surprised', 'excited', 'angry', 'shocked'].map(function (m) {
                return '<option value="' + m + '">' + m.charAt(0).toUpperCase() + m.slice(1) + '</option>';
              }).join('') +
            '</select></label>' +
            '<label class="field"><span>Mascot size (0.7 – 1.5)</span><input type="number" id="mgzAdmSize" min="0.7" max="1.5" step="0.05"></label>' +
            '<label class="field"><span>Random comments every (seconds)</span><input type="number" id="mgzAdmEvery" min="35" max="240" step="5"></label>' +
          '</div>' +
          '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#d6d1c8;margin:4px 0 0">' +
            '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mgzAdmVoice" style="accent-color:#e5b45c"> Voice on by default</label>' +
            '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mgzAdmJokes" style="accent-color:#e5b45c"> Random jokes</label>' +
            '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mgzAdmHover" style="accent-color:#e5b45c"> Section hover reactions</label>' +
          '</div>' +
          '<label class="field" style="margin-top:10px"><span>One-time welcome message (blank = default greeting)</span>' +
            '<input type="text" id="mgzAdmBubble" maxlength="160" placeholder="Yo. Welcome to the universe."></label>' +
        '</div>' +
      '</div>' +

      '<details style="margin-top:14px"><summary style="cursor:pointer;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#cfc9c0">Content · jokes, greetings, hover replies</summary>' +
        '<div class="mgzadm-grid" style="margin-top:10px">' +
          '<label class="field"><span>Jokes (one per line)</span><textarea id="mgzAdmJokesList" rows="5" placeholder="Why did the gamer bring a ladder? Because he wanted to reach new levels!"></textarea></label>' +
          '<label class="field"><span>Greetings (one per line)</span><textarea id="mgzAdmGreetList" rows="5"></textarea></label>' +
        '</div>' +
        '<div class="mgzadm-grid" style="margin-top:10px">' +
          '<label class="field"><span>Idle observations (one per line)</span><textarea id="mgzAdmIdleList" rows="5"></textarea></label>' +
          '<label class="field"><span>Hover replies (one per line: section | reply)</span><textarea id="mgzAdmHoverList" rows="5" placeholder="live | Checking if the boss is live? 👀"></textarea></label>' +
        '</div>' +
        '<label class="field" style="margin-top:10px"><span>Suggested questions in chat (one per line)</span><textarea id="mgzAdmSuggestList" rows="4"></textarea></label>' +
      '</details>' +

      '<details style="margin-top:10px"><summary style="cursor:pointer;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#cfc9c0">AI · instructions and knowledge base</summary>' +
        '<p class="hint">The AI runs in the <code>mini-genz-chat</code> Supabase function. Its key never touches the browser. Without a key the mascot answers from this knowledge base instead.</p>' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 10px">' +
          '<span id="mgzAdmBrain" style="font-size:11px;color:#b9b3aa">Brain: checking…</span>' +
          '<button class="btn btn--sm btn--gold" type="button" id="mgzAdmBrainTest">Test brain</button>' +
        '</div>' +
        '<label class="field"><span>Ask the brain a test question (admin only, not counted as a visitor chat)</span><input type="text" id="mgzAdmBrainQ" maxlength="200" placeholder="Who is GEN-Z GAMER?"></label>' +
        '<p class="mgzadm-note" id="mgzAdmBrainOut" style="display:none"></p>' +
        '<label class="field"><span>Extra AI instructions (server side, optional)</span><textarea id="mgzAdmPrompt" rows="3" placeholder="Keep replies short, playful and in GEN-Z tone."></textarea></label>' +
        '<label class="field" style="margin-top:10px"><span>Knowledge base entries (JSON array)</span><textarea id="mgzAdmEntries" rows="8" placeholder=\'[{"keywords":["army"],"answer":"The Gen Z Army is the community.","links":[["Discord","https://discord.gg/AubDqfRmvq"]],"mood":"happy"}]\'></textarea></label>' +
        '<p class="mgzadm-note">Each entry needs <code>keywords</code> and <code>answer</code>. Links are <code>[label, url]</code> pairs and can point at a site section (<code>#about</code>) or the live popup (<code>[data-live-open]</code>).</p>' +
      '</details>' +

      '<div class="section-title" style="margin-top:16px"><h3 style="font-size:12px">Visitor activity</h3></div>' +
      '<div id="mgzAdmStats"></div>' +

      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
        '<button class="btn btn--gold" type="button" id="mgzAdmSave">Save mascot settings</button>' +
        '<button class="btn btn--sm btn--ghost" type="button" id="mgzAdmReload">Reload</button>' +
        '<button class="btn btn--sm btn--ghost" type="button" id="mgzAdmPreviewBtn">Preview on site</button>' +
      '</div>';

    grid.appendChild(section);
    state.mounting = false;

    var g = G();
    d.getElementById('mgzAdmSave').addEventListener('click', askConfirm);
    d.getElementById('mgzAdmReload').addEventListener('click', function () { load(); });
    d.getElementById('mgzAdmPreviewBtn').addEventListener('click', function () {
      w.open('/#hero', '_blank', 'noopener');
    });
    var brainBtn = d.getElementById('mgzAdmBrainTest');
    if (brainBtn) brainBtn.addEventListener('click', testBrain);
    var brainQ = d.getElementById('mgzAdmBrainQ');
    if (brainQ) {
      brainQ.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); testBrain(); }
      });
    }
    checkBrain();
    var size = d.getElementById('mgzAdmSize');
    if (size) {
      size.addEventListener('input', function () {
        var prev = d.getElementById('mgzAdmPreview');
        if (prev) prev.style.width = Math.max(60, Math.round(86 * (Number(size.value) || 1))) + 'px';
      });
    }
    if (g && g.logActivity) { /* read only on mount */ }

    load();
  }

  /* --------------------------------------------------------------- observe view */
  function boot() {
    if (!ready()) {
      setTimeout(boot, 400);
      return;
    }
    load();
    /* the dashboard re-renders constantly: only look again after it settles */
    var pending = 0;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = 0; mount(); }, 260);
    });
    obs.observe(d.body, { childList: true, subtree: true });
    d.addEventListener('gzg:navigate', function () { setTimeout(mount, 120); load(); });

    /* first mount for a reload that lands straight on settings */
    mount();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 80);
})(window, document);
