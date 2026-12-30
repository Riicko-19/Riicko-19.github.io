(function () {
  'use strict';
  var $ = function (q, root) { return (root || document).querySelector(q); };
  var $$ = function (q, root) { return Array.prototype.slice.call((root || document).querySelectorAll(q)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* The copyright year follows the calendar */
  $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  /* Theme */
  $('#theme').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    measure();
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* Menu */
  var menu = $('#menu');
  $('#open-menu').addEventListener('click', function () { menu.showModal(); });
  $('#close-menu').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) {
    if (e.target === menu || e.target.closest('a')) menu.close();
  });

  /* Hero letters */
  var count = 0;
  $$('[data-letters]').forEach(function (el) {
    var text = el.textContent;
    el.textContent = '';
    text.split('').forEach(function (ch) {
      var s = document.createElement('span');
      s.textContent = ch;
      s.style.animationDelay = (count++ * 0.035) + 's';
      el.appendChild(s);
    });
  });

  /* Typed line */
  var typed = $('#typed');
  var phrase = typed.textContent;
  function type(at) {
    typed.textContent = phrase.slice(0, at);
    if (at < phrase.length) setTimeout(type, 55, at + 1);
  }
  if (!calm) typed.textContent = '';

  /* Faint code behind the hero */
  var code = [
    ['const abijith = {', '  name: "Abijith G",', '  role: "AI Systems Engineer",', '  focus: ["computer vision", "AI agents", "systems"],', '  city: "Bengaluru",', '  study: {', '    degree: "B.Tech, Computer Science (AI & ML)",', '    university: "Presidency University",', '    graduates: 2027, cgpa: 8.46', '  },', '  hackathons: [', '    "4th place, Cardano IBW Hackathon, 2025",', '    "Top 5, Build with Trae Hackathon, 2026",', '    "Finalist, Bengaluru AI Hackathon, 2026"', '  ]', '};', '', 'export default abijith;'],
    ['class SHAR(nn.Module):', '    """Names the event in surveillance video."""', '    def predict(self, video):', '        views = [dino_l(video), dino_b(video),', '                 siglip(video), vjepa2(video)]', '        scores = [clf(views) for clf in self.heads]', '        return mean(scores).argmax()', '', 'CHEF factorial(n)', '    BET n <= 1', '        SERVE 1', '    FRFR', '    SERVE n * factorial(n - 1)', 'DONE', '', 'FLEX "Hello, World!"', 'COOK i = 1', 'LOCKIN i <= 10', '    FLEX factorial(i)', '    COOK i = i + 1', 'GG'],
    ['$ forge deploy model.forge', '  validate   ok', '  build      ok', '  start      ok', '  activate   v2', '', '$ pytest -q', '846 passed', '', 'projects = {', '    "SHAR": "video recognition",', '    "Seraph": "compliance agents",', '    "ForgeML": "model serving",', '    "AbiLang": "programming language",', '    "Sentinel": "agent sandbox",', '    "CRA-api": "paid agent jobs",', '}', '', 'for stage in (fetch, verify, compare, extract):', '    ledger.save(stage(document))']
  ];
  var lines = [];
  $$('.code-bg pre').forEach(function (pre, col) {
    for (var i = 0; i < 64; i++) {
      var s = document.createElement('span');
      s.textContent = code[col][i % (code[col].length + 1)] || '';
      pre.appendChild(s);
      pre.appendChild(document.createTextNode('\n'));
      if (s.textContent) lines.push(s);
    }
  });
  if (!calm) {
    setInterval(function () {
      if (document.hidden || scrollY > innerHeight) return;
      var s = lines[Math.floor(Math.random() * lines.length)];
      s.classList.add('lit');
      setTimeout(function () { s.classList.remove('lit'); }, 1500);
    }, 160);
  }

  /* The photo turns over while it travels from the hero to the introduction */
  var about = $('#about'), card = $('#card'), me = $('#me'), from = $('#hero-slot'), to = $('#bio-slot');
  var wide = matchMedia('(min-width: 1101px)');
  var a, b, queued = false;
  function box(el) {
    var r = el.getBoundingClientRect(), p = about.getBoundingClientRect();
    return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height };
  }
  function measure() {
    root.classList.toggle('fly', wide.matches && !calm);
    /* The drawing sits on the back of the turning card, or directly in the page on small screens. */
    var home = root.classList.contains('fly') ? $('#card-back') : to;
    if (me.parentNode !== home) home.appendChild(me);
    a = box(from); b = box(to);
    card.style.width = b.w + 'px';
    card.style.height = b.h + 'px';
    place();
  }
  var wave = $('.wave'), title = $('h1');
  function place() {
    queued = false;
    if (!calm) {
      var seenBy = (innerHeight * 0.95 - wave.getBoundingClientRect().top) / (innerHeight * 0.55);
      wave.style.setProperty('--drawn', Math.min(100, Math.max(0, seenBy * 100)) + '%');
    }
    $('#ask').classList.toggle('show', scrollY > innerHeight * 0.9 && $('#chat').hidden);
    /* Letters drop in again on each return to the top */
    if (scrollY > innerHeight * 0.6) title.classList.add('away');
    else if (scrollY < innerHeight * 0.3) title.classList.remove('away');
    if (!root.classList.contains('fly')) return;
    var end = Math.max(1, b.y + b.h / 2 - innerHeight / 2 - 80);
    var p = Math.min(1, Math.max(0, scrollY / end));
    var turn = p * p * (3 - 2 * p);
    var s = (a.w + (b.w - a.w) * p) / b.w;
    var x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
    card.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') translate(' + b.w / 2 + 'px,' + b.h / 2 + 'px) perspective(1200px) rotateY(' + (turn * 180) + 'deg) translate(' + -b.w / 2 + 'px,' + -b.h / 2 + 'px)';
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(place); } }, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();

  /* Three cards leave the deck and spread out, then the king fades into the photo */
  var deal = $('#deal'), deck = $('.deck', deal), jack = $('.jack', deal), queen = $('.queen', deal), king = $('.king', deal), moves = [];
  function settle() {
    moves.forEach(function (m) { m.cancel(); });
    moves = [];
    root.classList.remove('dealing');
    [jack, queen, king].forEach(function (c) { c.classList.remove('on'); });
    try { sessionStorage.setItem('dealt', '1'); } catch (e) {}
  }
  function go(el, frames, delay, time, ease, later) {
    var m = el.animate(frames, { delay: delay, duration: time, easing: ease || 'cubic-bezier(.22, 1, .36, 1)', fill: later ? 'forwards' : 'both' });
    moves.push(m);
    return m;
  }
  function play() {
    if (moves.length || calm || !king.animate) return;
    root.classList.add('dealing');
    [jack, queen, king].forEach(function (c) { c.classList.add('on'); });
    var w = deal.offsetWidth, room = document.documentElement.clientWidth;
    /* Small screens shrink the cards so all three fit side by side. */
    var s = Math.min(1, (room - 52) / 3 / w), far = Math.max(w * s + 10, Math.min(room * .3, room / 2 - w * s / 2 - 16));
    function at(x, y, turn, tilt, size, lift) { return { transform: 'translate3d(' + x + 'px,' + y + 'px,' + (lift || 0) + 'px) scale(' + size + ') rotateZ(' + tilt + 'deg) rotateY(' + turn + 'deg)' }; }
    function rest(c) { return { transform: c === jack ? 'translate(-19%, 3.6%) rotate(-10deg) scale(.96)' : 'translate(19%, 3.6%) rotate(10deg) scale(.96)' }; }

    /* The deck lands and its edges square up. */
    $$('i', deck).forEach(function (c, i) {
      go(c, [{ visibility: 'visible', opacity: 0, transform: 'translate(' + (i - 1.5) * 26 + 'px,' + (120 + i * 26) + 'px) rotate(' + (i - 1.5) * 9 + 'deg) scale(' + s + ')' }, { visibility: 'visible', opacity: 1, transform: 'translate(' + (i - 1.5) * 2 + 'px,' + (3 - i) * 2 + 'px) rotate(0deg) scale(' + s + ')' }], i * 55, 520);
      go(c, [{ opacity: 1 }, { opacity: 0 }], 1300, 200, 'linear', true);
    });
    /* Each card slides out face down and turns over on the way. */
    [[jack, -far, -7, 620], [queen, far, 7, 740], [king, 0, 0, 900]].forEach(function (c, i) {
      /* Fading would flatten the card and break the turn, so it simply appears on top of the deck. */
      go(c[0], [{ visibility: 'hidden' }, { visibility: 'visible' }], 560, 1, 'steps(1)');
      go(c[0], [at(0, 0, 180, 0, s), at(c[1] * .55, i === 2 ? -34 * s : -46 * s, 80, c[2] * 1.6, s * 1.05, 90), at(c[1], i === 2 ? 0 : 10, 0, c[2], s)], c[3], 820, 'cubic-bezier(.45, .05, .25, 1)');
    });
    /* A beat to read them, then the king fades from his card and the photo slowly appears on it. */
    go($('.front > img', king), [{ opacity: 1 }, { opacity: 0 }], 2250, 700, 'ease-in-out');
    go($('.ace', king), [{ opacity: 0 }, { opacity: 1 }], 2600, 1000, 'ease-in-out');
    go(king, [at(0, 0, 0, 0, s), at(0, 0, 0, 0, 1)], 2250, 1200, 'ease-in-out', true);
    go(jack, [at(-far, 10, 0, -7, s), rest(jack)], 3100, 800, null, true);
    go(queen, [at(far, 10, 0, 7, s), rest(queen)], 3100, 800, null, true).finished.then(settle, function () {});
  }
  /* Scrolling away hurries the cards along. */
  addEventListener('scroll', function () { if (scrollY > 60) moves.forEach(function (m) { m.updatePlaybackRate(6); }); }, { passive: true });
  $('#redeal').addEventListener('click', play);
  if (root.classList.contains('dealing')) {
    var pictures = $$('img', deal).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; });
    Promise.race([Promise.all(pictures), new Promise(function (r) { setTimeout(r, 2500); })]).then(function () {
      if (scrollY > 60 || !king.animate) settle(); else play();
      setTimeout(type, scrollY > 60 ? 0 : 3700, 1);
    });
  } else if (!calm) setTimeout(type, 700, 1);

  /* The name spins once whenever a new section arrives */
  var word = $('#wordmark'), spins = 0, seen = null;
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || e.target === seen) return;
      if (seen) word.style.transform = 'rotate(' + (++spins * 360) + 'deg)';
      seen = e.target;
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('main > section').forEach(function (s) { watch.observe(s); });

  /* Tech stack: logos and names only take turns while the section is on screen */
  if (!calm) new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
  }).observe($('#skills'));

  /* Project folders */
  var panel = $('#panel'), folders = $$('.folder'), current = null;
  function show(folder) {
    current = folder;
    folders.forEach(function (f) { f.setAttribute('aria-expanded', String(f === folder)); });
    $$('[data-study]').forEach(function (s) { s.hidden = !folder || s.dataset.study !== folder.dataset.p; });
    panel.hidden = !folder;
  }
  folders.forEach(function (f) {
    f.addEventListener('click', function () {
      if (current === f) return shut();
      show(f);
      panel.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      $('[data-study="' + f.dataset.p + '"] h3').focus({ preventScroll: true });
    });
  });
  function shut() {
    var last = current;
    show(null);
    if (last) last.focus();
  }
  $('#close-panel').addEventListener('click', shut);

  /* ForgeML version switch */
  var active = 1;
  $('#switch').addEventListener('click', function () {
    active = active === 1 ? 2 : 1;
    $$('.slot').forEach(function (s) {
      var on = Number(s.dataset.v) === active;
      s.classList.toggle('on', on);
      $('span', s).textContent = on ? 'Active' : 'Ready';
    });
    $('#serving').textContent = 'Serving v' + active;
    this.textContent = active === 1 ? 'Activate version 2' : 'Roll back to version 1';
  });

  /* Contact */
  var address = 'abijithgopinath53@gmail.com';
  function copyText(text) {
    if (navigator.clipboard) return navigator.clipboard.writeText(text);
    /* Plain http pages have no clipboard API */
    var box = document.createElement('textarea');
    box.value = text;
    box.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(box);
    box.select();
    var done = document.execCommand('copy');
    box.remove();
    $('#copy').focus();
    return done ? Promise.resolve() : Promise.reject();
  }
  $('#copy').addEventListener('click', function () {
    var use = $('use', this), said = $('#copied');
    copyText(address).then(function () {
      use.setAttribute('href', '#i-check');
      said.textContent = 'Email address copied';
      setTimeout(function () { use.setAttribute('href', '#i-copy'); said.textContent = ''; }, 2000);
    }, function () { said.textContent = 'Could not copy. The address is ' + address; });
  });
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(this);
    location.href = 'mailto:' + address + '?subject=' + encodeURIComponent('Message from ' + d.get('name')) +
      '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email'));
  });

  /* Prepared questions and answers */
  var answers = [
    { q: 'Best project?', k: /best|project|shar|vision|video|camera/i, a: 'SHAR, a final-year capstone built by a team of four. You give it a security camera clip and it says what is going on, like a robbery or a road accident. It reaches 46.2% accuracy across 14 classes. I worked on every part, from the features to the demo.' },
    { q: 'What is AbiLang?', k: /abilang|language|interpreter|slang/i, a: 'A programming language you can really use, where the commands are Gen Z slang. The lexer, parser and interpreter are written from scratch in Python.' },
    { q: 'What is ForgeML?', k: /forge|serving|deploy|mlops/i, a: 'You hand it a finished AI model and it gives you a web address your apps can use. If a new version misbehaves, you can go back to the old one. It has 846 automated tests and is in alpha.' },
    { q: 'What is Seraph?', k: /seraph|agent|compliance|regulat/i, a: 'It watches the rules companies must follow, spots when one changes and lists what they now have to do. It took 4th place at the Cardano IBW Hackathon in 2025.' },
    { q: 'What is Sentinel?', k: /sentinel|sandbox|container|docker/i, a: 'A sealed room where AI coding assistants can run code away from your files, with a record of everything they do. I worked on the sandbox and the prompt checks. It was a finalist at the Bengaluru AI Hackathon in 2026.' },
    { q: 'What is CRA-api?', k: /\bcra\b|masumi|payment|gateway/i, a: 'The front desk for an AI that works like a freelancer: you hand in a job, pay, and collect the result. A job can’t run before it’s paid for, and a finished job never changes. It’s a solo project and still a prototype.' },
    { q: 'What do you use?', k: /skill|stack|use|tool|python|know/i, a: 'Mostly Python. PyTorch and OpenCV for vision, LangChain for agents, FastAPI and React for apps, and Docker and GitHub Actions to ship them.' },
    { q: 'Where do you study?', k: /study|degree|university|college|graduat|cgpa|education/i, a: 'Presidency University, Bengaluru. B.Tech in Computer Science (AI and ML), graduating in 2027, with a CGPA of 8.46 out of 10.' },
    { q: 'How do I reach you?', k: /contact|email|reach|hire|job|intern|talk/i, a: 'Email ' + address + ' or use the form at the bottom of the page.' }
  ];
  var chat = $('#chat'), ask = $('#ask'), log = $('#log');
  function say(text, mine) {
    var p = document.createElement('p');
    p.textContent = text;
    if (mine) p.className = 'q';
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function reply(text) {
    say(text, true);
    var hit = answers.filter(function (x) { return x.q === text; })[0] ||
      answers.slice(1).concat(answers[0]).filter(function (x) { return x.k.test(text); })[0];
    say(hit ? hit.a : 'I don’t have a prepared answer for that. Email ' + address + ' and ask directly.');
  }
  [0, 1, 6, 7].forEach(function (i) {
    var c = document.createElement('button');
    c.type = 'button';
    c.textContent = answers[i].q;
    c.addEventListener('click', function () { reply(answers[i].q); });
    $('#chips').appendChild(c);
  });
  say('Hi! Pick a question below or type your own.');
  function toggleChat(open) {
    chat.hidden = !open;
    ask.setAttribute('aria-expanded', String(open));
    place();
    (open ? $('#q') : ask).focus();
  }
  ask.addEventListener('click', function () { toggleChat(true); });
  $('#close-chat').addEventListener('click', function () { toggleChat(false); });
  chat.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleChat(false); });
  $('#ask-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#q').value.trim();
    if (v) { reply(v); $('#q').value = ''; }
  });
})();
