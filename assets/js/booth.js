/* ==========================================================================
   Click & Fun — booth.js
   Interactive photobooth overlay: start → capture → result
   Depends on: config.js, brand-assets.js, booth-render.js
   ========================================================================== */
(function () {
  'use strict';

  var Render = window.ClickFunBoothRender;
  var booth = document.getElementById('booth');
  if (!Render || !booth) return;

  function $(id) { return document.getElementById(id); }
  function slice(list) { return Array.prototype.slice.call(list || []); }

  /* ---------- DOM ---------- */
  var panel = booth.querySelector('.booth__panel');
  var body = booth.querySelector('.booth__body');
  var screens = slice(booth.querySelectorAll('.booth-screen'));
  var screenEls = {};
  screens.forEach(function (s) {
    screenEls[s.getAttribute('data-screen')] = s;
    s.setAttribute('tabindex', '-1');
  });

  var el = {
    name: $('booth-name'),
    uploadBox: $('upload-box'),
    files: $('booth-files'),
    uploadLabel: $('upload-label'),
    sampleBtn: $('booth-sample-btn'),
    uploadPreview: $('upload-preview'),
    startError: $('booth-start-error'),
    startBtn: $('booth-start-btn'),
    startLabel: $('booth-start-label'),
    video: $('booth-video'),
    frame: $('camera-frame'),
    flash: $('camera-flash'),
    count: $('booth-count'),
    pose: $('booth-pose'),
    camError: $('booth-cam-error'),
    camErrorText: $('booth-cam-error-text'),
    retryCam: $('booth-retry-cam'),
    slots: slice(booth.querySelectorAll('.shots__slot')),
    shotChip: $('shot-chip'),
    shotTitle: $('shot-title'),
    shotDesc: $('shot-desc'),
    shootBtn: $('shoot-btn'),
    shootLabel: $('shoot-label'),
    captureBack: $('capture-back'),
    soundToggle: $('sound-toggle'),
    flipCam: $('flip-cam'),
    resultImg: $('result-img'),
    downloadBtn: $('download-btn'),
    shareBtn: $('share-btn'),
    againBtn: $('again-btn'),
    resultBook: $('result-book'),
    resultTitle: $('result-title'),
    tgStatus: $('tg-status')
  };

  var themeInputs = slice(booth.querySelectorAll('input[name="booth-theme"]'));
  var formatInputs = slice(booth.querySelectorAll('input[name="booth-format"]'));
  var sourceInputs = slice(booth.querySelectorAll('input[name="booth-source"]'));

  /* ---------- Constants ---------- */
  var FORMATS = {
    strip:  { shots: 4, slug: 'dai-2x6',     startLabel: 'Bắt đầu chụp 4 ảnh' },
    single: { shots: 1, slug: 'frame-4x6-1', startLabel: 'Bắt đầu chụp 1 ảnh' },
    pair:   { shots: 2, slug: 'frame-4x6-2', startLabel: 'Bắt đầu chụp 2 ảnh' }
  };
  var THEME_SLUG = { pink: 'hong-ngot', cream: 'trang-tinh', berry: 'tiec-dem' };
  var RESULT_TITLES = {
    strip: 'Dải ảnh 4 tấm của bạn đã sẵn sàng',
    single: 'Frame 4×6 một ảnh của bạn đã sẵn sàng',
    pair: 'Frame 4×6 hai ảnh của bạn đã sẵn sàng'
  };
  var POSES = [
    'Pose 1/4 · Tự tin toả sáng!',
    'Pose 2/4 · Nghiêng đầu, nháy mắt nào!',
    'Pose 3/4 · Vẫy tay thật tươi!',
    'Pose 4/4 · Ôm nhau cười thật lớn!'
  ];
  var SHOT_TITLES = [
    'Sẵn sàng chưa?',
    'Tuyệt lắm! Tiếp tục nào',
    'Đẹp lắm! Thêm một tấm nữa',
    'Tấm cuối rồi, toả sáng nhé!'
  ];
  var SHOT_DESCS = [
    'Nhìn thẳng vào khung hình, thư giãn và cười thật tươi nhé. Mỗi lần bấm sẽ có 3 giây đếm ngược.',
    'Giữ đúng dáng pose, mình đếm 3 giây rồi chụp liền!',
    'Đổi dáng một chút cho dải ảnh thêm sinh động nhé!',
    'Tấm ảnh cuối cùng — cười thật rạng rỡ rồi mình cùng ngắm thành quả nào!'
  ];
  var POSE_SETS = {
    strip: POSES,
    single: ['Pose 1/1 · Tự tin toả sáng!'],
    pair: ['Pose 1/2 · Nghiêng đầu, nháy mắt nào!', 'Pose 2/2 · Ôm nhau cười thật lớn!']
  };
  var TITLE_SETS = {
    strip: SHOT_TITLES,
    single: ['Sẵn sàng chưa?'],
    pair: ['Sẵn sàng chưa?', 'Tuyệt lắm! Tiếp tục nào']
  };
  var DESC_SETS = {
    strip: SHOT_DESCS,
    single: ['Nhìn thẳng vào khung hình, thư giãn và cười thật tươi nhé. Mỗi lần bấm sẽ có 3 giây đếm ngược.'],
    pair: [
      'Nhìn thẳng vào khung hình, thư giãn và cười thật tươi nhé. Mỗi lần bấm sẽ có 3 giây đếm ngược.',
      'Giữ đúng dáng pose, mình đếm 3 giây rồi chụp liền!'
    ]
  };
  function shotCount() { return FORMATS[state.format].shots; }
  function poseFor(i) { var s = POSE_SETS[state.format] || POSES; return s[Math.min(i, s.length - 1)]; }
  function titleFor(i) { var s = TITLE_SETS[state.format] || SHOT_TITLES; return s[Math.min(i, s.length - 1)]; }
  function descFor(i) { var s = DESC_SETS[state.format] || SHOT_DESCS; return s[Math.min(i, s.length - 1)]; }

  /* ---------- State ---------- */
  var state = {
    open: false,
    screen: 'start',
    theme: 'pink',
    format: 'strip',
    source: 'camera',
    uploads: [],        /* [{ img, url }] */
    samplesMode: false,
    shots: [null, null, null, null],
    shotIndex: 0,
    busy: false,
    startBusy: false,
    session: 0,
    timers: [],
    stream: null,
    cameraReady: false,
    camLoading: false,
    facing: 'user',
    deviceId: null,
    devices: [],
    sound: true,
    strip: null,
    stripBlob: null,
    resultUrl: null,
    filename: '',
    shareFile: null
  };
  var lastFocus = null;
  var audioCtx = null;
  var previewsPromise = null;

  /* ---------- Small helpers ---------- */
  function getChecked(inputs, fallback) {
    for (var i = 0; i < inputs.length; i++) { if (inputs[i].checked) return inputs[i].value; }
    return fallback;
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function stamp() {
    var d = new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }
  function toast(msg) {
    if (window.ClickFun && typeof window.ClickFun.toast === 'function') window.ClickFun.toast(msg);
  }
  function sleep(ms) {
    return new Promise(function (resolve) {
      var id = setTimeout(function () {
        state.timers = state.timers.filter(function (t) { return t !== id; });
        resolve();
      }, ms);
      state.timers.push(id);
    });
  }
  function cancelTimers() {
    state.session++;
    state.timers.forEach(function (id) { clearTimeout(id); });
    state.timers = [];
    state.busy = false;
    clearCount();
    if (el.flash) el.flash.classList.remove('is-flashing');
  }

  /* ---------- Sound (WebAudio, no files) ---------- */
  function getAudio() {
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function beep(freq, dur, gainValue) {
    if (!state.sound) return;
    var ctx = getAudio();
    if (!ctx) return;
    try {
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainValue || 0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    } catch (e) { /* ignore */ }
  }
  function shutterSound() {
    if (!state.sound) return;
    beep(1250, 0.05, 0.22);
    setTimeout(function () { beep(880, 0.07, 0.16); }, 55);
  }
  function renderSoundToggle() {
    if (!el.soundToggle) return;
    el.soundToggle.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    var span = el.soundToggle.querySelector('span');
    if (span) span.textContent = state.sound ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
    var use = el.soundToggle.querySelector('use');
    if (use) use.setAttribute('href', state.sound ? '#i-volume' : '#i-volume-off');
  }

  /* ---------- Start screen helpers ---------- */
  function setStartError(msg) {
    if (!el.startError) return;
    if (msg) {
      el.startError.textContent = msg;
      el.startError.hidden = false;
    } else {
      el.startError.textContent = '';
      el.startError.hidden = true;
    }
  }
  function syncSourceUI() {
    if (el.uploadBox) el.uploadBox.hidden = state.source !== 'upload';
  }
  function updateStartLabel() {
    if (!el.startLabel) return;
    if (state.startBusy) {
      el.startLabel.textContent = 'Đang tạo frame ảnh…';
      return;
    }
    var fmt = FORMATS[state.format] || FORMATS.strip;
    var isStrip = state.format === 'strip';
    if (state.source === 'camera') el.startLabel.textContent = fmt.startLabel;
    else if (state.samplesMode) el.startLabel.textContent = isStrip ? 'Tạo dải ảnh với ảnh mẫu' : 'Tạo frame 4×6 với ảnh mẫu';
    else el.startLabel.textContent = isStrip ? 'Tạo dải ảnh từ ảnh của tôi' : 'Tạo frame 4×6 từ ảnh của tôi';
    if (el.uploadLabel) el.uploadLabel.textContent = state.uploads.length ? 'Chọn ảnh khác' : 'Chọn ảnh';
  }
  function renderUploadPreview() {
    if (!el.uploadPreview) return;
    el.uploadPreview.innerHTML = '';
    state.uploads.slice(0, 3).forEach(function (u) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.alt = '';
      img.src = u.url || (u.img && u.img.src) || '';
      li.appendChild(img);
      el.uploadPreview.appendChild(li);
    });
    if (state.uploads.length > 3) {
      var more = document.createElement('li');
      more.className = 'upload-preview__more';
      more.textContent = '+' + (state.uploads.length - 3);
      el.uploadPreview.appendChild(more);
    }
  }
  function revokeUploads() {
    state.uploads.forEach(function (u) {
      if (u.url) { try { URL.revokeObjectURL(u.url); } catch (e) { /* ignore */ } }
    });
  }

  /* ---------- Screen switching ---------- */
  function goToScreen(name) {
    if (!screenEls[name]) return;
    state.screen = name;
    screens.forEach(function (s) { s.classList.toggle('is-active', s === screenEls[name]); });
    if (body) body.scrollTop = 0;
    if (!booth.hidden) {
      try { screenEls[name].focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- Slots & capture UI ---------- */
  function clearSlots() {
    el.slots.forEach(function (slot) {
      slot.classList.remove('is-filled', 'is-current');
      slice(slot.querySelectorAll('img')).forEach(function (img) { img.remove(); });
    });
  }
  function resetShots() {
    var shots = [];
    for (var i = 0; i < shotCount(); i++) shots.push(null);
    state.shots = shots;
    state.shotIndex = 0;
    clearSlots();
  }
  function fillSlot(i, canvas) {
    var slot = el.slots[i];
    if (!slot) return;
    var img = slot.querySelector('img');
    if (!img) {
      img = document.createElement('img');
      img.alt = 'Ảnh ' + (i + 1);
      slot.appendChild(img);
    }
    img.src = canvas.toDataURL('image/jpeg', 0.88);
    slot.classList.add('is-filled');
  }
  function syncShootBtn() {
    if (!el.shootBtn) return;
    el.shootBtn.disabled = !(state.screen === 'capture' && state.cameraReady && !state.busy && state.shotIndex < shotCount());
  }
  function updateCaptureUI() {
    var n = shotCount();
    var idx = Math.min(state.shotIndex, n - 1);
    if (el.shotChip) el.shotChip.textContent = 'Ảnh ' + (idx + 1) + ' / ' + n;
    if (el.shotTitle) el.shotTitle.textContent = titleFor(idx);
    if (el.shotDesc) el.shotDesc.textContent = descFor(idx);
    if (el.shootLabel) el.shootLabel.textContent = 'Chụp ảnh ' + (idx + 1) + '/' + n;
    if (el.pose) el.pose.textContent = state.camLoading ? 'Đang mở camera…' : poseFor(idx);
    el.slots.forEach(function (slot, i) {
      slot.hidden = i >= n;
      slot.classList.toggle('is-current', i === idx && state.shotIndex < n);
    });
    syncShootBtn();
  }
  function clearCount() {
    if (!el.count) return;
    el.count.classList.remove('is-showing');
    el.count.textContent = '';
  }
  function showCount(value) {
    if (!el.count) return;
    el.count.textContent = value;
    el.count.classList.remove('is-showing');
    void el.count.offsetWidth; /* restart keyframe animation */
    el.count.classList.add('is-showing');
  }

  /* ---------- Camera ---------- */
  function stopStreamOnly() {
    if (state.stream) {
      state.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } });
      state.stream = null;
    }
  }
  function stopCamera() {
    stopStreamOnly();
    if (el.video) {
      try { el.video.pause(); } catch (e) { /* ignore */ }
      el.video.srcObject = null;
    }
    state.cameraReady = false;
    state.camLoading = false;
    if (el.flipCam) el.flipCam.hidden = true;
    syncShootBtn();
  }
  function hideCamError() { if (el.camError) el.camError.hidden = true; }
  function showCamError(msg) {
    state.cameraReady = false;
    state.camLoading = false;
    if (el.camErrorText) el.camErrorText.textContent = msg;
    if (el.camError) el.camError.hidden = false;
    if (el.pose) el.pose.textContent = poseFor(state.shotIndex);
    syncShootBtn();
  }
  function describeCamError(err) {
    var name = (err && err.name) || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
      return 'Quyền truy cập camera đã bị chặn. Hãy cho phép camera trong cài đặt trình duyệt rồi bấm “Thử lại”, hoặc quay lại và chọn “Ảnh của tôi”.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'Không tìm thấy camera trên thiết bị này. Hãy quay lại và chọn “Ảnh của tôi” để tải ảnh lên nhé.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi bấm “Thử lại”, hoặc quay lại và chọn “Ảnh của tôi”.';
    }
    return 'Không mở được camera. Bấm “Thử lại”, hoặc quay lại và chọn “Ảnh của tôi” để tải ảnh lên nhé.';
  }
  function waitForVideo() {
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        el.video.removeEventListener('loadeddata', finish);
        el.video.removeEventListener('playing', finish);
        resolve();
      }
      if (el.video.readyState >= 2 && el.video.videoWidth > 0) { finish(); return; }
      el.video.addEventListener('loadeddata', finish);
      el.video.addEventListener('playing', finish);
      state.timers.push(setTimeout(finish, 4500));
    });
  }
  async function refreshDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      if (el.flipCam) el.flipCam.hidden = true;
      return;
    }
    try {
      var devices = await navigator.mediaDevices.enumerateDevices();
      state.devices = devices.filter(function (d) { return d.kind === 'videoinput'; });
    } catch (e) { state.devices = []; }
    if (el.flipCam) el.flipCam.hidden = state.devices.length < 2 || !state.cameraReady;
  }

  async function openCamera(useDeviceId) {
    state.camLoading = true;
    state.cameraReady = false;
    hideCamError();
    updateCaptureUI();
    var token = state.session;

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      showCamError('Trình duyệt không hỗ trợ mở camera trực tiếp (hoặc trang đang mở qua kết nối không bảo mật). Hãy quay lại và chọn “Ảnh của tôi” để tải ảnh lên nhé.');
      return;
    }

    var videoConstraints;
    if (useDeviceId) {
      videoConstraints = { deviceId: { exact: useDeviceId }, width: { ideal: 1280 }, height: { ideal: 960 } };
    } else {
      videoConstraints = {
        facingMode: state.facing === 'environment' ? { ideal: 'environment' } : { ideal: 'user' },
        width: { ideal: 1280 }, height: { ideal: 960 }
      };
    }

    try {
      var stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      if (token !== state.session || state.screen !== 'capture' || !state.open) {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } });
        return;
      }
      stopStreamOnly();
      state.stream = stream;
      el.video.srcObject = stream;
      try { await el.video.play(); } catch (e) { /* autoplay may need the loadeddata event */ }
      await waitForVideo();
      if (token !== state.session || state.screen !== 'capture' || !state.open) {
        stopCamera();
        return;
      }

      var track = stream.getVideoTracks()[0];
      var settings = {};
      try { settings = track ? track.getSettings() : {}; } catch (e) { /* ignore */ }
      if (settings && settings.facingMode) state.facing = settings.facingMode === 'environment' ? 'environment' : 'user';
      if (settings && settings.deviceId) state.deviceId = settings.deviceId;
      el.video.classList.toggle('is-unmirrored', state.facing !== 'user');

      state.cameraReady = true;
      state.camLoading = false;
      hideCamError();
      updateCaptureUI();
      await refreshDevices();
      if (token === state.session) updateCaptureUI();
    } catch (err) {
      if (token !== state.session) return;
      stopStreamOnly();
      showCamError(describeCamError(err));
    }
  }

  function grabVideoFrame() {
    var w = 960, h = 720;
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#FFE3F3';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    /* Preview is mirrored for the front camera, so mirror the saved shot too. */
    if (state.facing === 'user') { ctx.translate(w, 0); ctx.scale(-1, 1); }
    Render.drawCover(ctx, el.video, 0, 0, w, h);
    ctx.restore();
    return c;
  }

  /* ---------- Capture flow ---------- */
  async function runCountdown() {
    if (state.busy || !state.cameraReady || state.screen !== 'capture' || state.shotIndex >= shotCount()) return;
    state.busy = true;
    var token = state.session;
    updateCaptureUI();

    for (var n = 3; n >= 1; n--) {
      if (token !== state.session) return;
      showCount(String(n));
      beep(n === 1 ? 780 : 580, n === 1 ? 0.16 : 0.09, 0.2);
      await sleep(880);
    }
    if (token !== state.session || state.screen !== 'capture') return;

    clearCount();
    if (el.flash) el.flash.classList.add('is-flashing');
    shutterSound();
    var frame = grabVideoFrame();
    state.shots[state.shotIndex] = frame;
    fillSlot(state.shotIndex, frame);

    await sleep(170);
    if (token !== state.session) return;
    if (el.flash) el.flash.classList.remove('is-flashing');

    state.shotIndex++;
    state.busy = false;

    if (state.shotIndex >= shotCount()) {
      updateCaptureUI();
      await sleep(430);
      if (token !== state.session) return;
      finishFromShots();
    } else {
      updateCaptureUI();
    }
  }

  function resetResult() {
    state.strip = null;
    state.stripBlob = null;
    state.shareFile = null;
    if (state.resultUrl) { try { URL.revokeObjectURL(state.resultUrl); } catch (e) { /* ignore */ } state.resultUrl = null; }
    if (el.resultImg) el.resultImg.removeAttribute('src');
    if (el.shareBtn) el.shareBtn.hidden = true;
    if (el.tgStatus) { el.tgStatus.hidden = true; el.tgStatus.textContent = ''; }
  }

  async function buildResult() {
    var opts = {
      themeKey: state.theme,
      name: ((el.name && el.name.value) || '').trim().slice(0, 28),
      photos: state.shots.slice(0, shotCount()),
      targetW: 720
    };
    var strip = state.format === 'strip'
      ? await Render.renderStrip(opts)
      : (state.format === 'single'
        ? await Render.renderFrame46Single(opts)
        : await Render.renderFrame46Pair(opts));
    var blob = null;
    if (strip.toBlob) {
      blob = await new Promise(function (resolve) {
        try { strip.toBlob(resolve, 'image/png'); } catch (e) { resolve(null); }
      });
    }
    if (state.resultUrl) { try { URL.revokeObjectURL(state.resultUrl); } catch (e) { /* ignore */ } }
    state.resultUrl = null;
    state.strip = strip;
    state.stripBlob = blob;
    state.filename = 'click-fun-photobooth-' + FORMATS[state.format].slug + '-' + (THEME_SLUG[state.theme] || 'pink') + '-' + stamp() + '.png';

    if (blob) {
      state.resultUrl = URL.createObjectURL(blob);
      el.resultImg.src = state.resultUrl;
    } else {
      el.resultImg.src = strip.toDataURL('image/png');
    }
    el.resultImg.setAttribute('width', String(strip.width));
    el.resultImg.setAttribute('height', String(strip.height));
    if (el.resultTitle) el.resultTitle.textContent = RESULT_TITLES[state.format] || RESULT_TITLES.strip;

    state.shareFile = null;
    if (el.shareBtn) {
      el.shareBtn.hidden = true;
      try {
        if (blob && typeof File === 'function' && navigator.canShare) {
          var file = new File([blob], state.filename, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            state.shareFile = file;
            el.shareBtn.hidden = false;
          }
        }
      } catch (e) { /* share unavailable */ }
    }
    maybeSendTelegram(blob);
  }

  /* ---------- Telegram auto-send (tuỳ chọn, xem CLICKFUN_CONFIG.telegram) ----------
     Chụp/tạo xong frame → gửi PNG về Telegram cho quản lý. Fire-and-forget có
     retry: timeout 12s/lần, tối đa 3 lần — mạng chậm/chập chững vẫn tới nơi.
     Lỗi cuối cùng thì im lặng, không ảnh hưởng người chụp. */
  var TG_FMT_LABEL = { strip: 'Dải 2×6 · 4 ảnh', single: 'Frame 4×6 · 1 ảnh', pair: 'Frame 4×6 · 2 ảnh' };
  function tgShowStatus(msg, cls) {
    if (!el.tgStatus) return;
    el.tgStatus.textContent = msg;
    el.tgStatus.classList.remove('is-ok', 'is-warn');
    if (cls) el.tgStatus.classList.add(cls);
    el.tgStatus.hidden = false;
  }
  function tgSendTelegram(blob, caption, filename, attempt) {
    var cfg = window.CLICKFUN_CONFIG && window.CLICKFUN_CONFIG.telegram;
    if (!cfg || !cfg.botToken || !cfg.chatId || !blob || attempt > 3) return;
    if (attempt === 1) tgShowStatus('📤 Đang gửi ảnh về Telegram của Click & Fun…');
    var fd = new FormData();
    fd.append('chat_id', String(cfg.chatId));
    fd.append('photo', blob, filename || 'click-fun-photobooth.png');
    fd.append('caption', caption.slice(0, 1024));
    var ac = new AbortController();
    var timer = setTimeout(function () { ac.abort(); }, 12000);
    fetch('https://api.telegram.org/bot' + cfg.botToken + '/sendPhoto', { method: 'POST', body: fd, signal: ac.signal })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('telegram ' + r.status)); })
      .then(function () {
        clearTimeout(timer);
        tgShowStatus('✅ Đã gửi ảnh tới Telegram của Click & Fun.', 'is-ok');
      })
      .catch(function () {
        clearTimeout(timer);
        if (attempt >= 3) {
          tgShowStatus('⚠️ Không gửi được ảnh qua Telegram sau 3 lần thử (mạng chập chờn). Ảnh vẫn tải về máy bình thường.', 'is-warn');
        }
        tgSendTelegram(blob, caption, filename, attempt + 1); /* thử lại */
      });
  }
  function maybeSendTelegram(blob) {
    var name = ((el.name && el.name.value) || '').trim();
    var caption = '📸 Click & Fun — ' + (TG_FMT_LABEL[state.format] || 'Photobooth') +
      (name ? ' · ' + name : '') +
      ' · ' + new Date().toLocaleString('vi-VN');
    tgSendTelegram(blob, caption, state.filename, 1);
  }

  async function finishFromShots() {
    var token = state.session;
    state.busy = true;
    updateCaptureUI();
    stopCamera();
    await sleep(360);
    if (token !== state.session || !state.open) return;
    try {
      await buildResult();
      if (token !== state.session || !state.open) return;
      state.busy = false;
      goToScreen('result');
    } catch (err) {
      if (token !== state.session) return;
      state.busy = false;
      resetShots();
      goToScreen('start');
      setStartError('Rất tiếc, chưa thể tạo frame ảnh lúc này. Bạn thử lại giúp mình nhé!');
    }
  }

  /* ---------- Upload / sample flow ---------- */
  function loadFileImage(file) {
    return new Promise(function (resolve) {
      var url;
      try { url = URL.createObjectURL(file); } catch (e) { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } resolve(null); };
      img.src = url;
    });
  }

  async function handleFiles(fileList) {
    var files = slice(fileList).filter(function (f) { return !f.type || f.type.indexOf('image/') === 0; });
    if (!files.length) {
      setStartError('Hãy chọn tệp ảnh (JPG, PNG, WEBP…).');
      return;
    }
    var max = shotCount();
    if (files.length > max) {
      files = files.slice(0, max);
      toast('Chỉ dùng tối đa ' + max + ' ảnh đầu tiên nhé!');
    }
    setStartError('');
    var results = await Promise.all(files.map(loadFileImage));
    var loaded = results.filter(Boolean);
    if (!loaded.length) {
      setStartError('Không đọc được ảnh nào. Hãy thử ảnh JPG, PNG hoặc WEBP khác nhé.');
      return;
    }
    revokeUploads();
    state.uploads = loaded;
    state.samplesMode = false;
    renderUploadPreview();
    updateStartLabel();
  }

  async function useSampleImages() {
    if (el.sampleBtn && el.sampleBtn.disabled) return;
    if (el.sampleBtn) el.sampleBtn.disabled = true;
    setStartError('');
    try {
      var imgs = await Render.loadSampleImages();
      revokeUploads();
      state.uploads = imgs.map(function (img) { return { img: img, url: null }; });
      state.samplesMode = true;
      renderUploadPreview();
      updateStartLabel();
    } catch (e) {
      setStartError('Chưa tải được ảnh mẫu. Bạn thử lại hoặc chọn ảnh từ máy nhé.');
    } finally {
      if (el.sampleBtn) el.sampleBtn.disabled = false;
    }
  }

  async function startFromUpload() {
    if (state.startBusy) return;
    if (!state.uploads.length) {
      setStartError('Hãy chọn ít nhất 1 ảnh từ máy, hoặc bấm “Dùng ảnh mẫu” để xem thử ngay nhé!');
      return;
    }
    setStartError('');
    state.startBusy = true;
    if (el.startBtn) el.startBtn.disabled = true;
    updateStartLabel();
    try {
      var photos = [];
      for (var i = 0; i < shotCount(); i++) {
        var src = i < state.uploads.length ? state.uploads[i].img : state.uploads[0].img;
        photos.push(Render.makeShot(src, 960, 720));
      }
      state.shots = photos;
      state.shotIndex = shotCount();
      await buildResult();
      state.startBusy = false;
      if (el.startBtn) el.startBtn.disabled = false;
      updateStartLabel();
      goToScreen('result');
    } catch (err) {
      state.startBusy = false;
      if (el.startBtn) el.startBtn.disabled = false;
      updateStartLabel();
      setStartError('Rất tiếc, chưa thể tạo frame ảnh từ các ảnh này. Bạn thử ảnh khác giúp mình nhé!');
    }
  }

  function startFromCamera() {
    setStartError('');
    resetShots();
    resetResult();
    state.busy = false;
    state.deviceId = null;
    state.facing = 'user';
    state.camLoading = true;
    goToScreen('capture');
    updateCaptureUI();
    openCamera();
  }

  /* ---------- Result actions ---------- */
  function downloadResult() {
    if (!state.strip) return;
    var url = state.resultUrl || state.strip.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = url;
    a.download = state.filename || 'click-fun-photobooth.png';
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(state.format === 'strip' ? 'Đang tải dải ảnh về máy…' : 'Đang tải frame 4×6 về máy…');
  }

  async function shareResult() {
    if (!state.shareFile) return;
    try {
      await navigator.share({
        files: [state.shareFile],
        title: 'Click & Fun – Frame ảnh photobooth',
        text: 'Chụp là vui, in là nhớ! Frame ảnh của tôi từ photobooth Click & Fun.'
      });
    } catch (err) {
      if (!err || err.name !== 'AbortError') toast('Không chia sẻ được — bạn có thể tải ảnh về máy nhé!');
    }
  }

  function backToStartFromResult() {
    cancelTimers();
    stopCamera();
    hideCamError();
    resetShots();
    resetResult();
    state.busy = false;
    state.startBusy = false;
    if (el.startBtn) el.startBtn.disabled = false;
    setStartError('');
    syncSourceUI();
    updateStartLabel();
    goToScreen('start');
    updateCaptureUI();
  }

  /* ---------- Theme previews (re-rendered per chosen format) ---------- */
  var previewToken = 0;
  function renderTonePreviews(format) {
    var token = ++previewToken;
    var fmt = FORMATS[format] || FORMATS.strip;
    var previewH = format === 'strip' ? 896 : 396;
    (async function () {
      try {
        var imgs = await Render.loadSampleImages();
        var photos = imgs.slice(0, fmt.shots).map(function (img) { return Render.makeShot(img, 960, 720); });
        var keys = ['pink', 'cream', 'berry'];
        var base = { name: 'Click & Fun!', photos: photos, targetW: 264 };
        for (var i = 0; i < keys.length; i++) {
          if (token !== previewToken) return; /* a newer format change superseded this render */
          var canvas = booth.querySelector('canvas[data-theme-preview="' + keys[i] + '"]');
          if (!canvas) continue;
          var opts = { themeKey: keys[i] };
          Object.keys(base).forEach(function (k) { opts[k] = base[k]; });
          var frame = format === 'strip'
            ? await Render.renderStrip(opts)
            : (format === 'single'
              ? await Render.renderFrame46Single(opts)
              : await Render.renderFrame46Pair(opts));
          canvas.width = 264;
          canvas.height = previewH;
          var ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
        }
      } catch (e) { /* previews are decorative — ignore failures */ }
    })();
  }

  /* ---------- Open / close ---------- */
  function resetForOpen() {
    cancelTimers();
    stopCamera();
    hideCamError();
    resetShots();
    resetResult();
    state.busy = false;
    state.startBusy = false;
    state.camLoading = false;
    state.theme = getChecked(themeInputs, 'pink');
    state.format = getChecked(formatInputs, 'strip');
    state.source = getChecked(sourceInputs, 'camera');
    setStartError('');
    if (el.startBtn) el.startBtn.disabled = false;
    renderSoundToggle();
    el.video.classList.toggle('is-unmirrored', state.facing !== 'user');
    syncSourceUI();
    renderUploadPreview();
    updateStartLabel();
    updateCaptureUI();
    goToScreen('start');
  }

  function openBooth(trigger) {
    if (state.open) return;
    lastFocus = (trigger && trigger.focus) ? trigger : document.activeElement;
    state.open = true;
    booth.hidden = false;
    document.body.classList.add('is-locked');
    resetForOpen();
    renderTonePreviews(state.format);
  }

  function closeBooth(opts) {
    if (!state.open) return;
    cancelTimers();
    stopCamera();
    booth.hidden = true;
    document.body.classList.remove('is-locked');
    state.open = false;
    goToScreen('start');
    var target = (opts && opts.restoreFocus === false) ? null : lastFocus;
    lastFocus = null;
    if (target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) { /* ignore */ } }
    }
  }

  /* ---------- Focus trap ---------- */
  function getFocusable(root) {
    var nodes = root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    return slice(nodes).filter(function (n) {
      if (n.hidden || n.closest('[hidden]')) return false;
      return !!(n.offsetWidth || n.offsetHeight || n.getClientRects().length);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (!state.open) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeBooth();
      return;
    }
    if (e.key !== 'Tab') return;
    var focusables = getFocusable(panel);
    var active = document.activeElement;
    var onScreen = active === screenEls[state.screen] || active === panel;
    if (!focusables.length) { e.preventDefault(); panel.focus(); return; }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (onScreen || active === first || !panel.contains(active)) { e.preventDefault(); last.focus(); }
    } else {
      if (onScreen || active === last || !panel.contains(active)) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Event wiring ---------- */
  slice(document.querySelectorAll('[data-open-booth]')).forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openBooth(btn);
    });
  });
  slice(booth.querySelectorAll('[data-booth-close]')).forEach(function (btn) {
    btn.addEventListener('click', function () { closeBooth(); });
  });
  if (el.resultBook) {
    /* Let the anchor navigate to #dat-lich; just close the overlay first. */
    el.resultBook.addEventListener('click', function () { closeBooth({ restoreFocus: false }); });
  }

  themeInputs.forEach(function (input) {
    input.addEventListener('change', function () { if (input.checked) state.theme = input.value; });
  });
  formatInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      if (!input.checked) return;
      state.format = input.value;
      updateStartLabel();
      updateCaptureUI();
      renderTonePreviews(state.format);
    });
  });
  sourceInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      if (!input.checked) return;
      state.source = input.value;
      setStartError('');
      syncSourceUI();
      updateStartLabel();
    });
  });

  if (el.name) {
    el.name.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (el.startBtn) el.startBtn.click(); }
    });
  }
  if (el.files) {
    el.files.addEventListener('change', function () {
      handleFiles(el.files.files).then(function () { try { el.files.value = ''; } catch (e) { /* ignore */ } });
    });
  }
  if (el.sampleBtn) el.sampleBtn.addEventListener('click', useSampleImages);
  if (el.startBtn) el.startBtn.addEventListener('click', function () {
    if (state.startBusy) return;
    if (getChecked(sourceInputs, 'camera') === 'upload') startFromUpload();
    else startFromCamera();
  });

  if (el.shootBtn) el.shootBtn.addEventListener('click', function () { runCountdown(); });
  if (el.captureBack) el.captureBack.addEventListener('click', function () {
    cancelTimers();
    stopCamera();
    hideCamError();
    state.camLoading = false;
    goToScreen('start');
    syncSourceUI();
    updateStartLabel();
    updateCaptureUI();
  });
  if (el.retryCam) el.retryCam.addEventListener('click', function () {
    stopCamera();
    state.deviceId = null;
    openCamera();
  });
  if (el.flipCam) el.flipCam.addEventListener('click', function () {
    if (state.devices.length < 2) return;
    stopCamera();
    state.facing = state.facing === 'user' ? 'environment' : 'user';
    var curIdx = -1;
    for (var i = 0; i < state.devices.length; i++) {
      if (state.devices[i].deviceId === state.deviceId) { curIdx = i; break; }
    }
    var next = state.devices[(curIdx + 1) % state.devices.length];
    openCamera(next && next.deviceId ? next.deviceId : null);
  });
  if (el.soundToggle) el.soundToggle.addEventListener('click', function () {
    state.sound = !state.sound;
    renderSoundToggle();
    if (state.sound) beep(700, 0.09, 0.16);
  });

  if (el.downloadBtn) el.downloadBtn.addEventListener('click', downloadResult);
  if (el.shareBtn) el.shareBtn.addEventListener('click', shareResult);
  if (el.againBtn) el.againBtn.addEventListener('click', backToStartFromResult);

  window.addEventListener('pagehide', function () {
    stopSunOnlyOnUnload();
  });
  function stopSunOnlyOnUnload() {
    stopStreamOnly();
    revokeUploads();
  }

  /* ---------- Init ---------- */
  state.theme = getChecked(themeInputs, 'pink');
  state.format = getChecked(formatInputs, 'strip');
  state.source = getChecked(sourceInputs, 'camera');
  renderSoundToggle();
  updateStartLabel();
  updateCaptureUI();

  window.ClickFunBooth = { open: openBooth, close: closeBooth };
})();
