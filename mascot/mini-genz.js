/* =============================================================================
   MINI GEN-Z · interactive website mascot
   A small chibi anime companion for GEN-Z GAMER.

   What actually runs here:
   · a floating character, real artwork frames (idle / blink / talking / moods)
   · eyes blink with real drawn eyelid frames, mouth moves with real frames
     while he speaks, both driven by the browser speech engine
   · hover reactions for every website section, random jokes and observations
   · a real chat panel with a server-side AI brain (Supabase function) and a
     local knowledge-base brain when the server key is not configured
   · voice, mute, hide/show, drag, size, volume and speed, saved per visitor
   · optional global settings managed from the admin dashboard

   The mascot never blocks the site: it stays in the corner, pauses when the
   tab is hidden and respects prefers-reduced-motion.
   ========================================================================== */
(function (w, d) {
  'use strict';

  if (w.MINI_GENZ) return;

  var KB = w.MGZ_KB || { jokes: [], greetings: [], idleLines: [], hover: {}, suggested: [], fallback: [] };
  var LOCAL = w.MGZ_LOCAL;

  var SUPABASE = {
    url: 'https://mmczrnpughjddmcrigoe.supabase.co',
    key: 'sb_publishable_U4U23tTYqZgEz_seOHbP2g_Dc0mwEQF',
    chatFn: 'mini-genz-chat'
  };

  var ASSET = 'mascot/';
  var STORE = 'mgz.prefs.v1';
  var CHAT_STORE = 'mgz.chat.v1';

  var BODY_FRAMES = {
    idle: 'frame-idle.webp',
    blink: 'frame-blink.webp',
    talk: 'frame-talk.webp',
    laughing: 'frame-laughing.webp',
    surprised: 'frame-surprised.webp',
    angry: 'frame-angry.webp',
    excited: 'frame-excited.webp'
  };

  var PORTRAITS = {
    idle: 'expr-idle.webp',
    happy: 'expr-happy.webp',
    thinking: 'expr-thinking.webp',
    surprised: 'expr-surprised.webp',
    laughing: 'expr-laughing.webp',
    angry: 'expr-angry.webp',
    shocked: 'expr-shocked.webp',
    excited: 'expr-excited.webp'
  };

  /* which drawn body frame carries each mood (thinking/sleeping are poses on
     top of the closest frame, plus a small css tilt) */
  var MOOD_FRAME = {
    idle: 'idle',
    happy: 'idle',
    thinking: 'idle',
    sleeping: 'blink',
    laughing: 'laughing',
    excited: 'excited',
    surprised: 'surprised',
    shocked: 'surprised',
    angry: 'angry'
  };

  var PREF_DEFAULTS = {
    hidden: false,
    voice: true,
    jokes: true,
    freq: 95,
    size: 1,
    vol: 0.9,
    rate: 1,
    pitch: 0.72,
    x: null,
    y: null
  };

  var prefs = readJSON(STORE, {}) || {};
  Object.keys(PREF_DEFAULTS).forEach(function (k) {
    if (prefs[k] === undefined) prefs[k] = PREF_DEFAULTS[k];
  });

  var remote = { loaded: false, enabled: null, cfg: null };
  var el = {};
  var S = {
    ready: false,
    inDom: false,
    opened: false,
    sheet: false,
    hiddenByPref: false,
    talking: false,
    speaking: false,
    busy: false,
    mood: 'idle',
    moodUntil: 0,
    activeFrame: 'idle',
    blinkTimer: 0,
    mouthTimer: 0,
    idleTimer: 0,
    jokeTimer: 0,
    sleepTimer: 0,
    hoverTimer: 0,
    hoverKey: '',
    hoverAt: 0,
    lastHoverAt: 0,
    lastQuipAt: 0,
    lastInteraction: Date.now(),
    bubbleSource: '',
    speechSource: 'chat',
    hoverSeen: {},
    bubbleTimer: 0,
    history: [],
    lastSend: 0,
    sends: [],
    serverSuggest: null,
    remoteState: 'unknown',
    voices: [],
    voice: null,
    utterance: null,
    drag: null,
    dragMoved: false,
    interacted: false,
    speechToken: 0,
    speechGuard: 0,
    resting: false,
    sessionSeen: {}
  };

  /* --------------------------------------------------------------------- utils */
  function readJSON(key, fallback) {
    try {
      var raw = w.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try { w.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function rnd(min, max) { return min + Math.random() * (max - min); }

  function shuffleBag(list, key) {
    if (!list || !list.length) return null;
    var bag = S.sessionSeen[key];
    if (!bag || !bag.length) bag = S.sessionSeen[key] = list.slice();
    return bag.splice(Math.floor(Math.random() * bag.length), 1)[0];
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function reduced() {
    return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function savePrefs() { writeJSON(STORE, prefs); }

  /* ------------------------------------------------------------------ markup */
  function setStyleVar() {
    if (!el.root) return;
    var size = clamp(Number(prefs.size) || 1, 0.7, 1.5);
    el.root.style.setProperty('--mgz-h', Math.round(190 * size) + 'px');
  }

  function frameTag(name) {
    var file = BODY_FRAMES[name];
    return '<img class="mgz-frame' + (name === 'idle' ? ' is-on' : '') + '" data-frame="' + name + '"' +
      ' src="' + ASSET + file + '" alt="" draggable="false" decoding="async">';
  }

  function build() {
    if (el.root) return;

    var root = d.createElement('div');
    root.className = 'mgz';
    root.id = 'miniGenZ';
    root.setAttribute('data-mgz', '1');
    root.setAttribute('aria-label', 'MINI GEN-Z, the GEN-Z GAMER website mascot');

    root.innerHTML =
      '<div class="mgz-stage" id="mgzStage">' +
        '<span class="mgz-glow" aria-hidden="true"></span>' +
        '<button class="mgz-char" id="mgzChar" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="mgzPanel" aria-label="Talk to MINI GEN-Z">' +
          '<span class="mgz-frames" id="mgzFrames">' +
            Object.keys(BODY_FRAMES).map(frameTag).join('') +
          '</span>' +
        '</button>' +
        '<span class="mgz-tag">Mini GEN-Z</span>' +
        '<div class="mgz-tools" id="mgzTools">' +
          '<button class="mgz-btn" id="mgzMuteBtn" type="button" aria-label="Mute voice" title="Mute voice"></button>' +
          '<button class="mgz-btn" id="mgzGearBtn" type="button" aria-label="Mascot settings" title="Settings"></button>' +
          '<button class="mgz-btn" id="mgzHideBtn" type="button" aria-label="Hide mascot" title="Hide mascot"></button>' +
        '</div>' +
      '</div>' +
      '<div class="mgz-bubble" id="mgzBubble" role="status" aria-live="polite"></div>' +
      '<div class="mgz-panel" id="mgzPanel" role="dialog" aria-modal="false" aria-label="MINI GEN-Z AI chat">' +
        '<div class="mgz-panel__head">' +
          '<span class="mgz-avatar"><img id="mgzAvatar" src="' + ASSET + PORTRAITS.idle + '" alt="" decoding="async"></span>' +
          '<span class="mgz-panel__id"><b>MINI GEN-Z AI</b><span id="mgzStatus">website companion</span></span>' +
          '<span class="mgz-panel__tools">' +
            '<button class="mgz-btn" id="mgzPanelMiniBtn" type="button" aria-label="Minimise chat" title="Minimise"></button>' +
            '<button class="mgz-btn" id="mgzPanelClearBtn" type="button" aria-label="Clear conversation" title="Clear conversation"></button>' +
          '</span>' +
        '</div>' +
        '<div class="mgz-log" id="mgzLog"></div>' +
        '<div class="mgz-suggest" id="mgzSuggest"></div>' +
        '<form class="mgz-form" id="mgzForm" autocomplete="off">' +
          '<input class="mgz-input" id="mgzInput" type="text" maxlength="500" placeholder="Ask about GEN-Z GAMER…" aria-label="Message MINI GEN-Z">' +
          '<button class="mgz-send" id="mgzSend" type="submit" aria-label="Send message"></button>' +
        '</form>' +
      '</div>' +
      '<div class="mgz-sheet" id="mgzSheet" role="dialog" aria-label="Mascot settings">' +
        '<h4>Mini GEN-Z · controls</h4>' +
        '<div class="mgz-row"><span>Voice</span><input type="checkbox" id="mgzVoice" ' + (prefs.voice ? 'checked' : '') + '></div>' +
        '<div class="mgz-row"><span>Random jokes</span><input type="checkbox" id="mgzJokes" ' + (prefs.jokes ? 'checked' : '') + '></div>' +
        '<div class="mgz-row"><span>Size</span><input type="range" id="mgzSize" min="0.7" max="1.5" step="0.05" value="' + prefs.size + '"></div>' +
        '<div class="mgz-row"><span>Voice volume</span><input type="range" id="mgzVol" min="0" max="1" step="0.05" value="' + prefs.vol + '"></div>' +
        '<div class="mgz-row"><span>Voice speed</span><input type="range" id="mgzRate" min="0.7" max="1.3" step="0.05" value="' + prefs.rate + '"></div>' +
        '<div class="mgz-row"><span>Voice depth (lower = deeper)</span><input type="range" id="mgzPitch" min="0.5" max="1.2" step="0.02" value="' + prefs.pitch + '"></div>' +
        '<div class="mgz-actions">' +
          '<button class="mgz-act" id="mgzResetPos" type="button">Reset position</button>' +
          '<button class="mgz-act" id="mgzSpeakTest" type="button">Test voice</button>' +
          '<button class="mgz-act mgz-act--danger" id="mgzClearChat" type="button">Clear chat</button>' +
          '<button class="mgz-act" id="mgzCloseSheet" type="button">Close</button>' +
        '</div>' +
      '</div>';

    var restore = d.createElement('button');
    restore.type = 'button';
    restore.className = 'mgz-restore';
    restore.id = 'mgzRestore';
    restore.innerHTML = '<img src="' + ASSET + PORTRAITS.idle + '" alt="">Show Mini GEN-Z';
    restore.setAttribute('aria-label', 'Show MINI GEN-Z again');

    d.body.appendChild(root);
    d.body.appendChild(restore);

    el.root = root;
    el.stage = d.getElementById('mgzStage');
    el.char = d.getElementById('mgzChar');
    el.frames = d.getElementById('mgzFrames');
    el.bubble = d.getElementById('mgzBubble');
    el.panel = d.getElementById('mgzPanel');
    el.log = d.getElementById('mgzLog');
    el.suggest = d.getElementById('mgzSuggest');
    el.form = d.getElementById('mgzForm');
    el.input = d.getElementById('mgzInput');
    el.send = d.getElementById('mgzSend');
    el.sheet = d.getElementById('mgzSheet');
    el.avatar = d.getElementById('mgzAvatar');
    el.status = d.getElementById('mgzStatus');
    el.tools = d.getElementById('mgzTools');
    el.restore = restore;

    el.muteBtn = d.getElementById('mgzMuteBtn');
    el.gearBtn = d.getElementById('mgzGearBtn');
    el.hideBtn = d.getElementById('mgzHideBtn');
    el.panelMini = d.getElementById('mgzPanelMiniBtn');
    el.panelClear = d.getElementById('mgzPanelClearBtn');

    el.muteBtn.innerHTML = icon(prefs.voice ? 'sound' : 'mute');
    el.gearBtn.innerHTML = icon('gear');
    el.hideBtn.innerHTML = icon('close');
    el.panelMini.innerHTML = icon('down');
    el.panelClear.innerHTML = icon('trash');
    el.send.innerHTML = icon('send');

    setStyleVar();
    place();
    S.inDom = true;
    return root;
  }

  function icon(name) {
    var p = {
      sound: '<path d="M4 9v6h3l4 3V6L7 9H4z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><path d="M14 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
      mute: '<path d="M4 9v6h3l4 3V6L7 9H4z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><path d="M14.5 9l4 6M18.5 9l-4 6" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
      gear: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M12 3.5v2M12 18.5v2M4.6 7.6l1.7 1M17.7 15.4l1.7 1M4.6 16.4l1.7-1M17.7 8.6l1.7-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      down: '<path d="M6 10l6 6 6-6" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      trash: '<path d="M5.5 7.5h13M9.5 7.5V5.8h5v1.7M7.5 7.5l.8 11.2h7.4l.8-11.2" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/>',
      send: '<path d="M4 12l15-7-6 15-2.6-6.1L4 12z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }

  /* --------------------------------------------------------------- placement */
  function place() {
    if (!el.root) return;
    if (prefs.x == null || prefs.y == null) return;
    var rect = el.root.getBoundingClientRect();
    var maxX = w.innerWidth - rect.width - 8;
    var maxY = w.innerHeight - rect.height - 8;
    var left = clamp(Number(prefs.x), 8, Math.max(8, maxX));
    var top = clamp(Number(prefs.y), 8, Math.max(8, maxY));
    el.root.style.right = 'auto';
    el.root.style.bottom = 'auto';
    el.root.style.left = left + 'px';
    el.root.style.top = top + 'px';
    if (el.restore) {
      el.restore.style.right = 'auto';
      el.restore.style.bottom = 'auto';
      el.restore.style.left = left + 'px';
      el.restore.style.top = Math.max(8, top + rect.height - 46) + 'px';
    }
  }

  function clearPlacement() {
    prefs.x = null;
    prefs.y = null;
    savePrefs();
    if (el.root) {
      el.root.style.left = '';
      el.root.style.top = '';
      el.root.style.right = '';
      el.root.style.bottom = '';
    }
    if (el.restore) { el.restore.style.left = ''; el.restore.style.top = ''; }
  }

  /* ------------------------------------------------------------------ frames */
  function showFrame(name) {
    if (!el.frames || S.activeFrame === name) return;
    var next = el.frames.querySelector('[data-frame="' + name + '"]');
    if (!next) return;
    var current = el.frames.querySelector('.mgz-frame.is-on');
    if (current) current.classList.remove('is-on');
    next.classList.add('is-on');
    S.activeFrame = name;
  }

  function bodyFrameFor(mood) {
    return MOOD_FRAME[mood] || 'idle';
  }

  function portraitFor(mood) {
    return PORTRAITS[mood] || PORTRAITS.idle;
  }

  function setAvatar(mood) {
    if (!el.avatar) return;
    var src = ASSET + portraitFor(mood);
    if (el.avatar.getAttribute('src') !== src) el.avatar.setAttribute('src', src);
    if (el.suggest) {
      var first = el.suggest.querySelector('img');
      if (first) first.src = src;
    }
  }

  function setMood(mood, hold) {
    var known = MOOD_FRAME[mood] ? mood : 'idle';
    if (known === 'idle' && S.baseMood && MOOD_FRAME[S.baseMood]) known = S.baseMood;
    S.mood = known;
    S.moodUntil = hold ? Date.now() + hold : 0;
    el.root.setAttribute('data-mood', known);
    setAvatar(known);
    if (!S.talking) showFrame(bodyFrameFor(known));
    clearTimeout(S.moodTimer);
    if (hold) {
      S.moodTimer = setTimeout(function () {
        if (Date.now() >= S.moodUntil) setMood('idle');
      }, hold + 20);
    }
  }

  function preloadFrames() {
    if (!S.ready) return;
    Object.keys(BODY_FRAMES).forEach(function (key) {
      if (key === 'idle') return;
      var img = new Image();
      img.decoding = 'async';
      img.src = ASSET + BODY_FRAMES[key];
    });
    Object.keys(PORTRAITS).forEach(function (key) {
      if (key === 'idle') return;
      var p = new Image();
      p.src = ASSET + PORTRAITS[key];
    });
  }

  /* ------------------------------------------------------------------- blink */
  function blink() {
    S.blinkTimer = 0;
    if (!S.ready) return;
    if (!S.inDom || S.hiddenByPref || prefs.hidden) return;
    if (d.hidden || S.talking || S.speaking) return scheduleBlink();
    if (S.mood === 'laughing' || S.mood === 'surprised' || S.mood === 'angry' || S.mood === 'excited') return scheduleBlink();

    var base = bodyFrameFor(S.mood);
    showFrame('blink');
    var closeMs = 105;
    setTimeout(function () {
      showFrame(base);
      if (Math.random() < 0.25) {
        setTimeout(function () {
          showFrame('blink');
          setTimeout(function () { showFrame(base); scheduleBlink(); }, 90);
        }, 120);
      } else {
        scheduleBlink();
      }
    }, closeMs);
    setAvatar(S.mood === 'sleeping' ? 'thinking' : S.mood);
  }

  function scheduleBlink() {
    clearTimeout(S.blinkTimer);
    if (reduced()) return;
    S.blinkTimer = setTimeout(blink, rnd(3200, 6800));
  }

  /* ------------------------------------------------------------- speaking */
  /* the mouth only moves while sound is actually coming out of the browser */
  function speakingFramesOn(on) {
    if (on === S.talking) return;
    S.talking = on;
    clearTimeout(S.mouthTimer);
    if (on) {
      el.root.classList.add('mgz-talking');
      var base = bodyFrameFor(S.mood);
      var step = function () {
        showFrame(S.activeFrame === 'talk' ? base : 'talk');
        S.mouthTimer = setTimeout(step, rnd(78, 128));
      };
      step();
    } else {
      el.root.classList.remove('mgz-talking');
      showFrame(bodyFrameFor(S.mood));
    }
  }

  /* one word-shaped mouth pop, fired on every spoken word boundary */
  function flapHit() {
    if (!S.talking || !el.frames) return;
    var base = bodyFrameFor(S.mood);
    el.frames.classList.add('is-hit');
    showFrame('talk');
    setTimeout(function () {
      if (S.talking) showFrame(base);
      if (el.frames) el.frames.classList.remove('is-hit');
    }, 55);
  }

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/[#*>_`]/g, '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* long AI answers are spoken sentence by sentence so the whole reply is heard */
  function splitForSpeech(plain) {
    var out = [];
    var buf = '';
    var pieces = String(plain).match(/[^.!?…]+[.!?…]*/g) || [plain];
    pieces.forEach(function (piece) {
      String(piece).trim().split(/\s+/).forEach(function (word) {
        if (!word) return;
        if ((buf + ' ' + word).trim().length > 180) {
          if (buf.trim()) out.push(buf.trim());
          buf = '';
        }
        buf = (buf + ' ' + word).trim();
      });
    });
    if (buf.trim()) out.push(buf.trim());
    return out.slice(0, 14);
  }

  var MALE_NAME = /(male|guy|ryan|david|mark|daniel|alex|james|george|prabhat|rishi|ravi|oliver|arthur|matthew|brian|fred|christopher|nathan|aaron|adam|liam|eric)(\b|$)/i;
  var FEMALE_NAME = /(female|zira|susan|samantha|karen|serena|victoria|moira|fiona|tessa|kate|veena|heera|kalpana|sonia|natasha|libby|aria|jenny|michelle|ava|allison|emma|joanna|salli|kendra|ivy|nicole|amy|ruth|clara|catherine|hazel|neerja|swara|ananya|priya|ishita)\b/i;

  /* pick the deepest sounding male English voice this device offers */
  function voiceScore(v) {
    var name = (v.name || '') + ' ' + (v.voiceURI || '');
    var lang = String(v.lang || '').toLowerCase();
    if (!/^en/.test(lang)) return -1000;
    var score = 0;
    if (/en[-_]gb/.test(lang)) score += 6;
    if (/en[-_]in/.test(lang)) score += 5;
    if (/en[-_]us/.test(lang)) score += 4;
    if (/en[-_]au|en[-_]ca|en[-_]ie|en[-_]nz/.test(lang)) score += 2;
    if (/google uk english male/i.test(name)) score += 20;
    if (/\bmale\b/i.test(name)) score += 8;
    if (MALE_NAME.test(name)) score += 10;
    if (/\bfemale\b/i.test(name)) score -= 12;
    if (FEMALE_NAME.test(name)) score -= 14;
    if (/natural/i.test(name)) score += 3;
    if (/google/i.test(name)) score += 2;
    return score;
  }

  function initVoices() {
    if (!w.speechSynthesis) return;
    var list = w.speechSynthesis.getVoices() || [];
    if (!list.length) return;
    S.voices = list;
    var best = null;
    var bestScore = -9999;
    list.forEach(function (v) {
      var score = voiceScore(v);
      if (score > bestScore) { bestScore = score; best = v; }
    });
    S.voice = best || list[0];
  }

  function speak(text, mood, source) {
    var plain = cleanForSpeech(text);
    S.speechSource = source || 'chat';
    if (mood) setMood(mood, 1800);
    if (!plain || !prefs.voice || !S.interacted || !w.speechSynthesis || !w.SpeechSynthesisUtterance) return;
    if (clamp(Number(prefs.vol), 0, 1) <= 0) return;
    S.lastQuipAt = Date.now();

    stopSpeech();

    var chunks = splitForSpeech(plain);
    if (!chunks.length) return;

    var token = S.speechToken;
    var left = chunks.length;
    var totalMs = 0;

    S.speaking = true;
    speakingFramesOn(true);

    var done = function () {
      if (token !== S.speechToken) return;
      left -= 1;
      if (left > 0) return;
      S.speaking = false;
      S.utterance = null;
      clearTimeout(S.speechGuard);
      S.speechGuard = 0;
      speakingFramesOn(false);
      beginIdleCycle();
    };

    chunks.forEach(function (chunk) {
      var u = new w.SpeechSynthesisUtterance(chunk);
      if (S.voice) u.voice = S.voice;
      u.lang = (S.voice && S.voice.lang) || 'en-US';
      u.rate = clamp(Number(prefs.rate) || 1, 0.7, 1.3);
      u.pitch = clamp(Number(prefs.pitch) || 0.72, 0.5, 1.2);
      u.volume = clamp(Number(prefs.vol), 0, 1);
      totalMs += Math.max(900, Math.round(chunk.length * 68 / Math.max(0.7, u.rate)));

      u.onstart = function () {
        if (token !== S.speechToken) return;
        S.utterance = u;
        S.speaking = true;
        speakingFramesOn(true);
      };
      u.onboundary = function () {
        if (token === S.speechToken) flapHit();
      };
      u.onend = done;
      u.onerror = done;

      try { w.speechSynthesis.speak(u); } catch (e) { done(); }
    });

    /* if a browser silently refuses to speak, the mouth must not flap forever */
    clearTimeout(S.speechGuard);
    S.speechGuard = setTimeout(function () {
      if (token === S.speechToken && S.speaking) {
        S.speechToken += 1;
        S.speaking = false;
        S.utterance = null;
        speakingFramesOn(false);
      }
    }, totalMs + 6000);
  }

  function stopSpeech() {
    S.speechToken = (S.speechToken || 0) + 1;
    clearTimeout(S.speechGuard);
    S.speechGuard = 0;
    if (!w.speechSynthesis) return;
    try { w.speechSynthesis.cancel(); } catch (e) {}
    S.speaking = false;
    S.utterance = null;
    speakingFramesOn(false);
  }

  /* ----------------------------------------------------------------- bubble */
  function bubble(html, opts) {
    opts = opts || {};
    if (!el.bubble) return;
    el.bubble.innerHTML = html;
    el.bubble.classList.add('is-on');
    S.bubbleOn = true;
    S.bubbleSource = opts.source || 'idle';
    clearTimeout(S.bubbleTimer);
    var ms = opts.ms || Math.max(4200, Math.min(10000, 2600 + String(html).length * 26));
    S.bubbleTimer = setTimeout(function () { hideBubble(); }, ms);
  }

  function hideBubble() {
    if (el.bubble) el.bubble.classList.remove('is-on');
    S.bubbleOn = false;
  }

  function say(text, mood, opts) {
    opts = opts || {};
    var html = renderInline(text) + linkRow(opts.links);
    bubble(html, opts);
    if (mood) setMood(mood, opts.hold || 2600);
    if (opts.voice !== false) speak(text, mood, opts.source || 'chat');
  }

  function linkRow(links) {
    if (!links || !links.length) return '';
    return '<span class="mgz-links">' + links.map(function (pair) {
      return '<a class="mgz-link" href="' + esc(pair[1]) + '" data-mgz-link>' + esc(pair[0]) + '</a>';
    }).join('') + '</span>';
  }

  /* minimal, safe inline markdown: **bold** and [label](target) */
  function renderInline(text) {
    var safe = esc(text);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    safe = safe.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, target) {
      var t = target.replace(/&amp;/g, '&');
      if (!isSafeTarget(t)) return label;
      return '<a href="' + esc(t) + '" data-mgz-link>' + label + '</a>';
    });
    return safe;
  }

  function isSafeTarget(t) {
    return /^#[\w-]+$/.test(t) || /^\[data-[\w-]+\]$/.test(t) || /^https?:\/\//i.test(t);
  }

  /* ----------------------------------------------------------- link actions */
  function go(target, ev) {
    if (ev) ev.preventDefault();
    if (!target) return;
    if (/^\[data-[\w-]+\]$/.test(target)) {
      var attr = target.slice(1, -1);
      var btn = d.querySelector('[' + attr + ']');
      if (btn) { btn.click(); closeChat(); return; }
      return;
    }
    if (/^#/.test(target)) {
      var node = d.querySelector(target) || d.getElementById(target.slice(1));
      if (node) {
        closeChat();
        var top = node.getBoundingClientRect().top + w.pageYOffset - 70;
        w.scrollTo({ top: top, behavior: reduced() ? 'auto' : 'smooth' });
      }
      return;
    }
    if (/^https?:\/\//i.test(target)) {
      w.open(target, '_blank', 'noopener,noreferrer');
    }
  }

  d.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-mgz-link]');
    if (!a) return;
    go(a.getAttribute('href'), ev);
  }, true);

  /* -------------------------------------------------------------- chat panel */
  function openChat() {
    if (!S.ready) return;
    if (prefs.hidden) showMascot();
    hideBubble();
    stopSpeech();
    el.panel.classList.add('is-on');
    el.char.setAttribute('aria-expanded', 'true');
    el.root.classList.add('mgz-panel-open');
    S.opened = true;
    S.lastInteraction = Date.now();
    setMood('happy', 2200);
    if (!S.history.length) greetBot();
    renderSuggest();
    renderLog();
    setTimeout(function () { if (el.input) el.input.focus({ preventScroll: true }); }, 180);
  }

  function closeChat() {
    if (!el.panel) return;
    el.panel.classList.remove('is-on');
    el.char.setAttribute('aria-expanded', 'false');
    el.root.classList.remove('mgz-panel-open');
    S.opened = false;
    closeSheet();
    setMood('idle');
    beginIdleCycle();
  }

  function toggleChat() {
    if (S.opened) closeChat(); else openChat();
  }

  function renderLog() {
    if (!el.log) return;
    el.log.innerHTML = S.history.map(function (m) {
      if (m.role === 'sys') return '<div class="mgz-msg mgz-msg--sys">' + esc(m.text) + '</div>';
      var cls = m.role === 'me' ? 'mgz-msg mgz-msg--me' : 'mgz-msg mgz-msg--bot';
      return '<div class="' + cls + '">' + renderInline(m.text) + linkRow(m.links) + '</div>';
    }).join('');
    el.log.scrollTop = el.log.scrollHeight;
  }

  function pushMsg(role, text, opts) {
    opts = opts || {};
    S.history.push({ role: role, text: text, links: opts.links || [] });
    if (S.history.length > 60) S.history = S.history.slice(-60);
    writeJSON(CHAT_STORE, S.history.slice(-24));
    renderLog();
    if (role === 'bot') {
      setMood(opts.mood || 'happy', 2400);
      if (opts.voice !== false && prefs.voice) speak(text, opts.mood || 'happy');
    }
  }

  function renderSuggest() {
    if (!el.suggest) return;
    var list = (S.serverSuggest && S.serverSuggest.length ? S.serverSuggest : (KB.suggested || [])).slice(0, 4);
    el.suggest.innerHTML = list.map(function (q) {
      return '<button class="mgz-chip" type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>';
    }).join('');
  }

  function showTyping(on) {
    var existing = el.log && el.log.querySelector('[data-typing]');
    if (on && el.log && !existing) {
      var div = d.createElement('div');
      div.className = 'mgz-msg mgz-msg--bot';
      div.setAttribute('data-typing', '1');
      div.innerHTML = '<span class="mgz-typing"><i></i><i></i><i></i></span>';
      el.log.appendChild(div);
      el.log.scrollTop = el.log.scrollHeight;
    } else if (!on && existing) {
      existing.remove();
    }
  }

  function setStatus(text, live) {
    if (!el.status) return;
    el.status.innerHTML = live ? '<b>' + esc(text) + '</b>' : esc(text);
  }

  /* ------------------------------------------------------------ AI plumbing */
  function headers() {
    return {
      apikey: SUPABASE.key,
      Authorization: 'Bearer ' + SUPABASE.key,
      'Content-Type': 'application/json'
    };
  }

  function callChat(message, retried) {
    return new Promise(function (resolve) {
      if (S.remoteState === 'off') return resolve(null);

      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 18000);
      var history = S.history.slice(-8).map(function (m) {
        return { role: m.role === 'me' ? 'user' : 'assistant', content: String(m.text).slice(0, 300) };
      });
      var page = String(w.location.hash || '#hero').replace(/[^a-z]/gi, '').slice(0, 20) || 'hero';
      var live = (d.body && d.body.getAttribute('data-live')) || 'unknown';

      fetch(SUPABASE.url + '/functions/v1/' + SUPABASE.chatFn, {
        method: 'POST',
        headers: headers(),
        signal: ctrl.signal,
        body: JSON.stringify({ message: message, history: history, page: page, live: live })
      }).then(function (res) {
        clearTimeout(timer);
        if (res.status === 404 || res.status === 501) {
          S.remoteState = 'off';
          return null;
        }
        if (!res.ok) throw new Error('http ' + res.status, { cause: res.status });
        return res.json();
      }).then(function (data) {
        if (!data) return resolve(null);
        if (data.configured === false) {
          S.remoteState = 'off';
          return resolve(null);
        }

        S.remoteState = 'on';
        var suggest = Array.isArray(data.suggest)
          ? data.suggest.map(function (s) { return String(s || '').replace(/[<>]/g, '').slice(0, 80); }).filter(Boolean).slice(0, 4)
          : [];
        if (suggest.length && suggest.join('|') !== (S.serverSuggest || []).join('|')) {
          S.serverSuggest = suggest;
          renderSuggest();
        }

        resolve({
          text: String(data.reply || data.text || '').slice(0, 1200),
          mood: data.mood || 'happy',
          links: Array.isArray(data.links) ? data.links.slice(0, 4) : [],
          liveCheck: !!data.liveCheck,
          ai: true
        });
      }).catch(function (err) {
        clearTimeout(timer);
        /* a timeout is not proof the brain is off: keep trying next message */
        if (err && err.name === 'AbortError') return resolve(null);
        if (retried) {
          if (S.remoteState !== 'on') S.remoteState = 'unknown';
          return resolve(null);
        }
        /* one quiet retry: a cold edge function can take a moment to wake */
        setTimeout(function () { callChat(message, true).then(resolve); }, 700);
      });
    });
  }

  function liveInfo() {
    var state = (d.body && d.body.getAttribute('data-live')) || 'unknown';
    if (state === 'on') {
      return {
        text: 'YES — GEN-Z is live **right now**. 👀 Go watch before it ends.',
        links: [['Open Live Status', '[data-live-open]']],
        mood: 'excited'
      };
    }
    if (state === 'off') {
      return {
        text: 'Not live at the moment. The next stream is on the schedule — I would check it before planning your evening.',
        links: [['Schedule', '#schedule'], ['YouTube', 'https://youtube.com/@gen-zgamer_016']],
        mood: 'thinking'
      };
    }
    return {
      text: 'The live status has not loaded yet. Open it once and the site will tell you for real — no fake live badge from me.',
      links: [['Open Live Status', '[data-live-open]']],
      mood: 'thinking'
    };
  }

  function answerLocally(message) {
    var base = LOCAL ? LOCAL.answer(message) : { text: (KB.fallback || [''])[0], mood: 'thinking', links: [] };
    if (base.liveCheck) {
      var info = liveInfo();
      base = { text: info.text, links: info.links, mood: info.mood };
    }
    return base;
  }

  function ask(message) {
    if (S.busy) return;
    var text = String(message || '').trim().slice(0, 500);
    if (!text) return;

    var now = Date.now();
    if (now - S.lastSend < 900) return;
    S.sends = S.sends.filter(function (t) { return now - t < 60000; });
    if (S.sends.length >= 10) {
      pushMsg('sys', 'Slow down a little — the chat is rate limited.');
      return;
    }
    S.sends.push(now);
    S.lastSend = now;
    S.interacted = true;

    pushMsg('me', text);
    if (el.input) { el.input.value = ''; }
    S.busy = true;
    if (el.send) el.send.disabled = true;
    setMood('thinking', 6000);
    showTyping(true);
    setStatus('thinking…');

    var settle = function (reply) {
      showTyping(false);
      S.busy = false;
      if (el.send) el.send.disabled = false;
      setStatus('online');
      pushMsg('bot', reply.text || '…', { links: reply.links, mood: reply.mood });
    };

    callChat(text).then(function (reply) {
      if (reply) return settle(reply);
      var local = answerLocally(text);
      /* a tiny beat so the reply does not snap in unnaturally */
      setTimeout(function () { settle(local); }, 320);
    });
  }

  /* -------------------------------------------------------------------- hover */
  var HOVER_SELECTORS = [
    '[data-live-open]', '[data-lu-open]', '[data-pz-open]',
    'a[href*="youtube.com"]', 'a[href*="discord"]', 'a[href*="instagram"]',
    'a[href*="twitch"]', 'a[href*="twitter"], a[href*="x.com"]',
    '.navi', '.lunav', '.ludrawer', '#drawer nav a', 'nav a[href^="#"]',
    'section[id]', '#hero', '#character', '#about', '#schedule', '#content',
    '#army', '#feedback', '.pz', '.pz__cats, .pz__apply',
    'a[href^="mailto"]', '[data-game], .game, .game-card, .games a, .sch__game'
  ].join(',');

  function hoverKey(node) {
    if (!node) return '';
    if (node.closest('[data-live-open]')) return 'live';
    if (node.closest('[data-lu-open]')) return 'latest';
    if (node.closest('[data-pz-open]') || node.closest('.pz') || node.closest('.pz__apply')) return 'partnership';
    if (node.closest('a[href^="mailto"]')) return 'contact';
    if (node.closest('[data-game], .game-card, .game, .games a, .sch__game')) return 'games';
    if (node.closest('a[href*="youtube.com"]')) return 'youtube';
    if (node.closest('a[href*="discord"], a[href*="instagram"], a[href*="twitch"], a[href*="twitter"], a[href*="x.com"]')) return 'social';

    var link = node.closest('a[href^="#"]');
    if (link) {
      var hash = link.getAttribute('href').slice(1);
      if (hash === 'hero' || hash === 'character' || hash === 'about' || hash === 'schedule' ||
          hash === 'content' || hash === 'army' || hash === 'feedback') return hash;
      return 'nav';
    }

    var section = node.closest('section[id]');
    if (section && section.id) return section.id;

    if (node.closest('.navi, .lunav, .ludrawer, #drawer nav')) return 'nav';
    return '';
  }

  function onPointerOver(ev) {
    if (!S.ready || prefs.hidden || S.hiddenByPref) return;
    var target = ev.target instanceof Element ? ev.target : null;
    var key = hoverKey(target);
    if (!key) {
      S.hoverKey = '';
      return;
    }
    if (S.hoverKey === key) return;
    clearTimeout(S.hoverTimer);

    /* Hover wins over random/idle chatter (and its speech bubble), but never
       interrupts a real chat reply. Do not latch the section either, or it
       could never react again. */
    var idleSpeech = S.speaking && S.speechSource !== 'chat';
    var idleBubble = S.bubbleOn && S.bubbleSource !== 'chat';
    var lastKeyAt = S.hoverSeen[key] || 0;
    if (S.opened || (S.speaking && !idleSpeech) || (S.bubbleOn && !idleBubble) ||
        Date.now() - S.lastQuipAt < 3200 || Date.now() - S.hoverAt < 6000 ||
        Date.now() - lastKeyAt < 22000) {
      S.hoverKey = '';
      return;
    }
    if (idleSpeech) stopSpeech();
    if (idleBubble) hideBubble();
    if (w.MGZ_COMEDY) w.MGZ_COMEDY.visited(key);

    S.hoverKey = key;

    S.hoverTimer = setTimeout(function () {
      var reaction = w.MGZ_COMEDY ? w.MGZ_COMEDY.react(key) : null;
      var line = reaction ? reaction.text : shuffleBag((KB.hover && KB.hover[key]) || [], 'hover:' + key);
      if (!line) return;
      S.hoverAt = Date.now();
      S.lastQuipAt = Date.now();
      S.hoverSeen[key] = Date.now();
      var mood = reaction ? reaction.mood
        : key === 'live' || key === 'games' || key === 'army' ? 'excited'
        : key === 'partnership' || key === 'schedule' || key === 'about' || key === 'contact' ? 'thinking'
        : key === 'youtube' || key === 'content' ? 'laughing'
        : 'happy';
      say(line, mood, { ms: 6400, source: 'hover' });
    }, 460);
  }

  function onPointerOut(ev) {
    if (!ev.relatedTarget) {
      S.hoverKey = '';
    }
  }

  /* ------------------------------------------------------------------- jokes */
  function nextLineSource() {
    if (w.MGZ_COMEDY) {
      var reaction = w.MGZ_COMEDY.idle();
      if (reaction) return reaction;
    }
    var wantsJoke = prefs.jokes && Math.random() < 0.55;
    var pool = wantsJoke ? KB.jokes : KB.idleLines;
    if (!pool || !pool.length) pool = KB.jokes || KB.idleLines || [];
    var fallback = shuffleBag(pool, 'quiet');
    return fallback ? { text: fallback, mood: 'happy' } : null;
  }

  function tick() {
    S.idleTimer = 0;
    if (!S.ready || d.hidden || prefs.hidden || S.hiddenByPref) return scheduleTick();
    if (S.opened || S.speaking || S.bubbleOn) return scheduleTick();
    if (Date.now() - S.lastInteraction < 14000) return scheduleTick();
    if (Date.now() - S.lastQuipAt < 28000) return scheduleTick();

    var pick = nextLineSource();
    if (!pick) return scheduleTick();
    var line = pick.text || pick;
    S.lastQuipAt = Date.now();
    var mood = pick.mood || (prefs.jokes && (KB.jokes || []).indexOf(line) !== -1 ? 'laughing' : 'happy');
    say(line, mood, { voice: false, ms: 7000, source: 'idle' });
    scheduleTick();
  }

  function scheduleTick() {
    clearTimeout(S.idleTimer);
    if (!prefs.jokes) return;
    var every = clamp(Number(prefs.freq) || 95, 35, 240);
    S.idleTimer = setTimeout(tick, rnd(every * 0.8, every * 1.35) * 1000);
  }

  /* ------------------------------------------------------------------ sleeping */
  function beginIdleCycle() {
    clearTimeout(S.sleepTimer);
    S.sleepTimer = setTimeout(function () {
      if (S.opened || S.speaking || d.hidden) return beginIdleCycle();
      if (!prefs.jokes) return;
      S.resting = true;
      setMood('sleeping');
      bubble('zZ <span style="opacity:.55">…</span>', { ms: 6000 });
    }, 170000);
  }

  function wake() {
    S.lastInteraction = Date.now();
    if (S.resting) {
      S.resting = false;
      setMood('happy', 1200);
      hideBubble();
    }
    beginIdleCycle();
    scheduleBlink();
  }

  /* ------------------------------------------------------------------ settings */
  function readRemoteSettings() {
    return fetch(SUPABASE.url + '/rest/v1/site_settings?select=key,value&key=eq.mascot', {
      headers: { apikey: SUPABASE.key, Authorization: 'Bearer ' + SUPABASE.key },
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return null;
      var value = rows[0] && rows[0].value;
      if (typeof value === 'string') {
        try { value = JSON.parse(value); } catch (e) { return null; }
      }
      if (!value || typeof value !== 'object') return null;
      return value;
    }).catch(function () { return null; });
  }

  function applyRemote(cfg) {
    remote.loaded = true;
    remote.cfg = cfg || null;
    if (!cfg) return;
    remote.enabled = cfg.enabled !== false;

    if (cfg.defaultMood && MOOD_FRAME[cfg.defaultMood]) {
      S.baseMood = cfg.defaultMood;
      if (!S.talking) showFrame(bodyFrameFor(S.baseMood));
      if (S.opened) setAvatar(S.baseMood);
    }
    if (typeof cfg.size === 'number') {
      prefs.size = clamp(cfg.size, 0.7, 1.5);
      savePrefs();
      setStyleVar();
    }
    if (typeof cfg.jokes === 'boolean') {
      prefs.jokes = cfg.jokes;
      savePrefs();
      if (el.jokes) el.jokes.checked = prefs.jokes;
      scheduleTick();
    }
    if (typeof cfg.jokeEvery === 'number') {
      prefs.freq = clamp(cfg.jokeEvery, 35, 240);
      savePrefs();
      scheduleTick();
    }
    if (typeof cfg.voice === 'boolean') {
      prefs.voice = cfg.voice;
      savePrefs();
      if (el.voiceBox) el.voiceBox.checked = prefs.voice;
      if (el.muteBtn) el.muteBtn.innerHTML = icon(prefs.voice ? 'sound' : 'mute');
    }
    if (typeof w.MGZ_EXTEND === 'function' && cfg.kb && typeof cfg.kb === 'object') {
      w.MGZ_EXTEND(cfg.kb);
      if (S.opened) renderSuggest();
    }
    if (cfg.bubble && typeof cfg.bubble === 'string' && !S.opened && !S.bubbleOn) {
      remoteBubble = cfg.bubble.slice(0, 160);
    }
  }

  var remoteBubble = '';

  /* ---------------------------------------------------------------- open/close */
  function showMascot() {
    if (!el.root) return;
    prefs.hidden = false;
    savePrefs();
    el.root.classList.remove('is-hidden');
    el.root.classList.add('is-in');
    if (el.restore) el.restore.classList.remove('is-on');
    S.hiddenByPref = false;
    beginIdleCycle();
  }

  function hideMascot() {
    prefs.hidden = true;
    savePrefs();
    stopSpeech();
    hideBubble();
    closeChat();
    el.root.classList.remove('is-in');
    if (el.restore) el.restore.classList.add('is-on');
    S.hiddenByPref = true;
  }

  function toggleSheet(on) {
    var next = on == null ? !S.sheet : !!on;
    S.sheet = next;
    el.sheet.classList.toggle('is-on', next);
    if (next) el.gearBtn.classList.add('is-on');
    else el.gearBtn.classList.remove('is-on');
  }

  function closeSheet() { toggleSheet(false); }

  /* ------------------------------------------------------------------ interact */
  function wire() {
    el.char.addEventListener('click', function (ev) {
      if (S.dragMoved) { S.dragMoved = false; return; }
      toggleChat();
    });

    el.restore.addEventListener('click', showMascot);

    el.muteBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      prefs.voice = !prefs.voice;
      savePrefs();
      el.muteBtn.innerHTML = icon(prefs.voice ? 'sound' : 'mute');
      el.muteBtn.setAttribute('aria-label', prefs.voice ? 'Mute voice' : 'Unmute voice');
      if (el.voiceBox) el.voiceBox.checked = prefs.voice;
      if (!prefs.voice) stopSpeech();
      else if (S.interacted) speak('Voice on.', 'happy');
    });

    el.gearBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      toggleSheet();
    });

    el.hideBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      hideMascot();
    });

    el.panelMini.addEventListener('click', closeChat);
    el.panelClear.addEventListener('click', clearChat);

    el.form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      ask(el.input.value);
    });

    el.suggest.addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-q]');
      if (!chip) return;
      ask(chip.getAttribute('data-q'));
    });

    var voiceBox = d.getElementById('mgzVoice');
    el.voiceBox = voiceBox;
    var jokesBox = d.getElementById('mgzJokes');
    var size = d.getElementById('mgzSize');
    var vol = d.getElementById('mgzVol');
    var rate = d.getElementById('mgzRate');
    var pitch = d.getElementById('mgzPitch');

    voiceBox.addEventListener('change', function () {
      prefs.voice = voiceBox.checked;
      savePrefs();
      el.muteBtn.innerHTML = icon(prefs.voice ? 'sound' : 'mute');
      if (!prefs.voice) stopSpeech();
    });

    jokesBox.addEventListener('change', function () {
      prefs.jokes = jokesBox.checked;
      savePrefs();
      if (prefs.jokes) scheduleTick(); else clearTimeout(S.idleTimer);
    });

        size.addEventListener('input', function () {
      prefs.size = clamp(Number(size.value) || 1, 0.7, 1.5);
      setStyleVar();
      savePrefs();
    });

    vol.addEventListener('input', function () {
      prefs.vol = clamp(Number(vol.value), 0, 1);
      savePrefs();
    });

    rate.addEventListener('input', function () {
      prefs.rate = clamp(Number(rate.value), 0.7, 1.3);
      savePrefs();
    });

    pitch.addEventListener('input', function () {
      prefs.pitch = clamp(Number(pitch.value) || 0.72, 0.5, 1.2);
      savePrefs();
    });

    d.getElementById('mgzResetPos').addEventListener('click', clearPlacement);
    d.getElementById('mgzSpeakTest').addEventListener('click', function () {
      S.interacted = true;
      speak('Yo. This is my voice. I can also mute it, no hard feelings.', 'excited');
    });
    d.getElementById('mgzClearChat').addEventListener('click', clearChat);
    d.getElementById('mgzCloseSheet').addEventListener('click', closeSheet);

    d.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (S.sheet) return closeSheet();
        if (S.opened) return closeChat();
      }
    });

    d.addEventListener('pointerover', onPointerOver, { passive: true });
    d.addEventListener('pointerout', onPointerOut, { passive: true });
    d.addEventListener('touchstart', onPointerOver, { passive: true });

    d.addEventListener('pointerdown', function () { markInteraction(); }, { passive: true, capture: true });
    d.addEventListener('keydown', function () { markInteraction(); }, { capture: true });

    d.addEventListener('visibilitychange', function () {
      if (d.hidden) {
        stopSpeech();
        clearTimeout(S.idleTimer);
        clearTimeout(S.hoverTimer);
      } else {
        S.lastQuipAt = Date.now() - 6000;
        scheduleTick();
        scheduleBlink();
      }
    });

    w.addEventListener('resize', function () { place(); }, { passive: true });

    el.root.addEventListener('pointerenter', function () { markInteraction(); wake(); });
    el.root.addEventListener('focusin', function () { markInteraction(); });

    wireDrag();

    document.addEventListener('gzg:open', function (ev) {
      markInteraction();
      wake();
      if (ev.detail && ev.detail.page === 'settings') {
        readRemoteSettings().then(function (cfg) {
          applyRemote(cfg);
          if (remote.enabled === false) { hideMascot(); el.restore.classList.remove('is-on'); }
        });
      }
    });
  }

  function markInteraction() {
    if (!S.interacted) S.interacted = true;
    S.lastInteraction = Date.now();
    if (S.resting) wake();
  }

  function clearChat() {
    S.history = [];
    writeJSON(CHAT_STORE, []);
    renderLog();
    greetBot();
    setStatus('website companion');
    setMood('happy', 1600);
    if (S.interacted) speak('Clean slate. Ask me anything.', 'happy');
  }

  function greetBot() {
    pushMsg('bot', KB.welcome || 'Yo! I am MINI GEN-Z. What do you want to know?', { mood: 'happy', voice: false });
  }

  /* ------------------------------------------------------------------- drag */
  function wireDrag() {
    var start = null;
    el.stage.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      if (ev.target.closest('button') && ev.target !== el.char && !ev.target.closest('.mgz-char')) return;
      start = { x: ev.clientX, y: ev.clientY, left: el.root.getBoundingClientRect().left, top: el.root.getBoundingClientRect().top, moved: false };
      ev.target.setPointerCapture && ev.target.setPointerCapture(ev.pointerId);
    });

    el.stage.addEventListener('pointermove', function (ev) {
      if (!start) return;
      var dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 6) return;
      if (!start.moved) {
        start.moved = true;
        el.root.classList.add('mgz-drag');
        el.root.style.right = 'auto';
        el.root.style.bottom = 'auto';
      }
      var rect = el.root.getBoundingClientRect();
      var left = clamp(start.left + dx, 6, w.innerWidth - rect.width - 6);
      var top = clamp(start.top + dy, 6, w.innerHeight - rect.height - 6);
      el.root.style.left = left + 'px';
      el.root.style.top = top + 'px';
      prefs.x = left;
      prefs.y = top;
      S.dragMoved = true;
    });

    var end = function () {
      if (start && start.moved) {
        savePrefs();
        el.root.classList.remove('mgz-drag');
      }
      start = null;
      setTimeout(function () { S.dragMoved = false; }, 60);
    };

    el.stage.addEventListener('pointerup', end);
    el.stage.addEventListener('pointercancel', end);
    el.stage.addEventListener('pointerleave', function (ev) {
      if (start && start.moved) {
        savePrefs();
        el.root.classList.remove('mgz-drag');
      }
    });
  }

  /* ------------------------------------------------------------------- boot */
  function start() {
    if (S.ready) return;
    build();

    S.history = readJSON(CHAT_STORE, []) || [];
    if (!Array.isArray(S.history)) S.history = [];
    S.history = S.history.filter(function (m) { return m && m.text; }).slice(-24);

    wire();
    initVoices();
    if (w.speechSynthesis) {
      w.speechSynthesis.addEventListener && w.speechSynthesis.addEventListener('voiceschanged', initVoices);
      w.speechSynthesis.onvoiceschanged = initVoices;
    }

    if (prefs.hidden) {
      el.root.classList.add('is-hidden');
      el.restore.classList.add('is-on');
      S.hiddenByPref = true;
    } else {
      requestAnimationFrame(function () { el.root.classList.add('is-in'); });
    }

    setStyleVar();
    setMood('idle');
    renderSuggest();
    renderLog();
    setStatus(S.remoteState === 'on' ? 'AI online' : 'website companion');

    S.ready = true;
    setTimeout(preloadFrames, 700);
    scheduleBlink();
    scheduleTick();
    beginIdleCycle();

    readRemoteSettings().then(function (cfg) {
      applyRemote(cfg);
      if (remote.enabled === false) {
        hideMascot();
        if (el.restore) el.restore.classList.remove('is-on');
      }
      if (remoteBubble && !S.opened) {
        setTimeout(function () { say(remoteBubble, 'happy', { voice: false }); }, 2600);
        remoteBubble = '';
      }
    });
  }

  /* small public api, used by the admin preview and any future pages */
  w.MINI_GENZ = {
    open: openChat,
    close: closeChat,
    say: function (text, mood) { say(text, mood || 'happy', { voice: false }); },
    setMood: setMood,
    ask: ask,
    show: showMascot,
    hide: hideMascot,
    refresh: function () {
      readRemoteSettings().then(function (cfg) {
        applyRemote(cfg);
        if (remote.enabled === false) hideMascot();
        else if (prefs.hidden) hideMascot();
        else showMascot();
      });
    },
    state: function () {
      return {
        opened: S.opened, mood: S.mood, remote: S.remoteState, prefs: prefs,
        voice: S.voice ? S.voice.name : '',
        comedy: w.MGZ_COMEDY ? w.MGZ_COMEDY.stats().seen : 0
      };
    },
    brain: function () {
      return {
        state: S.remoteState,
        suggestions: (S.serverSuggest || []).slice(0, 4),
        page: String(w.location.hash || '#hero').replace(/[^a-z]/gi, '') || 'hero',
        live: (d.body && d.body.getAttribute('data-live')) || 'unknown'
      };
    },
    askBrain: function (text) {
      var q = String(text || '').trim().slice(0, 400);
      if (!q) return Promise.resolve({ source: 'none', text: '' });
      return callChat(q).then(function (reply) {
        if (reply) {
          return { source: reply.ai ? 'ai' : 'local', text: reply.text, mood: reply.mood, links: reply.links };
        }
        var local = answerLocally(q);
        return { source: 'local', text: local.text, mood: local.mood, links: local.links };
      });
    }
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 450);
})(window, document);
