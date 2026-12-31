(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // date and time in New Delhi
  var clock = document.getElementById('today');
  function tick() {
    if (!clock) return;
    try {
      var d = new Date();
      clock.textContent = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }) + ', ' +
        d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).toLowerCase() + ' IST';
    } catch (e) {}
  }
  tick(); setInterval(tick, 30000);

  // a hairline under the header once the page moves
  var head = document.getElementById('head');
  var lastY = window.scrollY;
  function onScroll() {
    if (!head) return;
    var y = window.scrollY, menuOpen = document.getElementById('overlay') && !document.getElementById('overlay').hidden;
    head.classList.toggle('solid', y > 8);
    if (!menuOpen && window.innerWidth >= 900 && y > 160 && y > lastY + 4) head.classList.add('away');
    else if (y < lastY - 4 || y <= 160) head.classList.remove('away');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.addEventListener('focusin', function (e) { if (head && head.contains(e.target)) head.classList.remove('away'); });

  // long pages: a thin reading line under the top edge, and a way back up
  var main = document.querySelector('main');
  if (main && document.documentElement.scrollHeight > window.innerHeight * 4) {
    var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    var up = document.createElement('a'); up.className = 'to-top'; up.href = '#top'; up.setAttribute('aria-label', 'Back to top'); up.innerHTML = '<span aria-hidden="true">\u2191</span>';
    up.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); var f = document.querySelector('.mark'); if (f) f.focus({ preventScroll: true }); });
    document.body.appendChild(bar); (document.querySelector('footer') || document.body).appendChild(up);
    var ticking = false, lastY = 0;
    var paint = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var r = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = 'scaleX(' + r + ')';
      var y = window.scrollY; if (Math.abs(y - lastY) > 6 || y >= max - 40) { up.classList.toggle('show', y > window.innerHeight * 1.5 && (y < lastY || y >= max - 40)); lastY = y; }   // it shows when you turn back up, or at the end, so it never sits on the words you are reading
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint); paint();
  }

  // minutes to read, from the words on the page
  document.querySelectorAll('[data-readtime]').forEach(function (el) {
    var count = function (n) { return n ? (n.innerText || '').split(/\s+/).length : 0; };
    var words = count(main) - count(document.querySelector('main .join'));
    var m = Math.max(1, Math.round(words / 220));
    el.textContent = m + ' min read'; el.hidden = false;
  });

  // a page left open over midnight on 31 December shows the opened door when someone comes back to it
  document.addEventListener('visibilitychange', function () { if (!document.hidden && document.querySelector('template[data-day]') && Date.now() >= Date.UTC(2026, 11, 31, 16, 0)) location.reload(); });

  // phone menu
  var overlay = document.getElementById('overlay');
  var openBtn = document.getElementById('menu-open');
  var closeBtn = document.getElementById('menu-close');
  var behind = document.querySelector('main'); // while the menu is open the page behind it can't be reached, by Tab or by a screen reader
  var opened = 0;
  function closeMenu(refocus) { overlay.hidden = true; if (behind) behind.inert = false; if (head) head.inert = false; document.documentElement.classList.remove('menu-on'); openBtn.setAttribute('aria-expanded', 'false'); if (refocus) openBtn.focus({ preventScroll: true }); }
  if (overlay && openBtn && closeBtn) {
    openBtn.addEventListener('click', function () { opened = Date.now(); try { history.pushState({ menu: 1 }, ''); } catch (e) { /* fine */ } overlay.hidden = false; if (behind) behind.inert = true; if (head) head.inert = true; overlay.scrollTop = 0; document.documentElement.classList.add('menu-on'); openBtn.setAttribute('aria-expanded', 'true'); closeBtn.focus({ preventScroll: true }); });
    // the phone's own Back closes the menu, and a quick double tap doesn't open it and shut it again
    var shut = function () { if (history.state && history.state.menu) history.back(); else closeMenu(true); };
    closeBtn.addEventListener('click', function () { if (Date.now() - opened > 400) shut(); });
    window.addEventListener('popstate', function () { if (!overlay.hidden) closeMenu(true); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && !overlay.hidden) closeMenu(false); });
    overlay.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a) return; closeMenu(false); if (history.state && history.state.menu && !e.metaKey && !e.ctrlKey) { e.preventDefault(); location.replace(a.href); } }); // the page takes the menu's place, so one Back is enough
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) shut(); });
  }

  // the one motion: content fades up gently as it arrives
  // the first question on a phone: counted once, so we can see whether it keeps people
  var who = document.querySelector('.hf-who');
  if (who) who.addEventListener('toggle', function () { if (who.open && !who.dataset.seen) { who.dataset.seen = 1; if (window.posthog && window.posthog.capture) window.posthog.capture('home_who_made_it'); } });
  if (!still && 'IntersectionObserver' in window) {
    var items = document.querySelectorAll('.tile, .shop-row, .pbrand, .brand-list li, .pillar, .facts li, .brand-card, .cases li, .principles li, .part, .episode, .stepper li, .gallery .photo');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }

  // icons draw themselves, dot graphics fill, figures count up, once, as they arrive
  if (!still && 'IntersectionObserver' in window) {
    document.querySelectorAll('.ico').forEach(function (svg) {
      svg.querySelectorAll('path,rect,circle,line,polyline,ellipse').forEach(function (el) { el.setAttribute('pathLength', '1'); });
      svg.classList.add('draw');
    });
    document.querySelectorAll('.fact-viz').forEach(function (v) {
      v.querySelectorAll('.on').forEach(function (d, i) { d.style.setProperty('--k', i); });
      v.classList.add('ready');
    });
    var mo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; mo.unobserve(el);
        el.querySelectorAll('.ico').forEach(function (s) { s.classList.add('in'); });
        var v = el.querySelector('.fact-viz'); if (v) v.classList.add('go');
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.tile, .pillar, .facts li').forEach(function (el) { mo.observe(el); });
  }

  // cursor: dot and ring follow the mouse, a soft light trails it, the background mark drifts against it,
  // cards lean a little and buttons pull towards the pointer. Mouse and trackpad only, never with reduced motion.
  if (!still && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    var dot = document.createElement('div'), ring = document.createElement('div'), light = document.createElement('div');
    dot.className = 'cursor-dot'; ring.className = 'cursor-ring'; light.className = 'cursor-light';
    [light, ring, dot].forEach(function (el) { el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); });
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lx = mx, ly = my;
    var mark = document.querySelector('.amb-mark');
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; document.documentElement.classList.add('has-cursor'); }, { passive: true });
    document.addEventListener('mouseleave', function () { document.documentElement.classList.remove('has-cursor'); });
    (function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2; lx += (mx - lx) * 0.06; ly += (my - ly) * 0.06;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      light.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
      if (mark) mark.style.translate = ((innerWidth / 2 - lx) * 0.03) + 'px ' + ((innerHeight / 2 - ly) * 0.03) + 'px';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, input, textarea, select, label').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('hover'); });
    });
    document.querySelectorAll('.tile, .brand-card, .brand-list li, .product, .pillar').forEach(function (el) {
      el.classList.add('tilt');
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg) translateY(-2px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
    document.querySelectorAll('.pill').forEach(function (el) {
      el.classList.add('magnet');
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.15) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  // phones: a ripple where you tap, the warm light follows your finger, the background mark drifts as you scroll
  if (!still && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    var tlight = document.createElement('div'); tlight.className = 'touch-light'; tlight.setAttribute('aria-hidden', 'true'); document.body.appendChild(tlight);
    var tmark = document.querySelector('.amb-mark');
    addEventListener('touchstart', function (e) {
      var t = e.touches[0]; if (!t) return;
      tlight.style.transform = 'translate(' + t.clientX + 'px,' + t.clientY + 'px)'; tlight.classList.add('on');
    }, { passive: true });
    addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) tlight.style.transform = 'translate(' + t.clientX + 'px,' + t.clientY + 'px)'; }, { passive: true });
    addEventListener('touchend', function () { setTimeout(function () { tlight.classList.remove('on'); }, 900); }, { passive: true });
    if (tmark) addEventListener('scroll', function () { tmark.style.translate = '0 ' + (-scrollY * 0.06) + 'px'; tmark.style.rotate = (scrollY * 0.01) + 'deg'; }, { passive: true });
  }

  // chapter bar shows where you are
  var links = document.querySelectorAll('.ln-links a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        if (map[en.target.id]) map[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  // copy buttons
  var toast = document.getElementById('toast'), tid;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tid); tid = setTimeout(function () { toast.classList.remove('show'); }, 2000); }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
        b.textContent = 'Copied'; say('Copied ' + v); setTimeout(function () { b.textContent = 'Copy'; }, 1600);
      }, function () { say('Select the text to copy it'); });
    });
  });

  // characters left in long answers
  document.querySelectorAll('textarea[maxlength]').forEach(function (t) {
    var max = +t.getAttribute('maxlength');
    var c = document.createElement('span'); c.className = 'count'; c.setAttribute('aria-hidden', 'true');
    t.insertAdjacentElement('afterend', c);
    function upd() { var n = max - t.value.length; c.textContent = document.documentElement.lang === 'hi' ? n + ' अक्षर बाक़ी' : n + ' characters left'; c.classList.toggle('low', n < max * 0.1); }
    t.addEventListener('input', upd); t.addEventListener('filled', upd); upd(); new MutationObserver(upd).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  });

  // photographs fade in once loaded
  document.querySelectorAll('img[loading="lazy"]').forEach(function (im) {
    if (im.complete) return;
    im.classList.add('pending');
    var done = function () { im.classList.remove('pending'); };
    im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true });
  });

  // practices filter on the shop page
  var chips = document.querySelectorAll('.pfilter .chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var a = c.getAttribute('data-area');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      document.querySelectorAll('.plist li').forEach(function (li) {
        var d = li.getAttribute('data-area');
        li.hidden = !(a === 'all' || d === a || d === 'all');
      });
    });
  });

  // "New" on episodes out in the last 30 days
  document.querySelectorAll('[data-released]').forEach(function (el) {
    var d = new Date(el.getAttribute('data-released'));
    if (!isNaN(d) && (Date.now() - d) / 864e5 < 30) el.insertAdjacentHTML('beforeend', ' <span class="new">New</span>');
  });

  // every form on the site is emailed to the Zeroing inbox through FormSubmit
  var DONE = {
    join: 'Thank you. Your application is in. A person reads all of it, and we write back within 14 days.',
    guest: 'Thank you. We will look into their work and reach out ourselves.',
    contact: 'Thank you. Your message is in and we will reply by email.',
    details: 'Thank you. Your answer is saved, and it may become a lead for our research.',
    newsletter: 'Thank you. The letter comes on Wednesdays.',
    practices: 'Thank you. We will read it, check with you, and add it to the list.',
    vote: 'Thank you. Your vote is counted. We post the result on The Other Details Instagram.',
    translate: 'Thank you. We will email you the first subtitles to read.'
  };
  // Form analytics in PostHog: which form, on which page, and how it ended. Never the answers, names or emails.
  var track = function (event, form, extra) {
    try {
      if (!window.posthog || !posthog.capture) return;
      var props = { form: form.dataset.form, page: location.pathname };
      for (var k in extra || {}) props[k] = extra[k];
      posthog.capture(event, props);
    } catch (err) { /* analytics must never break a form */ }
  };
  // Named clicks (e.g. the Boot APK download on Get Boot): the event name and page only, never who clicked.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]');
    if (!a) return;
    try {
      if (!window.posthog || !posthog.capture) return;
      var props = { page: location.pathname };
      if (a.dataset.trackKind) props.kind = a.dataset.trackKind;
      posthog.capture(a.dataset.track, props);
    } catch (err) { /* analytics must never break a link */ }
  }, true);
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var status = form.querySelector('.status');
    var button = form.querySelector('button[type="submit"]');
    var started = false;
    form.addEventListener('input', function () { if (!button.disabled) status.textContent = ''; }); // the note goes once they start to fix it
    form.addEventListener('focusin', function () { if (!started) { started = true; track('form_started', form); } });
    if (form.dataset.form === 'join') { // a longer form: what they write is kept on this device until it is sent
      var KEY = 'zeroing:apply', note = document.getElementById('j-kept'), fields = Array.prototype.filter.call(form.elements, function (el) { return el.name && el.name !== 'company_website' && el.name !== 'consent'; });
      form.kept = function (v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); if (note) note.hidden = !v; } catch (err) { /* nothing is kept */ } };
      var fill = function (v) { fields.forEach(function (el) { if (v && typeof v[el.name] === 'string' && v[el.name] && !el.value) { el.value = v[el.name]; var on = document.getElementById('j-on-' + el.name); if (on) on.checked = true; el.dispatchEvent(new Event('input')); var d = el.closest('details'); if (d) d.open = true; } }); };
      try { var was = JSON.parse(localStorage.getItem(KEY) || 'null'); if (was) { fill(was); if (note) note.hidden = false; } var mine = JSON.parse(sessionStorage.getItem('zeroing:mine') || 'null'); if (mine) { sessionStorage.removeItem('zeroing:mine'); fill(mine); } } catch (err) { /* an empty form */ }
      form.addEventListener('input', function () { var v = {}; fields.forEach(function (el) { if (el.value) v[el.name] = el.value; }); form.kept(Object.keys(v).length ? v : null); });
      form.querySelectorAll('.pick > .choice input').forEach(function (c) { c.addEventListener('change', function () { var t = c.closest('.pick').querySelector('textarea'); if (c.checked) t.focus(); else if (t.value) { t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); } }); });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Array.prototype.find.call(form.elements, function (el) { return el.willValidate && !el.checkValidity(); });
      if (!bad && form.dataset.form === 'join' && !form.elements.instagram.value.trim() && !form.elements.website.value.trim()) {
        status.textContent = 'Add your Instagram or your website, so we can look.'; form.elements.instagram.focus(); track('form_blocked', form, { field: 'instagram_or_website' }); return;
      }
      if (bad) {
        var shut = bad.closest('details:not([open])'); if (shut) shut.open = true;
        status.textContent = bad.type === 'radio' ? 'Pick one of the questions.' : bad.type === 'checkbox' ? (bad.name === 'declaration' ? 'Tick the box to confirm your details are true.' : 'Tick the consent box so we can store your details.') :
          bad.type === 'email' ? 'Enter an email address like name@example.com.' :
          bad.type === 'tel' && bad.value ? 'Check your phone number. Indian numbers have 10 digits.' :
          bad.name === 'year' && bad.value ? 'Write the year in four numbers, like 2023.' :
          'Fill in ' + ((form.querySelector('label[for="' + bad.id + '"]') || {}).textContent || 'every required field').trim().toLowerCase() + '.';
        bad.focus();
        track('form_blocked', form, { field: bad.name || bad.type });
        return;
      }
      var data = { form: form.dataset.form };
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var consent = form.querySelector('input[name="consent"]');
      var said = form.querySelector('[data-consent]'); // the letter: pressing the button is the yes, and one email checks it
      data.consent = !!(said || (consent && consent.checked));
      var label = consent && form.querySelector('label[for="' + consent.id + '"]');
      data.consent_text = (said || label || {}).textContent ? (said || label).textContent.trim() : '';
      button.disabled = true;
      status.textContent = 'Sending.';
      var viaMail = function () {
        var mail = {}; Object.keys(data).forEach(function (k) { if (k !== 'company_website') mail[k] = data[k]; });
        mail._subject = 'Zeroing website: ' + data.form; mail._template = 'table'; mail._captcha = 'false';
        if (data.email) mail._replyto = data.email;
        return fetch('https://formsubmit.co/ajax/zeroingindia@gmail.com', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(mail) })
          .then(function (r) { return r.json(); }).then(function (j) { return { ok: j && (j.success === true || j.success === 'true') }; });
      };
      if (data.company_website) { status.textContent = DONE[form.dataset.form] || 'Thank you.'; button.disabled = false; return; }
      // the letter: the engine sends one email to confirm. If it can't, the request reaches our inbox like any other form
      var byHand = function () { return viaMail().then(function (r) { if (r.ok) r.say = 'Our mail is busy right now. We have your request and will write to you.'; return r; }); };
      var viaEngine = function () {
        return fetch('https://zeroing-boot.zeroingindia.workers.dev/api/letter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: data.email, agree: data.consent }) })
          .then(function (r) { return r.json(); }).then(function (j) { if (j.asked) return { ok: true, say: j.say }; if (j.error && !j.off) return { ok: false, error: j.error }; return byHand(); }, byHand);
      };
      // a brand's application goes to the desk, where a person reads it, and to the inbox as well. One of the two is enough
      var viaDesk = function () {
        var b = { own: true, agree: data.consent, brand: data.brand, url: data.website || '', social: data.instagram || '' };
        ['email', 'phone', 'makes', 'pages', 'usp', 'hands', 'people', 'culture', 'earth', 'design', 'other', 'proof', 'next', 'founder', 'city', 'year', 'why', 'door'].forEach(function (k) { b[k] = data[k] || ''; });
        var desk = fetch('https://zeroing-boot.zeroingindia.workers.dev/api/suggest', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
          .then(function (r) { return r.json(); }).then(function (j) { return { ok: !!j.saved, error: j.error }; }, function () { return { ok: false }; });
        var mail = viaMail().then(null, function () { return { ok: false }; });
        return Promise.all([desk, mail]).then(function (r) { return r[0].ok || r[1].ok ? { ok: true } : r[0]; });
      };
      // GitHub Pages has no form server, so entries go straight to the inbox by email
      (data.form === 'newsletter' ? viaEngine() : data.form === 'join' ? viaDesk() : viaMail())
        .then(function (res) {
          if (res.ok) { form.reset(); if (form.kept) form.kept(null); status.textContent = res.say || DONE[form.dataset.form] || 'Thank you. It is in.'; track('form_submitted', form); }
          else { status.textContent = res.error || 'That did not go through. Try again, or email contact@zeroingnow.com.'; track('form_failed', form, { reason: 'rejected' }); }
        })
        .catch(function () { track('form_failed', form, { reason: 'network' }); status.textContent = 'That did not go through. Check your connection and try again, or email contact@zeroingnow.com.'; })
        .then(function () { button.disabled = false; });
    });
  });
})();

