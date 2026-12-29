/* Draws the footer crowd: original line-art people assembled from simple parts. */
(function () {
  'use strict';
  var K = '#141414', W = '#fff', uid = 0;
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" ' + (extra || '') + '/>'; }
  function o(x, y, r, fill, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || 'none') + '" ' + (extra || '') + '/>'; }
  function mirror(s) { return s + '<g transform="translate(200 0) scale(-1 1)">' + s + '</g>'; }

  var BODY = 'M100 176C70 182 30 190 20 232L6 440H194L180 232C170 190 130 182 100 176Z';
  var HEAD = 'M56 96C54 44 146 44 144 96C146 136 124 166 100 166C76 166 54 136 56 96Z';
  var arms = function (c) { return p('M44 268L38 440M156 268L162 440', 'none', 'stroke="' + c + '" stroke-width="3.5"'); };

  function clipped(inner) {
    var id = 'cb' + (++uid);
    return '<clipPath id="' + id + '"><path d="' + BODY + '"/></clipPath>' + p(BODY, W) + '<g clip-path="url(#' + id + ')">' + inner + '</g>' + p(BODY);
  }
  var clothes = {
    tee: function () { return p(BODY, W) + arms(K) + p('M76 183Q100 210 124 183'); },
    black: function () { return p(BODY, K) + arms('#777') + p('M76 183Q100 210 124 183', W); },
    stripes: function () {
      var s = '';
      for (var y = 216; y < 440; y += 26) s += p('M0 ' + y + 'Q100 ' + (y + 14) + ' 200 ' + y, 'none', 'stroke-width="11"');
      return clipped(s) + arms(W) + p('M76 183Q100 210 124 183', W);
    },
    shirt: function () {
      return p(BODY, W) + arms(K) + p('M100 212V440') + mirror(p('M100 212L78 180L62 196L82 230Z', W)) +
        [246, 284, 322].map(function (y) { return o(108, y, 2.4, K, 'stroke="none"'); }).join('') + p('M120 266H148V298L134 306L120 298Z');
    },
    hoodie: function () {
      return p(BODY, W) + arms(K) + p('M58 188C46 220 78 238 100 240C122 238 154 220 142 188C128 210 72 210 58 188Z', W) +
        p('M86 236V280M114 236V280', 'none', 'stroke-width="3"') + p('M60 440L70 350H130L140 440');
    },
    kurta: function () {
      var s = '';
      for (var y = 214; y < 440; y += 30) for (var x = (y / 30 % 2 < 1 ? 14 : 30); x < 200; x += 32) s += p('M' + x + ' ' + (y - 6) + 'q6 6 0 12q-6 -6 0 -12z', K, 'stroke="none"');
      return clipped(s) + arms(K) + p('M74 182L100 250L126 182C116 194 84 194 74 182Z', W) + p('M100 250V300');
    },
    sari: function () {
      return p(BODY, K) + p('M70 184Q100 212 130 182', W) + p('M134 180L176 206L128 440H20L22 400C70 350 110 270 134 180Z', W) +
        p('M146 190C122 286 84 366 30 414', 'none', 'stroke-width="3"') +
        [[142, 250], [122, 300], [96, 350], [126, 370], [76, 398], [108, 412]].map(function (d) { return o(d[0], d[1], 4.5, K, 'stroke="none"'); }).join('');
    },
    jacket: function () {
      return p(BODY, K) + p('M80 182L70 440H130L120 182Q100 206 80 182Z', W) + arms('#777') + mirror(p('M80 182L58 200L76 262L74 440', K, 'stroke="#fff" stroke-width="2.5"'));
    },
    pack: function () { return clothes.tee() + mirror(p('M50 192L46 440H68L74 184Z', K)); }
  };

  var hair = {
    crop: function (c) { return ['', p('M52 106C42 46 80 24 112 30C148 34 160 66 148 106C145 92 142 84 136 76C118 82 92 80 76 68C66 78 57 90 52 106Z', c)]; },
    sweep: function (c) { return ['', p('M50 108C34 50 68 16 110 22C154 26 164 68 149 108C147 94 141 82 130 72C112 80 88 70 74 86C64 90 56 98 50 108Z', c) + p('M74 50C90 36 112 34 128 42', 'none', 'stroke="' + (c === K ? '#777' : K) + '" stroke-width="2.5"')]; },
    curls: function (c) {
      var s = '';
      [[52, 92, 13], [48, 72, 15], [58, 52, 17], [76, 38, 18], [100, 32, 19], [124, 38, 18], [142, 52, 17], [152, 72, 15], [148, 92, 13], [78, 62, 14], [100, 58, 15], [122, 62, 14]].forEach(function (d) { s += o(d[0], d[1], d[2], c, 'stroke="' + (c === K ? '#555' : K) + '" stroke-width="2.5"'); });
      return ['', s];
    },
    spikes: function (c) { return ['', p('M52 106L42 76L57 73L52 47L74 53L80 28L97 44L114 24L121 46L143 34L140 58L160 60L147 79L150 106C144 90 138 82 130 77C108 85 84 81 70 75C60 85 56 95 52 106Z', c)]; },
    long: function (c) {
      return [p('M48 84C36 20 164 20 152 84C158 130 176 200 160 256C140 268 60 268 40 256C24 200 42 130 48 84Z', c),
        p('M49 116C38 48 74 24 100 28C128 24 162 48 151 116C147 90 128 78 106 50C90 78 62 86 49 116Z', c)];
    },
    waves: function (c) {
      return [p('M46 84C30 16 170 16 154 84C172 100 158 122 170 140C182 162 164 176 172 200C160 226 132 214 100 216C68 214 40 226 28 200C36 176 18 162 30 140C42 122 28 100 46 84Z', c),
        p('M49 112C40 44 80 22 108 28C140 30 160 56 151 112C146 88 134 76 118 56C96 72 66 80 49 112Z', c)];
    },
    bob: function (c) { return [p('M46 86C32 18 168 18 154 86C162 126 166 160 152 184H48C34 160 38 126 46 86Z', c), p('M50 108C42 50 70 24 100 26C132 24 158 50 150 108C146 92 142 84 138 80H62C57 86 53 94 50 108Z', c)]; },
    bun: function (c) { return [o(100, 18, 21, c), p('M50 108C40 46 76 28 100 30C126 28 160 46 150 108C146 86 126 74 100 54C76 74 54 86 50 108Z', c)]; },
    tail: function (c) { return [p('M138 50C196 34 198 130 178 204C166 176 160 120 140 92Z', c), hair.bun(c)[1]]; },
    braid: function (c) {
      var s = '';
      for (var i = 0; i < 8; i++) s += '<ellipse cx="' + (150 + Math.sin(i / 2) * 5) + '" cy="' + (150 + i * 21) + '" rx="13" ry="13" fill="' + c + '" stroke="#fff" stroke-width="2.5"/>';
      return [hair.bob(c)[0], hair.long(c)[1], s];
    },
    bald: function (c) { return ['', mirror(p('M56 116C36 104 40 74 58 72C56 86 58 100 56 116Z', c)) + p('M80 66Q100 60 120 66', 'none', 'stroke-width="2.5"')]; },
    cap: function (c) { return [hair.crop(K)[1], p('M50 82C46 28 154 28 150 82Z', c) + p('M44 84C80 70 144 72 180 94C146 100 90 94 44 92Z', c) + p('M100 40V26', 'none', 'stroke-width="7"')]; },
    scarf: function (c) {
      return [p('M42 100C34 20 166 20 158 100C164 150 184 196 172 232C130 256 70 256 28 232C16 196 36 150 42 100Z', c),
        p('M44 100C38 24 162 24 156 100C160 152 140 190 100 190C60 190 40 152 44 100ZM62 104C62 142 80 162 100 162C120 162 138 142 138 104C138 60 62 60 62 104Z', c, 'fill-rule="evenodd"') +
        p('M62 176C84 208 122 208 150 170M54 200C84 228 126 226 160 196', 'none', 'stroke-width="2.5"')];
    }
  };

  var mouths = {
    smile: p('M84 138Q100 153 116 138'), flat: p('M88 144H112'), sad: p('M87 149Q100 138 113 149'), smirk: p('M88 143Q104 149 114 137'),
    grin: p('M80 134H120C118 154 82 154 80 134Z', K) + p('M85 137H115L113 142H87Z', W, 'stroke="none"'),
    oh: '<ellipse cx="100" cy="146" rx="7" ry="9" fill="' + K + '"/>'
  };
  function eyes(kind) {
    if (kind === 'shut') return p('M74 110Q81 100 89 110M111 110Q119 100 126 110');
    var dx = kind === 'left' ? -3 : kind === 'right' ? 3 : 0;
    return [81, 119].map(function (x) { return '<ellipse cx="' + (x + dx) + '" cy="108" rx="4.6" ry="6.4" fill="' + K + '" stroke="none"/>' + o(x + dx + 1.6, 105.5, 1.5, W, 'stroke="none"'); }).join('');
  }
  var brows = { calm: 'M71 94Q81 87 91 92M109 92Q119 87 129 94', cross: 'M71 88L92 97M129 88L108 97', worry: 'M71 96L90 88M129 96L110 88', up: 'M70 88Q81 78 92 86M108 86Q119 78 130 88' };
  var extras = {
    round: o(81, 108, 17) + o(119, 108, 17) + p('M98 106Q100 103 102 106M64 104L56 100M136 104L144 100'),
    square: p('M63 95H96V121H63ZM104 95H137V121H104ZM96 104H104M63 102L56 100M137 102L144 100'),
    shades: p('M62 96H97L93 120H67ZM103 96H138L133 120H107ZM97 100H103', K),
    tash: p('M76 137C86 124 97 126 100 130C103 126 114 124 124 137C113 140 104 137 100 134C96 137 87 140 76 137Z', K),
    phones: p('M49 100C40 8 160 8 151 100', 'none', 'stroke-width="9"') + mirror('<rect x="38" y="90" width="20" height="38" rx="9" fill="' + K + '"/>'),
    bindi: o(100, 84, 3.4, K, 'stroke="none"'),
    rings: mirror(o(55, 134, 4.5, W, 'stroke-width="3"')),
    lines: p('M70 126Q66 132 70 138M130 126Q134 132 130 138M88 74Q100 70 112 74', 'none', 'stroke-width="2.5"'),
    call: p('M204 360C206 280 190 206 170 150L146 160C158 220 152 290 150 370Z', W) + '<rect x="142" y="92" width="14" height="50" rx="4" fill="' + K + '" transform="rotate(10 149 117)"/>' + p('M144 150C136 138 142 124 152 122C164 120 172 136 170 152Z', W)
  };
  var BEARD = p('M55 106C56 152 78 178 100 178C122 178 144 152 145 106C139 122 133 130 122 131C108 125 92 125 78 131C67 130 61 122 55 106Z', K);

  /* hair, hair colour, clothes, eyes, brows, mouth, extras */
  function person(d, i) {
    var h = hair[d[0]](d[1]), x = d[6] || [], beard = x.indexOf('beard') > -1;
    var body = h[0] + clothes[d[2]]() + p('M80 150V184Q100 208 120 184V150Z', W) +
      (d[0] === 'scarf' ? '' : mirror('<ellipse cx="54" cy="112" rx="9" ry="13" fill="' + W + '"/>')) + p(HEAD, W) + (beard ? BEARD : '') +
      eyes(d[3]) + p(brows[d[4]], 'none', 'stroke-width="4.5"') + p('M100 108Q92 122 101 125', 'none', 'stroke-width="3"') +
      (beard ? p('M86 144Q100 156 114 144', W, 'stroke="#fff" stroke-width="3"') : mouths[d[5]]) + h[1] +
      x.map(function (n) { return extras[n] || ''; }).join('') + (h[2] || '');
    return '<svg viewBox="0 0 200 420" style="--gap:' + [-.14, -.05, -.2, .02, -.1][i % 5] + '" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><g class="bob" style="animation-delay:-' + (i * .73 % 3.4).toFixed(2) + 's">' + body + '</g></svg>';
  }

  var rear = [
    ['curls', K, 'stripes', 'open', 'up', 'smile'], ['bald', W, 'shirt', 'shut', 'calm', 'smile', ['tash', 'lines']],
    ['long', K, 'kurta', 'left', 'calm', 'smile', ['bindi', 'rings']], ['spikes', K, 'black', 'open', 'cross', 'flat'],
    ['scarf', W, 'tee', 'right', 'calm', 'smile'], ['crop', K, 'shirt', 'open', 'worry', 'oh', ['call']],
    ['bun', W, 'sari', 'shut', 'calm', 'smile', ['round', 'lines']], ['sweep', K, 'pack', 'left', 'up', 'grin'],
    ['tail', K, 'tee', 'open', 'worry', 'sad'], ['cap', W, 'hoodie', 'open', 'calm', 'smirk'],
    ['waves', K, 'jacket', 'right', 'up', 'grin', ['rings']], ['crop', K, 'black', 'open', 'calm', '', ['beard', 'square']],
    ['bob', K, 'stripes', 'left', 'calm', 'flat', ['round']], ['curls', W, 'jacket', 'shut', 'calm', 'grin', ['tash', 'lines']]
  ];
  var front = [
    ['sweep', K, 'pack', 'open', 'up', 'smile', ['round']], ['braid', K, 'sari', 'left', 'calm', 'smile', ['bindi', 'rings']],
    ['crop', K, 'jacket', 'open', 'calm', '', ['beard']], ['curls', K, 'hoodie', 'open', 'worry', 'oh'],
    ['bob', K, 'black', 'shut', 'calm', 'grin', ['phones']], ['bald', W, 'kurta', 'right', 'calm', 'flat', ['round', 'tash', 'lines']],
    ['waves', K, 'shirt', 'open', 'worry', 'sad', ['rings']], ['spikes', K, 'stripes', 'left', 'up', 'grin'],
    ['scarf', K, 'jacket', 'open', 'calm', 'smile', ['square']], ['cap', K, 'tee', 'right', 'cross', 'flat', ['shades']],
    ['long', K, 'pack', 'shut', 'calm', 'smile', ['call']], ['crop', W, 'shirt', 'open', 'calm', 'smile', ['tash', 'square', 'lines']]
  ];
  function row(list) { return list.concat(list).map(function (d, i) { return person(d, i % list.length); }).join(''); }
  document.querySelector('.rear').innerHTML = row(rear);
  document.querySelector('.front').innerHTML = row(front);

  /* The one the detector is looking for */
  var h = hair.sweep(K);
  document.querySelector('.me').innerHTML =
    '<svg viewBox="0 0 130 430" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    p('M38 196L34 430H62L66 260L70 430H98L92 196Z', '#3a3a3a') +
    p('M22 112C14 150 14 190 20 226L32 224L40 150M108 112C116 150 116 190 110 226L98 224L90 150', W) +
    p('M65 82C44 86 26 92 18 116L16 150L36 154L36 206H94V154L114 150L112 116C104 92 86 86 65 82Z', K) +
    '<g transform="translate(20 6) scale(.45)" stroke-width="6">' + p('M80 150V184Q100 208 120 184V150Z', W) + mirror('<ellipse cx="54" cy="112" rx="9" ry="13" fill="' + W + '"/>') + p(HEAD, W) + eyes('open') + p(brows.calm) + p('M100 108Q92 122 101 125') + mouths.smile + extras.square + h[1] + '</g>' +
    '<g stroke-width="4" stroke-linecap="butt" stroke-linejoin="miter">' + p('M2 26V2H26M104 2H128V26M2 214V238H26M104 238H128V214') + '</g>' +
    '<rect x="0" y="-26" width="96" height="22" fill="' + K + '" stroke="none"/><text x="7" y="-10.500" fill="#fff" stroke="none" font-size="14" font-weight="600" font-family="Space Grotesk, Arial, sans-serif">Abijith 0.99</text></svg>';
})();
