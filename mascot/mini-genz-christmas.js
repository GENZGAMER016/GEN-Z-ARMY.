/* =============================================================================
   MINI GEN-Z · CHRISTMAS COMPANION
   Adds seasonal jokes to the existing comedy engine without editing it.
   The mascot only turns festive while html.xmas is active; otherwise every
   original line, response and AI feature behaves exactly as before.
   ========================================================================== */
(function (w, d) {
  'use strict';

  var LINES = [
    'Santa checked your stats. You are not on the nice list, but you are on the leaderboard.',
    'Even Santa needs better FPS. The sleigh caps at thirty and the reindeer refuse to upgrade.',
    'Your Christmas loot arrived. It is a hat. I am wearing it. We share now.',
    'Bro is playing in winter mode. The snow is cosmetic, the lag is not.',
    'I put tinsel on my coffin. It really ties the room together.',
    'Five thousand years and this is my first white Christmas. Mostly because of the shader.',
    'Rudolph has a red nose. I have a red everything. We are not the same.',
    'The elves made your gift. Then someone said one more game. It is still in progress.',
    'Santa has my name on the naughty list in a font size I do not appreciate.',
    'Mince pies, hot chocolate and 200 ping. Truly the festive trinity.',
    'I asked for world peace. I got a skin bundle. Close enough.',
    'There is a snowman outside. He does not blink. I respect the commitment.',
    'Christmas dinner is at eight. The raid is at nine. Prioritise.',
    'My stocking is empty. Because I am a vampire. Read the room.',
    'Carols are just boss music with better marketing.',
    'I hung mistletoe above the kill feed. Nobody kissed. One person camped.',
    'Wrapping paper is loot box packaging with extra steps.',
    'The tree is up. My K/D is down. Holiday balance.',
    'Santa runs on carrots. My PC runs on hope and driver updates.',
    'I told the snowman to stop staring. He said it is his whole personality.',
    'Winter wonderland, summer ping. Make it make sense.',
    'The most unrealistic part of Christmas is the delivery window.',
    'Chestnuts roasting. Graphics card burning. Traditions.',
    'I gave the tree a health bar. Now I feel personally responsible for it.',
    'Someone said last game on Christmas Eve. It is now New Year.',
    'Santa sleigh has no RGB. Honestly? Disappointing.',
    'Snow on the roof, frost on the keyboard, chaos in the voice chat. Home.',
    'I wrapped my own gift. I also peeked. Do not tell the elf union.'
  ];

  var recent = [];
  function pickLine() {
    var line, guard = 0;
    do { line = LINES[Math.floor(Math.random() * LINES.length)]; guard++; }
    while (recent.indexOf(line) !== -1 && guard < 20);
    recent.push(line);
    if (recent.length > 7) recent.shift();
    return line;
  }

  function xmas() { return d.documentElement.classList.contains('xmas'); }

  function patch() {
    var C = w.MGZ_COMEDY;
    if (!C || C.__gzxChristmas) return !!C;
    C.__gzxChristmas = true;

    ['idle', 'react', 'chaos', 'joke'].forEach(function (name) {
      var orig = C[name];
      if (typeof orig !== 'function') return;
      C[name] = function () {
        if (xmas() && Math.random() < 0.45) {
          return { text: pickLine(), mood: 'laughing', cat: 'christmas' };
        }
        return orig.apply(C, arguments);
      };
    });
    return true;
  }

  var tries = 0;
  function boot() {
    if (patch()) return;
    if (tries++ < 40) setTimeout(boot, 300);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();

  w.addEventListener('gzx:christmas', function (e) {
    if (!e.detail) return;
    if (!e.detail.on) {
      if (w.MINI_GENZ) {
        try { w.MINI_GENZ.say('Back to normal mode. The tinsel was starting to itch anyway.', 'happy'); } catch (err) {}
      }
      return;
    }
    setTimeout(function () {
      if (w.MINI_GENZ) {
        try { w.MINI_GENZ.say(pickLine(), 'laughing'); } catch (err) {}
      }
    }, 1800);
  });
})(window, document);
