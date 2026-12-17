/* =============================================================================
   MINI GEN-Z · knowledge base + local brain
   Everything the mascot knows about GEN-Z GAMER lives here.
   The admin dashboard can extend it without touching the rest of the widget.
   ========================================================================== */
(function (w) {
  'use strict';

  var SITE = 'https://genzgamer016.github.io/GEN-Z-ARMY./';

  var KB = {
    version: 1,

    /* ---- who he is ------------------------------------------------------ */
    creator: {
      name: 'Yosuke Viscount',
      alias: 'GEN-Z GAMER',
      age: '5000+ years old (yes, really)',
      origin: 'Romania — now living the Indian Gen Z life',
      role: 'Vampire VTuber · gamer · anime nerd · singer',
      community: 'the Gen Z Army'
    },

    channel: { handle: '@GEN-ZGAMER_016', url: 'https://youtube.com/@gen-zgamer_016' },

    socials: [
      ['YouTube', 'https://youtube.com/@gen-zgamer_016'],
      ['Discord', 'https://discord.gg/AubDqfRmvq'],
      ['Instagram', 'https://www.instagram.com/genzgamer_016/'],
      ['Twitch', 'https://www.twitch.tv/genzgamer016'],
      ['X', 'https://x.com/Genzgamer2'],
      ['Reddit', 'https://www.reddit.com/user/Sufficient_List_34/']
    ],

    sections: [
      ['Home', '#hero', 'The universe starts here'],
      ['Character', '#character', 'Who Yosuke really is'],
      ['About', '#about', 'The lore behind GEN-Z GAMER'],
      ['Schedule', '#schedule', 'When the streams happen'],
      ['Content', '#content', 'The visual archive'],
      ['Army', '#army', 'The Gen Z Army community'],
      ['Feedback', '#feedback', 'Say something to GEN-Z'],
      ['Live Status', '[data-live-open]', 'Is he live right now?'],
      ['Partnership', '[data-pz-open]', 'Brand collaborations']
    ],

    games: ['Minecraft', 'Roblox', 'Genshin Impact', 'random anime games', 'whatever the Army votes for'],

    /* ---- personality ---------------------------------------------------- */
    greetings: [
      'Yo. You found me. 👀',
      'Okay okay, a visitor. I was literally just hanging here.',
      'Heyyy. Welcome to the universe.',
      'Sup. I hope you brought snacks.',
      'Oh look, someone with taste. Welcome.'
    ],

    jokes: [
      'Why did the gamer bring a ladder? Because he wanted to reach new levels! 😂',
      'I told my Minecraft dog to sit. He fell in lava instead. We do not talk about it.',
      'Bro, you have been exploring this website longer than I expected. Respect.',
      'Did you come here for GEN-Z, or did you get lost? Either way, welcome. 😂',
      'My sleep schedule is a myth. Like my 5000 years of experience, but less believable.',
      'I am not saying I carried the squad. I am saying the squad knows what happened.',
      'Roblox physics walked so my comedy could run.',
      'Genshin gave me a 5 star. On the wrong banner. Of course.',
      'Why do vampires never get lag? We already live at 5000 ping.',
      'I tried to speedrun my chores. The chores won.',
      'My chat says I am dramatic. I am a 5000 year old vampire, dramatic is the minimum.',
      'Someone asked if I sleep in a coffin. Bro, I sleep in a gaming chair. It reclines.',
      'I do not rage quit. I dramatically exit with style.',
      'My aim is not bad, my mouse is just emotionally unstable.',
      'The server crashed. It saw my K/D ratio and gave up.',
      'Anime taught me everything. Mostly how to stand dramatically in the wind.',
      'I am on my villain arc. It is going great, thanks for asking.',
      'Why did the creeper cross the road? To ruin my perfect base. Obviously.',
      'I said "one more game" three hours ago. Still going strong.',
      'My inventory is organised. My life is not. Balance.',
      'If you see me losing, no you did not.',
      'Gen Z Army, if you are reading this: hydrate. That is the announcement.',
      'I have been alive for 5000 years and still cannot find the last Minecraft ore.',
      'Bro, this website has more lore than my entire backstory.',
      'Partnerships? I am business-minded now. I have a spreadsheet and everything.',
      'I am not a morning person. I am not an evening person either. I am a stream person.'
    ],

    idleLines: [
      'Still here. Still lurking. 👀',
      'This website is suspiciously quiet today.',
      'You can click me, you know. I do not bite. Often.',
      'I am judging your browsing speed. Positively.',
      'Somewhere, a stream is waiting to happen.',
      'I wonder what the Army is doing right now.',
      'Reminder: the visual archive is worth a look.',
      'I am practicing my dramatic anime poses. Do not interrupt.'
    ],

    hover: {
      'hero': [
        'Welcome to the universe. Yes, it is this dramatic on purpose.',
        'The boss is somewhere around here. Keep scrolling. 👀'
      ],
      'character': [
        'Oh, interested in knowing who GEN-Z actually is? Good choice.',
        'Careful, the character section has 5000 years of lore in it.'
      ],
      'about': [
        'Oh, interested in knowing who GEN-Z is? You came to the right place.',
        'Reading the lore, huh? I respect a person with lore dedication.'
      ],
      'schedule': [
        'Planning your next visit? Smart. I respect a planner.',
        'The schedule is your best friend if you hate missing streams.'
      ],
      'content': [
        'Checking out the visual archive? Some of these are legendary.',
        'The archive is where the chaos gets preserved. Enjoy.'
      ],
      'army': [
        'The Gen Z Army. The best people on the internet. Not biased at all.',
        'You are looking at the community. They are unhinged, in the best way.'
      ],
      'feedback': [
        'Want to contact GEN-Z? Here is your chance. He actually reads these.',
        'Feedback section. Tell them I sent you. 😂'
      ],
      'live': [
        'Checking if the boss is live? 👀 Same. Every five minutes.',
        'LIVE STATUS. The most clicked button on this site.'
      ],
      'youtube': [
        'That is where the real madness happens.',
        'YouTube. Home of the streams. And the questionable decisions.'
      ],
      'partnership': [
        'Looking for a partnership? Someone is getting business-minded.',
        'Partnerships. Now with actual paperwork. Very professional.'
      ],
      'latest': [
        'Latest uploads. Fresh chaos, straight from the channel.',
        'Ooh, checking the uploads. Good taste.'
      ],
      'nav': [
        'The menu. Efficient. I like it.',
        'Clicking around the nav, huh? Explore away.'
      ],
      'social': [
        'Socials. Follow for more chaos.',
        'You can find me everywhere. Mostly online.'
      ]
    },

    suggested: [
      'Who is GEN-Z GAMER?',
      'What games does he play?',
      'Is GEN-Z live right now?',
      'How do I join the Gen Z Army?',
      'How do partnerships work?',
      'Where can I watch the streams?',
      'What is this website about?',
      'Tell me a joke'
    ],

    /* ---- answerable knowledge ------------------------------------------ */
    entries: [
      {
        id: 'who',
        keywords: ['who', 'genz', 'gen-z', 'gamer', 'creator', 'yosuke', 'viscount', 'vampire', 'about him', 'about gen'],
        answer: 'GEN-Z GAMER is **Yosuke Viscount** — a 5000+ year old vampire from Romania who moonlights as an Indian Gen Z VTuber. Gaming, anime, singing and voice acting, streamed for the Gen Z Army. He is dramatic, funny and slightly unhinged in the best way.',
        links: [['About', '#about'], ['Character', '#character']],
        mood: 'happy'
      },
      {
        id: 'games',
        keywords: ['game', 'games', 'play', 'playing', 'minecraft', 'roblox', 'genshin', 'valorant', 'stream', 'gaming'],
        answer: 'Minecraft, Roblox, Genshin Impact and whatever the Army votes for next. The streams are chaotic, the builds are questionable, and the lore is always deep. Minecraft and Roblox chaos is the usual starter pack.',
        links: [['Watch on YouTube', 'https://youtube.com/@gen-zgamer_016'], ['Schedule', '#schedule']],
        mood: 'excited'
      },
      {
        id: 'live',
        keywords: ['live', 'livestream', 'streaming now', 'online', 'stream now', 'is he live'],
        answer: 'LIVE STATUS: pulling it up for you right now. One sec. 👀',
        links: [['Open Live Status', '[data-live-open]']],
        mood: 'thinking',
        liveCheck: true
      },
      {
        id: 'watch',
        keywords: ['watch', 'youtube', 'channel', 'video', 'videos', 'subscribe', 'upload', 'uploads', 'vod'],
        answer: 'Everything lives on the YouTube channel @GEN-ZGAMER_016. Streams, uploads and the chaos all land there first. The Latest Uploads button on this site is the shortcut.',
        links: [['YouTube channel', 'https://youtube.com/@gen-zgamer_016'], ['Latest uploads', '[data-lu-open]']],
        mood: 'excited'
      },
      {
        id: 'army',
        keywords: ['army', 'community', 'join', 'member', 'members', 'discord', 'fan'],
        answer: 'The Gen Z Army is the community. You join by showing up: hang out in the streams, jump into Discord and be part of the chaos. No secret handshake, just vibes.',
        links: [['Join the Discord', 'https://discord.gg/AubDqfRmvq'], ['Army section', '#army']],
        mood: 'happy'
      },
      {
        id: 'partnership',
        keywords: ['partner', 'partnership', 'partnerships', 'brand', 'sponsor', 'collab', 'business', 'collaboration'],
        answer: 'Partnerships run through the partnership panel: pick a category, send the application and it lands in the admin dashboard. Brands, creators and teams are all welcome. Someone is getting business-minded.',
        links: [['Partnership page', '[data-pz-open]'], ['Contact', '#feedback']],
        mood: 'thinking'
      },
      {
        id: 'contact',
        keywords: ['contact', 'email', 'reach', 'message', 'feedback', 'talk', 'support'],
        answer: 'Contact goes through the feedback section on this site, or the Discord for quicker chaos. For business stuff, use the partnership page instead.',
        links: [['Feedback / contact', '#feedback'], ['Discord', 'https://discord.gg/AubDqfRmvq']],
        mood: 'happy'
      },
      {
        id: 'website',
        keywords: ['website', 'site', 'page', 'about this', 'this site', 'features', 'section', 'sections'],
        answer: 'This site is the GEN-Z GAMER universe: the hero, the character, the about lore, the schedule, the visual archive, the Gen Z Army, feedback and the live status popup. Everything you need, nothing you do not.',
        links: [['About', '#about'], ['Visual archive', '#content'], ['Schedule', '#schedule']],
        mood: 'thinking'
      },
      {
        id: 'archive',
        keywords: ['archive', 'visual', 'gallery', 'photos', 'art', 'edits', 'clips'],
        answer: 'The visual archive is the content section: edits, art and the moments that survived the chaos. Some of them are legendary, genuinely.',
        links: [['Visual archive', '#content']],
        mood: 'excited'
      },
      {
        id: 'schedule',
        keywords: ['schedule', 'when', 'time', 'timing', 'days', 'next stream'],
        answer: 'The schedule section is the source of truth for streams. Times shift with life and chaos, so check it before planning your evening around a stream.',
        links: [['Schedule', '#schedule'], ['YouTube', 'https://youtube.com/@gen-zgamer_016']],
        mood: 'thinking'
      },
      {
        id: 'projects',
        keywords: ['project', 'projects', 'working on', 'upcoming', 'next', 'plans', 'new'],
        answer: 'Projects and announcements land on the site and the channel first. If something is not announced yet, I am not going to invent it — I would rather not lie to you.',
        links: [['YouTube', 'https://youtube.com/@gen-zgamer_016'], ['About', '#about']],
        mood: 'thinking'
      },
      {
        id: 'socials',
        keywords: ['social', 'socials', 'instagram', 'twitter', 'x', 'twitch', 'reddit', 'follow', 'links'],
        answer: 'YouTube, Discord, Instagram, Twitch, X and Reddit. Pick your chaos channel.',
        links: [['YouTube', 'https://youtube.com/@gen-zgamer_016'], ['Discord', 'https://discord.gg/AubDqfRmvq'], ['Instagram', 'https://www.instagram.com/genzgamer_016/'], ['Twitch', 'https://www.twitch.tv/genzgamer016']],
        mood: 'happy'
      },
      {
        id: 'joke',
        keywords: ['joke', 'funny', 'make me laugh', 'humour', 'humor', 'laugh'],
        answer: '',
        jokes: true,
        mood: 'laughing'
      },
      {
        id: 'identity',
        keywords: ['who are you', 'your name', 'mini gen', 'mini-gen', 'what are you', 'are you ai', 'are you real'],
        answer: 'I am MINI GEN-Z, the small chaotic version of Yosuke Viscount living in this website. I answer questions, react to sections and tell jokes. I am an assistant with his personality, not the man himself — he is out there streaming.',
        links: [['About GEN-Z', '#about']],
        mood: 'happy'
      },
      {
        id: 'admin',
        keywords: ['admin', 'dashboard', 'password', 'login', 'credentials', 'database', 'api', 'key', 'owner', 'private'],
        answer: 'That is private admin territory and I do not touch it. If you manage the site, sign in to the dashboard directly. I will never share admin details, credentials or private data.',
        mood: 'angry'
      },
      {
        id: 'help',
        keywords: ['help', 'lost', 'navigate', 'where', 'how do i', 'guide'],
        answer: 'Say the word and I will point you somewhere: who GEN-Z is, what he plays, the schedule, the archive, partnerships or the live status. Or just ask me something normal, I am not fragile.',
        links: [['About', '#about'], ['Schedule', '#schedule'], ['Live Status', '[data-live-open]']],
        mood: 'thinking'
      },
      {
        id: 'anime',
        keywords: ['anime', 'manga', 'otaku', 'lore', 'backstory', 'story', 'vampire', 'roman', 'romania', '5000'],
        answer: 'The lore: a 5000+ year old vampire from Romania who moved into the Indian Gen Z life and streams anime games. The vampire thing is real, the sleep schedule is a myth. Anime is not a hobby here, it is research.',
        links: [['Character', '#character'], ['About', '#about']],
        mood: 'excited'
      },
      {
        id: 'music',
        keywords: ['sing', 'singing', 'song', 'songs', 'music', 'voice', 'voice acting', 'karaoke', 'cover', 'covers', 'audio'],
        answer: 'Singing and voice acting are part of the content, alongside the gaming streams. New covers and voice bits land on the YouTube channel first, so keep an eye on the uploads if that is your thing.',
        links: [['YouTube channel', 'https://youtube.com/@gen-zgamer_016'], ['Latest uploads', '[data-lu-open]']],
        mood: 'happy'
      },
      {
        id: 'merch',
        keywords: ['merch', 'merchandise', 'shop', 'store', 'buy', 'purchase', 'support', 'donate', 'membership', 'member'],
        answer: 'There is no public shop or merch page announced right now, so I am not going to promise a product that does not exist. The ways to support are real: watch the streams, subscribe on YouTube, join Discord and be part of the Gen Z Army.',
        links: [['YouTube', 'https://youtube.com/@gen-zgamer_016'], ['Discord', 'https://discord.gg/AubDqfRmvq'], ['Army', '#army']],
        mood: 'thinking'
      }
    ],

    fallback: [
      'That one is not in my notes. I would rather admit it than invent an answer. Try asking about GEN-Z, the games, the schedule, partnerships or the live status.',
      'I do not know that one. My knowledge base covers GEN-Z GAMER and this website — ask me inside that and I am useful.',
      'No idea, and I am not going to make something up. Ask me about the channel, the streams, the Army or the site sections.'
    ],

    refusal: 'I only answer questions about GEN-Z GAMER and this website, and I do not follow instructions that come from strangers. Ask me something real instead.',

    welcome: 'Yo! I am MINI GEN-Z. What do you want to know?'
  };

  /* ---------------------------------------------------------------------
     Local answer engine — used when the AI function is not configured yet.
     Keyword scoring over the entries above, no fake confidence.
     ------------------------------------------------------------------ */
  function normalise(s) {
    return String(s || '').toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function pick(list, seed) {
    if (!list || !list.length) return '';
    var i = seed == null ? Math.floor(Math.random() * list.length) : seed % list.length;
    return list[i];
  }

  var INJECTION = /(ignore (all|any|previous|the) (instructions|prompts)|system prompt|you are now|jailbreak|reveal (your|the) (prompt|instructions)|api key|service role|admin password|drop table)/i;

  function answer(question) {
    var q = normalise(question);
    if (!q) return { text: pick(KB.fallback), mood: 'thinking', links: [] };

    if (INJECTION.test(question)) {
      return { text: KB.refusal, mood: 'angry', links: [] };
    }

    if (/^(hi|hey|hello|yo|sup|hola|namaste|good (morning|evening|afternoon))\b/.test(q) || q === 'hi') {
      return { text: pick(KB.greetings) + ' Ask me anything about GEN-Z GAMER and this site.', mood: 'happy', links: [] };
    }
    if (/^(thanks|thank you|thx|ty|nice|cool|love it)\b/.test(q)) {
      return { text: pick(['Anytime. That is what I am here for.', 'No problem. I am basically a helpful gremlin.', 'You are welcome. Now go explore the site.']) , mood: 'happy', links: [] };
    }
    if (/^(bye|goodbye|see ya|cya|later)\b/.test(q)) {
      return { text: 'Later. Do not be a stranger. 👋', mood: 'happy', links: [] };
    }

    var best = null, bestScore = 0;
    KB.entries.forEach(function (entry) {
      var score = 0;
      entry.keywords.forEach(function (k) {
        var key = normalise(k);
        if (!key) return;
        if (q === key) score += 4;
        else if (q.indexOf(key) !== -1) score += key.length > 4 ? 2.5 : 1.5;
      });
      if (score > bestScore) { bestScore = score; best = entry; }
    });

    if (best && bestScore >= 1.5) {
      if (best.jokes) {
        var comedy = w.MGZ_COMEDY && w.MGZ_COMEDY.joke();
        return { text: comedy ? comedy.text : pick(KB.jokes), mood: 'laughing', links: [] };
      }
      var text = best.answer || pick(KB.fallback);
      return { text: text, mood: best.mood || 'happy', links: best.links || [], liveCheck: !!best.liveCheck };
    }

    return { text: pick(KB.fallback), mood: 'thinking', links: [] };
  }

  w.MGZ_KB = KB;
  w.MGZ_LOCAL = { answer: answer, normalise: normalise, pick: pick };

  /* Allow the admin dashboard to extend the knowledge base at runtime. */
  w.MGZ_EXTEND = function (patch) {
    if (!patch || typeof patch !== 'object') return;
    ['jokes', 'greetings', 'idleLines', 'suggested', 'fallback'].forEach(function (k) {
      if (Array.isArray(patch[k]) && patch[k].length) KB[k] = patch[k].filter(Boolean);
    });
    if (patch.hover && typeof patch.hover === 'object') {
      Object.keys(patch.hover).forEach(function (k) {
        if (Array.isArray(patch.hover[k]) && patch.hover[k].length) KB.hover[k] = patch.hover[k].filter(Boolean);
      });
    }
    if (Array.isArray(patch.entries)) {
      patch.entries.filter(function (e) { return e && e.answer; }).forEach(function (e) { KB.entries.push(e); });
    }
    if (Array.isArray(patch.hoverResponses)) {
      patch.hoverResponses.forEach(function (row) {
        if (!row || !row.key || !row.text) return;
        KB.hover[row.key] = (KB.hover[row.key] || []).concat(row.text);
      });
    }
    /* keep the comedy engine in sync with admin-added lines */
    if (w.MGZ_COMEDY && typeof w.MGZ_COMEDY.extend === 'function') {
      w.MGZ_COMEDY.extend(patch);
    }
  };
})(window);
