/* ==========================================================================
   Click & Fun — main.js
   Site interactions: config binding, navigation, scroll effects, FAQ,
   package preselect, booking form validation + success modal.
   ========================================================================== */
(function () {
  'use strict';

  /* Cấu hình hiệu quả: config.js làm cơ sở, localStorage (admin) ghi đè */
  var STORAGE_KEY = 'clickfun_contact_cfg_v2';
  function loadEffectiveConfig() {
    var base = window.CLICKFUN_CONFIG || {};
    try {
      var stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      for (var k in stored) {
        if (Object.prototype.hasOwnProperty.call(stored, k)) base[k] = stored[k];
      }
    } catch (e) { /* ignore */ }
    return base;
  }
  var CFG = loadEffectiveConfig();
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function onlyDigits(v) { return String(v == null ? '' : v).replace(/\D/g, ''); }

  /* ======================================================================
     1. Brand config → contact links & text
     ====================================================================== */
  function applyConfig() {
    var hotline = CFG.hotline || '';
    var zalo = CFG.zalo || CFG.hotline || '';
    var email = CFG.email || '';

    $$('[data-config="hotline"]').forEach(function (n) { if (hotline) n.textContent = hotline; });
    $$('[data-config="email"]').forEach(function (n) { if (email) n.textContent = email; });

    $$('[data-config-link="tel"]').forEach(function (n) {
      if (hotline) n.setAttribute('href', 'tel:' + String(hotline).replace(/[^\d+]/g, ''));
    });
    $$('[data-config-link="zalo"]').forEach(function (n) {
      if (zalo) n.setAttribute('href', 'https://zalo.me/' + onlyDigits(zalo));
    });
    $$('[data-config-link="email"]').forEach(function (n) {
      if (email) n.setAttribute('href', 'mailto:' + email);
    });

    /* Address + map: sync text, Google Maps link & iframe; show note if empty */
    var address = String(CFG.address || '').trim();
    var mapsName = String(CFG.mapsName || '').trim();
    var coords = String(CFG.coords || '').trim();
    var mapQuery = mapsName || coords || address;
    var mapFrame = $('#map-frame');
    var mapCard = $('.map-card');
    var mapOpen = $('#map-open');
    var mapEmpty = $('#map-empty');
    if (mapQuery) {
      var q = encodeURIComponent(mapQuery);
      var mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + q;
      $$('[data-config-link="maps"]').forEach(function (n) { n.setAttribute('href', mapsUrl); });
      if (mapOpen) mapOpen.setAttribute('href', mapsUrl);
      if (mapFrame) mapFrame.src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
      if (mapEmpty) mapEmpty.hidden = true;
    } else {
      if (mapOpen) mapOpen.hidden = true;
      if (mapEmpty) mapEmpty.hidden = false;
      if (mapFrame) mapFrame.hidden = true;
      if (mapCard) mapCard.hidden = true;
    }
    $$('[data-config="address"]').forEach(function (n) { if (address) n.textContent = address; });

    /* Social links are hidden unless a URL is configured */
    $$('[data-social]').forEach(function (n) {
      var url = String(CFG[n.getAttribute('data-social')] || '').trim();
      if (url) {
        n.setAttribute('href', url);
        n.hidden = false;
      } else {
        n.hidden = true;
      }
    });

    /* Keep the JSON-LD snippet in sync with the configured contact info */
    try {
      var ld = document.querySelector('script[type="application/ld+json"]');
      if (ld) {
        var data = JSON.parse(ld.textContent);
        if (hotline) data.telephone = String(hotline).replace(/[^\d+]/g, '');
        if (email) data.email = email;
        if (zalo) data.sameAs = ['https://zalo.me/' + onlyDigits(zalo)];
        ld.textContent = JSON.stringify(data, null, 2);
      }
    } catch (e) { /* ignore malformed JSON-LD */ }
  }

  /* ======================================================================
     2. Toast
     ====================================================================== */
  var toastEl = $('#toast');
  var toastTimer = null;
  var toastHideTimer = null;

  function toast(msg, duration) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    void toastEl.offsetWidth; /* restart transition */
    toastEl.classList.add('is-show');
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
      toastHideTimer = setTimeout(function () { toastEl.hidden = true; }, 300);
    }, duration || 2800);
  }

  window.ClickFun = { toast: toast, config: CFG };

  /* ======================================================================
     3. Header, mobile navigation, scroll spy, back-to-top
     ====================================================================== */
  var header = $('#site-header');
  var nav = $('#primary-nav');
  var navToggle = $('.nav-toggle');
  var toTop = $('#to-top');
  var navLinks = $$('.nav__link');

  function setNav(open) {
    if (!header || !nav || !navToggle) return;
    header.classList.toggle('nav-open', open);
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }
  function closeNav() { setNav(false); }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
    $$('.nav__link, .nav__cta', nav).forEach(function (link) {
      link.addEventListener('click', function () { closeNav(); });
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (header && !header.contains(e.target)) closeNav();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeNav();
    });
  }

  var spySections = navLinks.map(function (a) {
    var href = a.getAttribute('href') || '';
    return href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
  }).filter(Boolean);

  function updateSpy(y) {
    if (!navLinks.length || !spySections.length) return;
    var pos = y + (header ? header.offsetHeight : 76) + Math.min(window.innerHeight * 0.22, 160);
    var current = '';
    spySections.forEach(function (sec) {
      var top = sec.getBoundingClientRect().top + y;
      if (top <= pos) current = '#' + sec.id;
    });
    var doc = document.documentElement;
    if (y > 0 && window.innerHeight + y >= doc.scrollHeight - 4) {
      current = '#' + spySections[spySections.length - 1].id;
    }
    navLinks.forEach(function (a) {
      var active = !!current && a.getAttribute('href') === current;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  var scrollTicking = false;
  function updateOnScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 6);
    if (toTop) toTop.classList.toggle('is-visible', y > 620);
    updateSpy(y);
  }
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateOnScroll();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (toTop) {
    toTop.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
      var brand = $('.brand');
      if (brand) { try { brand.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    });
  }

  /* ======================================================================
     4. Reveal on scroll
     ====================================================================== */
  var revealEls = $$('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealIO.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      revealEls.forEach(function (el) { revealIO.observe(el); });
      /* Safety net: never leave content hidden if the observer misses something */
      window.setTimeout(function () {
        revealEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.96 && r.bottom > 0) el.classList.add('is-visible');
        });
      }, 1200);
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* ======================================================================
     5. FAQ accordion (one open at a time)
     ====================================================================== */
  var faqItems = $$('.faq-item');
  faqItems.forEach(function (item) {
    var btn = $('.faq-item__q', item);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var wasOpen = item.classList.contains('is-open');
      faqItems.forEach(function (other) {
        other.classList.remove('is-open');
        var b = $('.faq-item__q', other);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ======================================================================
     6. Booking form
     ====================================================================== */
  var form = $('#booking-form');
  var fields = {
    name: { el: $('#bk-name'), err: $('#err-name') },
    phone: { el: $('#bk-phone'), err: $('#err-phone') },
    type: { el: $('#bk-type'), err: $('#err-type') },
    date: { el: $('#bk-date'), err: $('#err-date') },
    time: { el: $('#bk-time'), err: $('#err-time') },
    package: { el: $('#bk-package'), err: $('#err-package') },
    place: { el: $('#bk-place'), err: $('#err-place') },
    note: { el: $('#bk-note'), err: null }
  };
  var FIELD_ORDER = ['name', 'phone', 'type', 'date', 'time', 'package', 'place', 'note'];
  var PACKAGE_FALLBACK = {
    mini: 'Gói Mini – 2.500.000đ',
    simple: 'Gói Simple – 2.900.000đ',
    pro: 'Gói Pro – 3.700.000đ',
    luxury: 'Gói Luxury – 4.500.000đ',
    consult: 'Cần tư vấn thêm'
  };

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  if (fields.date.el) fields.date.el.setAttribute('min', todayStr());
  if (fields.note.el && !fields.note.err) {
    var noteWrap = fields.note.el.closest('.field');
    if (noteWrap) {
      var noteErr = document.createElement('p');
      noteErr.className = 'field__error';
      noteErr.id = 'err-note';
      noteErr.setAttribute('aria-live', 'polite');
      noteWrap.appendChild(noteErr);
      fields.note.err = noteErr;
      fields.note.el.setAttribute('aria-describedby', 'err-note');
    }
  }

  function validateField(key, rawValue) {
    var value = rawValue == null ? '' : String(rawValue);
    var v = value.trim();
    switch (key) {
      case 'name':
        if (!v) return 'Vui lòng nhập họ và tên.';
        if (v.length < 2) return 'Họ tên quá ngắn — vui lòng nhập đầy đủ hơn.';
        if (v.length > 80) return 'Họ tên tối đa 80 ký tự.';
        return '';
      case 'phone': {
        if (!v) return 'Vui lòng nhập số điện thoại / Zalo.';
        var d = v.replace(/[\s.\-()]/g, '');
        if (!/^(0|\+?84)\d{9}$/.test(d)) return 'Số điện thoại chưa hợp lệ (VD: 0912 345 678).';
        return '';
      }
      case 'type':
        return v ? '' : 'Vui lòng chọn loại sự kiện.';
      case 'date':
        if (!v) return 'Vui lòng chọn ngày sự kiện.';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Ngày sự kiện chưa hợp lệ.';
        if (v < todayStr()) return 'Ngày sự kiện không được ở quá khứ.';
        return '';
      case 'time':
        if (!v) return '';
        return /^\d{2}:\d{2}/.test(v) ? '' : 'Giờ bắt đầu chưa hợp lệ.';
      case 'package':
        return v ? '' : 'Vui lòng chọn gói dịch vụ.';
      case 'place':
        if (!v) return 'Vui lòng nhập địa điểm tổ chức.';
        if (v.length < 4) return 'Địa điểm quá ngắn — vui lòng ghi rõ hơn.';
        return '';
      case 'note':
        return value.length > 500 ? 'Ghi chú tối đa 500 ký tự.' : '';
      default:
        return '';
    }
  }

  function setFieldError(key, msg) {
    var f = fields[key];
    if (!f || !f.el) return;
    var wrap = f.el.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', !!msg);
    if (f.err) f.err.textContent = msg || '';
    if (msg) f.el.setAttribute('aria-invalid', 'true');
    else f.el.removeAttribute('aria-invalid');
  }

  function checkField(key) {
    var f = fields[key];
    if (!f || !f.el) return '';
    var msg = validateField(key, f.el.value);
    setFieldError(key, msg);
    return msg;
  }

  FIELD_ORDER.forEach(function (key) {
    var f = fields[key];
    if (!f || !f.el) return;
    var liveEvent = f.el.tagName === 'SELECT' ? 'change' : 'input';
    f.el.addEventListener(liveEvent, function () {
      var wrap = f.el.closest('.field');
      if (wrap && wrap.classList.contains('has-error')) checkField(key);
    });
    if (f.el.tagName !== 'SELECT') {
      f.el.addEventListener('blur', function () {
        if (f.el.value.trim() !== '') checkField(key);
      });
    }
  });

  /* Price cards → preselect package in the booking form */
  var pkgSelect = fields.package.el;
  $$('[data-select-package]').forEach(function (link) {
    link.addEventListener('click', function () {
      var value = link.getAttribute('data-select-package');
      if (!pkgSelect || !value) return;
      pkgSelect.value = value;
      setFieldError('package', '');
      if (!reduceMotion && pkgSelect.animate) {
        try {
          pkgSelect.animate([
            { boxShadow: '0 0 0 0 rgba(242, 95, 169, .55)', borderColor: '#F25FA9' },
            { boxShadow: '0 0 0 10px rgba(242, 95, 169, 0)', borderColor: '#F25FA9' }
          ], { duration: 900, easing: 'ease-out' });
        } catch (e) { /* ignore */ }
      }
    });
  });

  function formatVnDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear() + ' (' + days[d.getDay()] + ')';
  }

  function buildBookingSummary() {
    var name = fields.name.el.value.trim().replace(/\s+/g, ' ');
    var phone = fields.phone.el.value.trim();
    var type = fields.type.el.value;
    var date = fields.date.el.value;
    var time = fields.time.el.value;
    var pkgSel = fields.package.el;
    var pkg = '';
    try {
      if (pkgSel.selectedOptions && pkgSel.selectedOptions[0]) pkg = pkgSel.selectedOptions[0].textContent.trim();
    } catch (e) { /* ignore */ }
    if (!pkg) pkg = PACKAGE_FALLBACK[pkgSel.value] || pkgSel.value;
    var place = fields.place.el.value.trim();
    var note = fields.note.el.value.trim();

    var lines = [];
    lines.push('YÊU CẦU ĐẶT LỊCH PHOTOBOOTH – CLICK & FUN');
    lines.push('• Họ tên: ' + name);
    lines.push('• Điện thoại / Zalo: ' + phone);
    lines.push('• Loại sự kiện: ' + type);
    lines.push('• Ngày sự kiện: ' + formatVnDate(date) + (time ? ' – ' + time : ''));
    lines.push('• Gói dịch vụ: ' + pkg);
    lines.push('• Địa điểm: ' + place);
    if (note) lines.push('• Ghi chú: ' + note);
    lines.push('(Gửi từ website Click & Fun)');
    return lines.join('\n');
  }

  /* ---------- Success modal ---------- */
  var modal = $('#booking-modal');
  var modalCard = modal ? $('.modal__card', modal) : null;
  var summaryEl = $('#booking-summary');
  var lastSummary = '';
  var lastModalFocus = null;

  function openBookingModal(text) {
    if (!modal) return;
    lastSummary = text;
    if (summaryEl) summaryEl.textContent = text;
    lastModalFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (modalCard) {
      try { modalCard.focus({ preventScroll: true }); } catch (e) { try { modalCard.focus(); } catch (e2) { /* ignore */ } }
    }
  }

  function closeBookingModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    var booth = $('#booth');
    if (!booth || booth.hidden) document.body.classList.remove('is-locked');
    var target = lastModalFocus;
    lastModalFocus = null;
    if (target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      FIELD_ORDER.forEach(function (key) {
        var msg = checkField(key);
        if (msg && !firstInvalid) firstInvalid = fields[key].el;
      });
      if (firstInvalid) {
        try { firstInvalid.focus({ preventScroll: true }); } catch (e) { firstInvalid.focus(); }
        var rect = firstInvalid.getBoundingClientRect();
        if (rect.top < 96 || rect.bottom > window.innerHeight - 24) {
          var top = rect.top + (window.pageYOffset || 0) - 150;
          try { window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e2) { window.scrollTo(0, top); }
        }
        toast('Vui lòng kiểm tra các trường được đánh dấu nhé!');
        return;
      }
      openBookingModal(buildBookingSummary());
    });
  }

  $$('[data-booking-close]').forEach(function (btn) {
    btn.addEventListener('click', closeBookingModal);
  });

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, ta.value.length); } catch (e) { /* ignore */ }
      ok = document.execCommand('copy');
    } catch (e2) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  var copyBtn = $('#copy-booking');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      copyText(lastSummary).then(function (ok) {
        toast(ok ? 'Đã sao chép nội dung yêu cầu!' : 'Không sao chép tự động được — bạn hãy bôi đen nội dung và sao chép nhé.');
      });
    });
  }

  var sendZalo = $('#send-zalo');
  if (sendZalo) {
    sendZalo.addEventListener('click', function () {
      /* Mở Zalo trong tab mới (anchor đã có target="_blank") và sao chép nội dung để dán. */
      copyText(lastSummary).then(function (ok) {
        toast(ok ? 'Đã mở Zalo và sao chép nội dung — chỉ cần dán vào cuộc trò chuyện nhé!' : 'Cửa sổ Zalo đang mở — bạn hãy sao chép nội dung bên trên nhé!');
      });
    });
  }

  var sendEmail = $('#send-email');
  if (sendEmail) {
    sendEmail.addEventListener('click', function (e) {
      e.preventDefault();
      var email = CFG.email || '';
      if (!email) {
        toast('Chưa cấu hình email. Vui lòng sửa trong trang admin hoặc assets/js/config.js.');
        return;
      }
      var subject = encodeURIComponent('Yêu cầu đặt lịch photobooth – Click & Fun');
      var body = encodeURIComponent(lastSummary || '');
      var href = 'mailto:' + email + '?subject=' + subject + '&body=' + body;
      sendEmail.setAttribute('href', href);
      try { window.location.href = href; } catch (err) {
        toast('Không mở được trình email. Bạn hãy sao chép nội dung và gửi thủ công.');
      }
    });
  }

  /* Nút "Sao chép địa chỉ" ở mục Địa điểm */
  var mapCopy = $('#map-copy');
  if (mapCopy) {
    mapCopy.addEventListener('click', function () {
      var text = String(CFG.address || '').trim();
      if (!text) {
        toast('Chưa có địa chỉ — bạn nhắn Zalo cho Click & Fun nhé!');
        return;
      }
      copyText(text).then(function (ok) {
        toast(ok ? 'Đã sao chép địa chỉ!' : 'Không sao chép tự động được — bạn hãy bôi đen địa chỉ và sao chép nhé.');
      });
    });
  }

  /* ---------- Modal keyboard handling (Esc + focus trap) ---------- */
  document.addEventListener('keydown', function (e) {
    if (!modal || modal.hidden) return;
    if (e.defaultPrevented) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeBookingModal();
      return;
    }
    if (e.key !== 'Tab' || !modalCard) return;
    var focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', modalCard).filter(function (n) {
      return !n.hidden && !n.closest('[hidden]') && !!(n.offsetWidth || n.offsetHeight || n.getClientRects().length);
    });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === modalCard || !modalCard.contains(active)) { e.preventDefault(); last.focus(); }
    } else {
      if (active === last || active === modalCard || !modalCard.contains(active)) { e.preventDefault(); first.focus(); }
    }
  });

  /* Exposé để trang admin lưu cấu hình (ghi vào localStorage, reload trang) */
  window.ClickFun.saveContactCfg = function (obj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj || {}));
      location.reload();
    } catch (e) { toast('Không lưu được vào trình duyệt.'); }
  };

  /* ======================================================================
     7. Boot
     ====================================================================== */
  applyConfig();

  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  updateOnScroll();
})();


