/* ==========================================================================
   Click & Fun — booth-render.js
   Canvas engine: draws the branded 4-photo strip (720 × 2450) in 3 themes.
   Exposes window.ClickFunBoothRender
   ========================================================================== */
(function () {
  'use strict';

  var ASSETS = window.CLICKFUN_ASSETS || {};

  var STRIP = {
    W: 720,
    H: 2450,
    photoX: 40,
    photoW: 640,
    photoH: 480,
    photoY0: 344,
    gap: 26,
    headerLogoW: 140,
    headerLogoY: 108,
    nameY: 258,
    dateY: 301,
    brandY: 2394,
    subY: 2423
  };

  var SINGLE46 = {
    W: 720,
    H: 1080,
    photoX: 52,
    photoW: 616,
    photoY: 216,
    photoH: 760,
    headerLogoW: 88,
    headerLogoY: 72,
    nameY: 158,
    dateY: 190,
    brandY: 1016
  };

  var PAIR46 = {
    W: 720,
    H: 1080,
    photoX: 52,
    photoW: 616,
    photoY: 216,
    photoH: 370,
    gap: 24,
    stack: true,
    headerLogoW: 88,
    headerLogoY: 72,
    nameY: 158,
    dateY: 190,
    brandY: 1016
  };

  var DECOR_SINGLE = [
    { t: 'heart', x: 64, y: 62, s: 22, c: 'decor' },
    { t: 'sparkle', x: 656, y: 70, r: 12, c: 'soft' },
    { t: 'dot', x: 150, y: 36, r: 4, c: 'decor' },
    { t: 'dot', x: 570, y: 38, r: 4, c: 'decor' },
    { t: 'heart', x: 92, y: 1006, s: 16, c: 'decor' },
    { t: 'sparkle', x: 630, y: 1006, r: 10, c: 'soft' }
  ];

  var DECOR_PAIR = [
    { t: 'heart', x: 64, y: 62, s: 22, c: 'decor' },
    { t: 'sparkle', x: 656, y: 70, r: 12, c: 'soft' },
    { t: 'dot', x: 150, y: 36, r: 4, c: 'decor' },
    { t: 'dot', x: 570, y: 38, r: 4, c: 'decor' },
    { t: 'heart', x: 92, y: 1006, s: 16, c: 'decor' },
    { t: 'sparkle', x: 630, y: 1006, r: 10, c: 'soft' }
  ];

  /* ---------- 4×6 frames: shared renderer ---------- */
  async function renderFrame46(opts, geo, decorList) {
    opts = opts || {};
    var themeKey = opts.themeKey || 'pink';
    var theme = THEMES[themeKey] || THEMES.pink;
    var displayName = String(opts.name || '').trim() || DEFAULT_NAME;
    var photos = opts.photos || [];
    var targetW = opts.targetW || geo.W;
    var scale = targetW / geo.W;

    await ensureFonts();
    var logos = await getLogos();

    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(geo.W * scale));
    canvas.height = Math.max(1, Math.round(geo.H * scale));
    var ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scale, scale);

    var W = geo.W, H = geo.H, cx = W / 2;

    /* paper gradient */
    var paper = ctx.createLinearGradient(0, 0, 0, H);
    paper.addColorStop(0, theme.paperTop);
    paper.addColorStop(1, theme.paperBottom);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);

    /* dashed border */
    ctx.save();
    ctx.setLineDash([8, 9]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.dashed;
    rr(ctx, 15, 15, W - 30, H - 30, 30);
    ctx.stroke();
    ctx.restore();

    /* decorations */
    decorList.forEach(function (d) {
      var color = d.c === 'soft' ? theme.decorSoft : theme.decor;
      if (d.t === 'heart') drawHeart(ctx, d.x, d.y, d.s, color);
      else if (d.t === 'sparkle') drawSparkle(ctx, d.x, d.y, d.r, color);
      else drawDot(ctx, d.x, d.y, d.r, color);
    });

    /* header: logo + name + date */
    var logoImg = theme.logo === 'white' ? logos.white : logos.color;
    var ls = imgSize(logoImg);
    var logoW = geo.headerLogoW;
    var logoH = logoW * (ls.h / ls.w);
    ctx.drawImage(logoImg, cx - logoW / 2, geo.headerLogoY - logoH / 2, logoW, logoH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    var fontSize = geo.W >= 900 ? 34 : 42;
    var maxTextW = geo.W - 140;
    ctx.font = '400 ' + fontSize + 'px Pacifico, "Be Vietnam Pro", cursive';
    while (fontSize > 24 && ctx.measureText(displayName).width > maxTextW) {
      fontSize -= 2;
      ctx.font = '400 ' + fontSize + 'px Pacifico, "Be Vietnam Pro", cursive';
    }
    ctx.fillStyle = theme.nameFill;
    ctx.fillText(displayName, cx, geo.nameY);

    ctx.font = '700 15px "Be Vietnam Pro", system-ui, sans-serif';
    setLetterSpacing(ctx, '1.2px');
    ctx.fillStyle = theme.subFill;
    ctx.fillText('LƯU GIỮ KỶ NIỆM  •  ' + formatDate(new Date()), cx, geo.dateY);
    setLetterSpacing(ctx, '0px');

    /* photos: single big slot, or stacked side by side / top-bottom */
    var count = geo.gap ? Math.max(2, photos.length) : 1;
    for (var i = 0; i < count; i++) {
      var x = geo.gap && !geo.stack ? geo.photoX + i * (geo.photoW + geo.gap) : geo.photoX;
      var y = geo.gap ? geo.photoY + i * (geo.photoH + geo.gap) : geo.photoY;

      ctx.save();
      ctx.shadowColor = theme.frameShadow;
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 9;
      rr(ctx, x - 10, y - 10, geo.photoW + 20, geo.photoH + 20, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      ctx.save();
      rr(ctx, x, y, geo.photoW, geo.photoH, 16);
      ctx.clip();
      ctx.fillStyle = theme.photoBg;
      ctx.fillRect(x, y, geo.photoW, geo.photoH);
      if (photos[i]) {
        drawCover(ctx, photos[i], x, y, geo.photoW, geo.photoH);
      } else {
        drawHeart(ctx, x + geo.photoW / 2, y + geo.photoH / 2, Math.min(geo.photoW, geo.photoH) * 0.32, theme.decor);
      }
      ctx.restore();

      ctx.save();
      rr(ctx, x, y, geo.photoW, geo.photoH, 16);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(58, 16, 40, 0.08)';
      ctx.stroke();
      ctx.restore();
    }

    /* footer */
    ctx.font = '800 20px "Baloo 2", "Be Vietnam Pro", sans-serif';
    setLetterSpacing(ctx, '3px');
    ctx.fillStyle = theme.brandFill;
    ctx.fillText('CLICK & FUN  •  PHOTOBOOTH', cx, geo.brandY);
    setLetterSpacing(ctx, '0px');

    ctx.restore();
    return canvas;
  }

  function renderFrame46Single(opts) { return renderFrame46(opts, SINGLE46, DECOR_SINGLE); }
  function renderFrame46Pair(opts) { return renderFrame46(opts, PAIR46, DECOR_PAIR); }

  var DEFAULT_NAME = 'Click & Fun!';

  var THEMES = {
    pink: {
      label: 'Hồng Ngọt',
      paperTop: '#FFE9F6',
      paperBottom: '#FFDBEE',
      logo: 'color',
      plate: '#FFFFFF',
      nameFill: '#F25FA9',
      subFill: '#7E3E60',
      brandFill: '#F25FA9',
      decor: '#F25FA9',
      decorSoft: '#FFFFFF',
      dashed: 'rgba(242, 95, 169, 0.42)',
      frameShadow: 'rgba(120, 28, 84, 0.22)',
      photoBg: '#FFE3F3',
      decorList: [
        { t: 'sparkle', x: 66, y: 78, r: 15, c: 'soft' },
        { t: 'heart', x: 660, y: 88, s: 34, c: 'decor' },
        { t: 'sparkle', x: 672, y: 194, r: 10, c: 'soft' },
        { t: 'heart', x: 52, y: 196, s: 20, c: 'decor' },
        { t: 'dot', x: 102, y: 40, r: 4, c: 'decor' },
        { t: 'dot', x: 624, y: 42, r: 4, c: 'decor' },
        { t: 'heart', x: 88, y: 2390, s: 20, c: 'decor' },
        { t: 'heart', x: 632, y: 2390, s: 20, c: 'decor' }
      ]
    },
    cream: {
      label: 'Trắng Tinh',
      paperTop: '#FFFDFA',
      paperBottom: '#FFF5EC',
      logo: 'color',
      plate: null,
      nameFill: '#F25FA9',
      subFill: '#7A4A62',
      brandFill: '#F25FA9',
      decor: '#F25FA9',
      decorSoft: '#F25FA9',
      dashed: 'rgba(242, 95, 169, 0.75)',
      frameShadow: 'rgba(150, 60, 100, 0.18)',
      photoBg: '#FFE9F5',
      decorList: [
        { t: 'sparkle', x: 66, y: 78, r: 15, c: 'decor' },
        { t: 'heart', x: 660, y: 88, s: 34, c: 'decor' },
        { t: 'sparkle', x: 672, y: 194, r: 10, c: 'decor' },
        { t: 'heart', x: 52, y: 196, s: 20, c: 'decor' },
        { t: 'dot', x: 102, y: 40, r: 4, c: 'decor' },
        { t: 'dot', x: 624, y: 42, r: 4, c: 'decor' },
        { t: 'heart', x: 88, y: 2390, s: 20, c: 'decor' },
        { t: 'heart', x: 632, y: 2390, s: 20, c: 'decor' }
      ]
    },
    berry: {
      label: 'Tiệc Đêm',
      paperTop: '#421332',
      paperBottom: '#290920',
      logo: 'white',
      plate: null,
      nameFill: '#FFE3F3',
      subFill: '#F25FA9',
      brandFill: '#F25FA9',
      decor: '#F25FA9',
      decorSoft: '#F25FA9',
      dashed: 'rgba(242, 95, 169, 0.38)',
      frameShadow: 'rgba(0, 0, 0, 0.45)',
      photoBg: '#4A1838',
      decorList: [
        { t: 'sparkle', x: 66, y: 78, r: 15, c: 'soft' },
        { t: 'heart', x: 660, y: 88, s: 34, c: 'decor' },
        { t: 'sparkle', x: 672, y: 194, r: 10, c: 'soft' },
        { t: 'heart', x: 52, y: 196, s: 20, c: 'decor' },
        { t: 'dot', x: 102, y: 40, r: 4, c: 'decor' },
        { t: 'dot', x: 624, y: 42, r: 4, c: 'decor' },
        { t: 'heart', x: 88, y: 2390, s: 20, c: 'decor' },
        { t: 'heart', x: 632, y: 2390, s: 20, c: 'decor' }
      ]
    }
  };

  /* ---------- small helpers ---------- */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function formatDate(d) {
    d = d || new Date();
    return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear();
  }

  function rr(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, rad); return; }
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  var HEART_PATH = 'M0 10 C-16 -6 -34 6 -22 24 L0 42 L22 24 C34 6 16 -6 0 10Z';
  var SPARKLE_PATH = 'M0 -16 Q2 -2 16 0 Q2 2 0 16 Q-2 2 -16 0 Q-2 -2 0 -16Z';

  function drawHeart(ctx, cx, cy, size, color) {
    var k = size / 68;
    ctx.save();
    ctx.translate(cx, cy - 16 * k);
    ctx.scale(k, k);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(HEART_PATH));
    ctx.restore();
  }
  function drawSparkle(ctx, cx, cy, r, color) {
    var k = r / 16;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(SPARKLE_PATH));
    ctx.restore();
  }
  function drawDot(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function imgSize(img) {
    if (!img) return { w: 0, h: 0 };
    return {
      w: img.naturalWidth || img.videoWidth || img.width || 0,
      h: img.naturalHeight || img.videoHeight || img.height || 0
    };
  }

  /* Draw any image-like source covering a rect (center crop). */
  function drawCover(ctx, img, x, y, w, h) {
    var size = imgSize(img);
    if (!size.w || !size.h) return;
    var target = w / h, source = size.w / size.h;
    var sw = size.w, sh = size.h, sx = 0, sy = 0;
    if (source > target) { sw = size.h * target; sx = (size.w - sw) / 2; }
    else { sh = size.w / target; sy = (size.h - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  /* Normalise any picture source into a 4:3 capture canvas (960 × 720). */
  function makeShot(source, w, h) {
    w = w || 960; h = h || 720;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#FFE3F3';
    ctx.fillRect(0, 0, w, h);
    drawCover(ctx, source, 0, 0, w, h);
    return c;
  }

  /* ---------- asset loading ---------- */
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Không tải được ảnh')); };
      img.src = src;
    });
  }

  var fontsPromise = null;
  function ensureFonts() {
    if (!fontsPromise) {
      fontsPromise = (function () {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        var sample = 'Lưu giữ kỷ niệm Chụp là vui Mỹ';
        var jobs = [
          document.fonts.load('400 48px "Pacifico"', sample),
          document.fonts.load('800 40px "Baloo 2"', sample),
          document.fonts.load('700 20px "Be Vietnam Pro"', sample),
          document.fonts.load('600 20px "Be Vietnam Pro"', sample)
        ];
        return Promise.all(jobs).catch(function () {}).then(function () {
          if (document.fonts.ready) return document.fonts.ready.catch(function () {});
        });
      })();
    }
    return fontsPromise;
  }

  var logosPromise = null;
  function getLogos() {
    if (!logosPromise) {
      logosPromise = loadImage(ASSETS.logo).then(function (color) {
        var c = document.createElement('canvas');
        c.width = color.naturalWidth || color.width;
        c.height = color.naturalHeight || color.height;
        var x = c.getContext('2d');
        x.drawImage(color, 0, 0, c.width, c.height);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = '#FFFFFF';
        x.fillRect(0, 0, c.width, c.height);
        return { color: color, white: c };
      });
    }
    return logosPromise;
  }

  var SAMPLE_NAMES = ['couple', 'birthday', 'party', 'puppy'];
  var samplesPromise = null;
  function loadSampleImages() {
    if (!samplesPromise) {
      samplesPromise = getLogos().then(function () {
        return Promise.all(SAMPLE_NAMES.map(function (n) { return loadImage(ASSETS.samples[n]); }));
      });
    }
    return samplesPromise;
  }

  /* ---------- the strip ---------- */
  function setLetterSpacing(ctx, value) {
    try { ctx.letterSpacing = value; } catch (e) { /* older browsers */ }
  }

  async function renderStrip(opts) {
    opts = opts || {};
    var themeKey = opts.themeKey || 'pink';
    var theme = THEMES[themeKey] || THEMES.pink;
    var displayName = String(opts.name || '').trim() || DEFAULT_NAME;
    var photos = opts.photos || [];
    var targetW = opts.targetW || STRIP.W;
    var scale = targetW / STRIP.W;

    await ensureFonts();
    var logos = await getLogos();

    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(STRIP.W * scale));
    canvas.height = Math.max(1, Math.round(STRIP.H * scale));
    var ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scale, scale);

    var W = STRIP.W, H = STRIP.H;

    /* paper gradient */
    var paper = ctx.createLinearGradient(0, 0, 0, H);
    paper.addColorStop(0, theme.paperTop);
    paper.addColorStop(1, theme.paperBottom);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);

    /* dashed border */
    ctx.save();
    ctx.setLineDash([8, 9]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.dashed;
    rr(ctx, 15, 15, W - 30, H - 30, 36);
    ctx.stroke();
    ctx.restore();

    /* decorations */
    theme.decorList.forEach(function (d) {
      var color = d.c === 'soft' ? theme.decorSoft : theme.decor;
      if (d.t === 'heart') drawHeart(ctx, d.x, d.y, d.s, color);
      else if (d.t === 'sparkle') drawSparkle(ctx, d.x, d.y, d.r, color);
      else drawDot(ctx, d.x, d.y, d.r, color);
    });

    /* header */
    if (theme.plate) {
      ctx.save();
      ctx.shadowColor = 'rgba(242, 95, 169, 0.3)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 9;
      rr(ctx, 360 - 106, 24, 212, 168, 54);
      ctx.fillStyle = theme.plate;
      ctx.fill();
      ctx.restore();
      ctx.save();
      rr(ctx, 360 - 106, 24, 212, 168, 54);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(242, 95, 169, 0.28)';
      ctx.stroke();
      ctx.restore();
    }
    var logoImg = theme.logo === 'white' ? logos.white : logos.color;
    var ls = imgSize(logoImg);
    var logoW = STRIP.headerLogoW;
    var logoH = logoW * (ls.h / ls.w);
    ctx.drawImage(logoImg, 360 - logoW / 2, STRIP.headerLogoY - logoH / 2, logoW, logoH);

    /* name */
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    var fontSize = 52;
    ctx.font = '400 ' + fontSize + 'px Pacifico, "Be Vietnam Pro", cursive';
    while (fontSize > 28 && ctx.measureText(displayName).width > 590) {
      fontSize -= 2;
      ctx.font = '400 ' + fontSize + 'px Pacifico, "Be Vietnam Pro", cursive';
    }
    ctx.fillStyle = theme.nameFill;
    ctx.fillText(displayName, 360, STRIP.nameY);

    /* date line */
    ctx.font = '700 19px "Be Vietnam Pro", system-ui, sans-serif';
    setLetterSpacing(ctx, '1.5px');
    ctx.fillStyle = theme.subFill;
    ctx.fillText('LƯU GIỮ KỶ NIỆM  •  ' + formatDate(new Date()), 360, STRIP.dateY);
    setLetterSpacing(ctx, '0px');

    /* photos */
    for (var i = 0; i < 4; i++) {
      var y = STRIP.photoY0 + i * (STRIP.photoH + STRIP.gap);
      var x = STRIP.photoX;

      ctx.save();
      ctx.shadowColor = theme.frameShadow;
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 9;
      rr(ctx, x - 10, y - 10, STRIP.photoW + 20, STRIP.photoH + 20, 27);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      ctx.save();
      rr(ctx, x, y, STRIP.photoW, STRIP.photoH, 18);
      ctx.clip();
      ctx.fillStyle = theme.photoBg;
      ctx.fillRect(x, y, STRIP.photoW, STRIP.photoH);
      if (photos[i]) {
        drawCover(ctx, photos[i], x, y, STRIP.photoW, STRIP.photoH);
      } else {
        drawHeart(ctx, x + STRIP.photoW / 2, y + STRIP.photoH / 2, 96, theme.decor);
      }
      ctx.restore();

      ctx.save();
      rr(ctx, x, y, STRIP.photoW, STRIP.photoH, 18);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(58, 16, 40, 0.08)';
      ctx.stroke();
      ctx.restore();
    }

    /* footer */
    ctx.font = '800 23px "Baloo 2", "Be Vietnam Pro", sans-serif';
    setLetterSpacing(ctx, '3.5px');
    ctx.fillStyle = theme.brandFill;
    ctx.fillText('CLICK & FUN  •  PHOTOBOOTH', 360, STRIP.brandY);

    ctx.font = '600 17px "Be Vietnam Pro", system-ui, sans-serif';
    setLetterSpacing(ctx, '1.1px');
    ctx.fillStyle = theme.subFill;
    ctx.fillText('Chạm nút  •  Bật cười  •  Lưu giữ kỷ niệm', 360, STRIP.subY);
    setLetterSpacing(ctx, '0px');

    ctx.restore();
    return canvas;
  }

  window.ClickFunBoothRender = {
    STRIP: STRIP,
    SINGLE46: SINGLE46,
    PAIR46: PAIR46,
    THEMES: THEMES,
    DEFAULT_NAME: DEFAULT_NAME,
    renderStrip: renderStrip,
    renderFrame46Single: renderFrame46Single,
    renderFrame46Pair: renderFrame46Pair,
    loadImage: loadImage,
    loadSampleImages: loadSampleImages,
    makeShot: makeShot,
    drawCover: drawCover,
    formatDate: formatDate,
    ensureFonts: ensureFonts
  };
})();


