(function () {
  var hdr = document.getElementById('hdr');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var fab = document.querySelector('.fab');

  window.addEventListener('scroll', function () {
    hdr.classList.toggle('scrolled', window.scrollY > 10);
    if (fab) fab.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  var dds = document.querySelectorAll('.dd');
  dds.forEach(function (dd) {
    var btn = dd.querySelector('.dd-btn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var wasOpen = dd.classList.contains('open');
      dds.forEach(function (d) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function () {
    dds.forEach(function (d) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      dds.forEach(function (d) { d.classList.remove('open'); });
      nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
    }
  });

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll progress
  var prog = document.getElementById('prog');
  if (prog) window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
  }, { passive: true });

  // rotating headline word
  var rot = document.getElementById('rot');
  if (rot && !reduce) {
    var words = rot.getAttribute('data-words').split(','), wi = 0;
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () {
        wi = (wi + 1) % words.length; rot.textContent = words[wi];
        rot.classList.remove('out'); rot.classList.add('pre');
        void rot.offsetWidth; rot.classList.remove('pre');
      }, 360);
    }, 2400);
  }

  // plan builder wizard
  var wz = document.getElementById('wizard');
  if (wz) {
    var steps = wz.querySelectorAll('.wstep'), bar = wz.querySelector('.wbar span'), cur = 0;
    var go = function (n) {
      cur = n;
      steps.forEach(function (s, i) { s.classList.toggle('on', i === n); });
      bar.style.width = ((n + 1) / steps.length * 100) + '%';
      if (n === 2) {
        document.getElementById('w-sum').textContent = document.getElementById('w-fac').value + ' · ' + document.getElementById('w-freq').value;
      }
    };
    wz.querySelectorAll('.wopt').forEach(function (b) {
      b.addEventListener('click', function () {
        document.getElementById(b.getAttribute('data-field')).value = b.getAttribute('data-val');
        b.parentNode.querySelectorAll('.wopt').forEach(function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
        setTimeout(function () { go(cur + 1); }, 220);
      });
    });
    wz.querySelectorAll('.wback').forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });
  }

  // service tabs
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var n = t.getAttribute('data-tab');
      tabs.forEach(function (x) { var on = x === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === n); });
    });
  });

  // before / after
  var ba = document.getElementById('ba'), rng = document.getElementById('ba-range');
  if (ba && rng) {
    var set = function (v) { ba.style.setProperty('--pos', v + '%'); };
    rng.addEventListener('input', function () { set(rng.value); });
    if (!reduce && 'IntersectionObserver' in window) {
      var seen = false;
      new IntersectionObserver(function (es, ob) {
        if (!es[0].isIntersecting || seen) return; seen = true; ob.disconnect();
        var t0 = null, dur = 2400;
        var tick = function (ts) {
          if (!t0) t0 = ts; var k = Math.min((ts - t0) / dur, 1);
          var v = 50 + 34 * Math.sin(k * Math.PI * 2) * (1 - k * 0.3);
          if (k >= 1) v = 50; set(v); rng.value = v;
          if (k < 1) requestAnimationFrame(tick);
        };
        setTimeout(function () { requestAnimationFrame(tick); }, 500);
      }, { threshold: 0.5 }).observe(ba);
    }
  }

  // timeline line + pointer glow
  if ('IntersectionObserver' in window) {
    document.querySelectorAll('.steps').forEach(function (s) {
      new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { s.classList.add('line'); ob.disconnect(); } }, { threshold: 0.4 }).observe(s);
    });
  }
  document.querySelectorAll('.card,.tile').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();

(function () {
  var car = document.getElementById('car'); if (!car) return;
  var track = car.querySelector('.car-track'), slides = car.querySelectorAll('.car-slide'), dots = car.querySelectorAll('.car-dot');
  var i = 0, timer = null, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(n) {
    i = (n + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
  }
  function start() { if (reduce) return; stop(); timer = setInterval(function () { go(i + 1); }, 4500); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  car.querySelector('.car-prev').addEventListener('click', function () { go(i - 1); start(); });
  car.querySelector('.car-next').addEventListener('click', function () { go(i + 1); start(); });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); start(); }); });
  car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', start);
  var x0 = null;
  car.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  car.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); start(); } x0 = null; }, { passive: true });
  start();
})();

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ba').forEach(function (ba, idx) {
    var rng = ba.querySelector('.ba-range'); if (!rng || ba.id === 'ba') return;
    var set = function (v) { ba.style.setProperty('--pos', v + '%'); };
    rng.addEventListener('input', function () { set(rng.value); });
    if (reduce || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return; ob.disconnect();
      var t0 = null, dur = 2400;
      var tick = function (ts) {
        if (!t0) t0 = ts; var k = Math.min((ts - t0) / dur, 1);
        var v = k >= 1 ? 50 : 50 + 34 * Math.sin(k * Math.PI * 2) * (1 - k * 0.3);
        set(v); rng.value = v; if (k < 1) requestAnimationFrame(tick);
      };
      setTimeout(function () { requestAnimationFrame(tick); }, 400 + idx * 500);
    }, { threshold: 0.4 }).observe(ba);
  });
})();

/* ================= v4 ================= */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INV = window.INV || { services: [], pages: {} };
  INV.href = function (slug) { return window.__PREVIEW ? '#' + (slug === 'index' ? 'home' : slug) : slug + '.html'; };

  /* page change curtain */
  var pt = document.getElementById('pt'), ptl = document.getElementById('pt-label');
  window.INVpt = function (label, cb) {
    if (!pt || reduce) { if (cb) cb(); return; }
    ptl.textContent = label || 'Invicta Facility Services';
    pt.classList.add('show'); setTimeout(function () { if (cb) cb(); }, 420);
  };
  window.INVptEnd = function () {
    setTimeout(function () { if (pt) pt.classList.remove('show'); document.documentElement.classList.remove('pt-in'); }, 380);
  };
  try { var pl = sessionStorage.getItem('inv-pt'); if (pl && ptl) { ptl.textContent = pl; } sessionStorage.removeItem('inv-pt'); } catch (e) {}
  window.INVptEnd();
  window.addEventListener('pageshow', function (e) { if (e.persisted && pt) { pt.classList.remove('show'); } });
  document.addEventListener('click', function (e) {
    if (window.__PREVIEW || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null; if (!a || a.target === '_blank') return;
    var h = a.getAttribute('href'), m = /^([\w-]+)\.html(#.*)?$/.exec(h); if (!m) return;
    var cur = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
    if (m[1] === cur && m[2]) return;
    e.preventDefault(); var label = INV.pages[m[1]] || '';
    window.INVpt(label, function () { try { sessionStorage.setItem('inv-pt', label); } catch (_) {} location.href = h; });
  });

  /* 3D tilt on cards */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'translateY(-6px) rotateX(' + (-y * 9).toFixed(2) + 'deg) rotateY(' + (x * 11).toFixed(2) + 'deg)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }

  /* 3D building follows scroll */
  var scene = document.getElementById('scene3d'), world = document.getElementById('world');
  if (scene && world && !reduce) {
    var tick = false;
    var upd = function () {
      tick = false; var r = scene.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      world.style.setProperty('--ry', (-70 + p * 250).toFixed(1) + 'deg');
      world.style.setProperty('--ty', ((0.5 - p) * 60).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* service-area map */
  var am = document.getElementById('am'), svg = document.getElementById('amap');
  if (am && svg) {
    var FULL = [0, 0, 790, 680], cur = FULL.slice(), raf = 0;
    var title = document.getElementById('am-title'), text = document.getElementById('am-text'), gmap = document.getElementById('am-gmap');
    var CO = { cc: 'Contra Costa', al: 'Alameda', sf: 'San Francisco' };
    var fit = function (x, y, w, h) { var ar = 790 / 680; if (w / h > ar) { var nh = w / ar; y -= (nh - h) / 2; h = nh; } else { var nw = h * ar; x -= (nw - w) / 2; w = nw; } if (w >= 790) { return [0, 0, 790, 680]; } x = Math.max(0, Math.min(790 - w, x)); y = Math.max(0, Math.min(680 - h, y)); return [x, y, w, h]; };
    var apply = function (b) { cur = b; svg.setAttribute('viewBox', b.map(function (v) { return v.toFixed(1); }).join(' ')); svg.style.setProperty('--k', (b[2] / 790).toFixed(4)); svg.classList.toggle('far', b[2] > 640); };
    var zoom = function (box) {
      cancelAnimationFrame(raf); if (reduce) { apply(box); return; }
      var from = cur.slice(), t0 = null;
      var step = function (ts) { if (!t0) t0 = ts; var k = Math.min((ts - t0) / 750, 1), e = 1 - Math.pow(1 - k, 3);
        apply(from.map(function (v, i) { return v + (box[i] - v) * e; })); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    var clear = function () { am.querySelectorAll('.on,.dim').forEach(function (n) { n.classList.remove('on'); n.classList.remove('dim'); }); };
    var showMap = function () { if (window.innerWidth < 1020) { am.querySelector('.am-map').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); } };
    var pickCity = function (name, scroll) {
      var g = svg.querySelector('.city[data-city="' + name + '"]'); if (!g) return; clear();
      svg.querySelectorAll('.city').forEach(function (c) { c.classList.add('dim'); }); g.classList.remove('dim'); g.classList.add('on');
      svg.appendChild(g);
      var b = am.querySelector('.am-city[data-city="' + name + '"]'); if (b) b.classList.add('on');
      var x = +g.getAttribute('data-x'), y = +g.getAttribute('data-y'), co = CO[g.getAttribute('data-co')];
      zoom(fit(x - 95, y - 70, 190, 140)); am.classList.add('zoomed');
      title.textContent = name + ', ' + co + ' County';
      text.textContent = 'Commercial cleaning in ' + name + ' for offices, medical practices, schools, retail and managed properties.';
      gmap.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ', CA');
      if (scroll) showMap();
    };
    var pickCounty = function (co, scroll) {
      var p = svg.querySelector('.county[data-co="' + co + '"]'); if (!p) return; clear(); p.classList.add('on');
      svg.querySelectorAll('.city').forEach(function (c) { if (c.getAttribute('data-co') !== co) c.classList.add('dim'); });
      var b = am.querySelector('.am-co[data-co="' + co + '"]'); if (b) b.classList.add('on');
      var bx = p.getAttribute('data-box').split(',').map(Number); zoom(fit(bx[0], bx[1], bx[2], bx[3])); am.classList.add('zoomed');
      var names = []; svg.querySelectorAll('.city[data-co="' + co + '"]').forEach(function (c) { names.push(c.getAttribute('data-city')); });
      title.textContent = CO[co] + ' County'; text.textContent = 'We serve ' + names.sort().join(', ') + ' and nearby communities.';
      gmap.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CO[co] + ' County, CA');
      if (scroll) showMap();
    };
    am.querySelectorAll('.am-city').forEach(function (b) { b.addEventListener('click', function () { pickCity(b.getAttribute('data-city'), true); }); });
    am.querySelectorAll('.am-co').forEach(function (b) { b.addEventListener('click', function () { pickCounty(b.getAttribute('data-co'), true); }); });
    svg.querySelectorAll('.city').forEach(function (g) {
      g.addEventListener('click', function (e) { e.stopPropagation(); pickCity(g.getAttribute('data-city')); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickCity(g.getAttribute('data-city')); } });
    });
    svg.querySelectorAll('.county').forEach(function (p) { p.addEventListener('click', function () { pickCounty(p.getAttribute('data-co')); }); });
    document.getElementById('am-reset').addEventListener('click', function () {
      clear(); zoom(FULL); am.classList.remove('zoomed'); title.textContent = 'Contra Costa, Alameda and San Francisco';
      text.textContent = 'We cover all three areas end to end. If you do not see your city, call us and we will confirm right away.';
      gmap.href = 'https://www.google.com/maps/search/?api=1&query=San+Francisco+Bay+Area%2C+CA';
    });
  }

  /* chatbot (guided, not AI) */
  var fab = document.getElementById('chat-fab'), box = document.getElementById('chat');
  if (fab && box) {
    var log = document.getElementById('chat-log'), opts = document.getElementById('chat-opts'), form = document.getElementById('chat-in'), inp = document.getElementById('chat-txt'), tip = document.getElementById('chat-tip');
    var started = false, expect = null, lead = {};
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    var add = function (html, who) { var m = document.createElement('div'); m.className = 'msg ' + (who || 'bot'); m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    var bot = function (html, after) {
      opts.innerHTML = ''; var t = add('<i></i><i></i><i></i>', 'bot typing');
      setTimeout(function () { t.remove(); add(html); if (after) after(); }, reduce ? 0 : 550);
    };
    var choices = function (list) {
      opts.innerHTML = '';
      list.forEach(function (c) {
        var el;
        if (c.href) { el = document.createElement('a'); el.href = c.href; if (c.scroll) el.setAttribute('data-scroll', c.scroll); if (/^(tel:|https:)/.test(c.href)) { if (c.href.indexOf('https') === 0) { el.target = '_blank'; el.rel = 'noopener'; } } }
        else { el = document.createElement('button'); el.type = 'button'; el.addEventListener('click', function () { add(esc(c.label), 'me'); c.go(); }); }
        el.textContent = c.label; opts.appendChild(el);
      });
    };
    var home = function () { expect = null; choices([{ label: 'Get a free quote', go: quote }, { label: 'Our services', go: services }, { label: 'Areas we serve', go: areas }, { label: 'Talk to a person', go: person }]); };
    var menu = function () { bot('What else can I help you with?', home); };
    var quote = function () {
      lead = {};
      bot('Happy to help. What type of facility do you have?', function () {
        choices(['Office', 'Medical or dental', 'School or church', 'Retail or dealership', 'Managed property', 'Other'].map(function (f) {
          return { label: f, go: function () { lead.facility_type = f; freq(); } };
        }));
      });
    };
    var freq = function () {
      bot('How often do you need cleaning?', function () {
        choices(['Daily', '2 to 3 times a week', 'Weekly', 'One-time project'].map(function (f) {
          return { label: f, go: function () { lead.frequency = f; bot('Got it. What is your name?', function () { expect = 'name'; inp.focus(); }); } };
        }));
      });
    };
    var send = function () {
      var done = function (ok) {
        if (ok) bot('Thank you, ' + esc(lead.name) + '. Your request is in. We will call you within one business day to schedule a free walkthrough.', home);
        else bot('I could not send your request from here. Please call or text us at <a href="tel:' + INV.tel + '">' + INV.phone + '</a>.', home);
      };
      if (window.__PREVIEW) { bot('Preview mode: on the live site this request goes straight to the Invicta team.', home); return; }
      var body = 'form-name=chat-lead'; Object.keys(lead).forEach(function (k) { body += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(lead[k]); });
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body }).then(function (r) { done(r.ok); }).catch(function () { done(false); });
    };
    var services = function () {
      bot('These are our services. Pick one to learn more.', function () {
        choices(INV.services.map(function (s) {
          return { label: s[1], go: function () { bot('<strong>' + esc(s[1]) + '</strong><br>' + esc(s[2]), function () { choices([{ label: 'Open the page', href: INV.href('service-' + s[0]) }, { label: 'Get a free quote', go: quote }, { label: 'Back', go: menu }]); }); } };
        }));
      });
    };
    var areas = function () {
      bot('We serve all of Contra Costa County, Alameda County and San Francisco, including Concord, Walnut Creek, Richmond, San Ramon, Antioch, Oakland, Berkeley, Hayward, Fremont, Pleasanton and Livermore. If your city is nearby, ask us.', function () {
        choices([{ label: 'See the map', href: window.__PREVIEW ? '#home' : 'index.html#areas', scroll: 'areas' }, { label: 'Get a free quote', go: quote }, { label: 'Back', go: menu }]);
      });
    };
    var person = function () {
      bot('You can call or text us at <a href="tel:' + INV.tel + '">' + INV.phone + '</a>. You can also leave your number here and we will call you.', function () {
        choices([{ label: 'Call ' + INV.phone, href: 'tel:' + INV.tel }, { label: 'Leave my number', go: quote }, { label: 'Back', go: menu }]);
      });
    };
    var free = function (t) {
      var s = t.toLowerCase();
      if (/quote|price|cost|estimate|how much|rate|cotiz|precio/.test(s)) return quote();
      if (/insur|licens/.test(s)) return bot('Yes. We carry general liability and workers\' compensation coverage, and we send a certificate of insurance on request.', home);
      if (/area|city|where|locat|county|serve|zona|ciudad/.test(s)) return areas();
      if (/call|phone|person|human|speak|talk|number|llamar/.test(s)) return person();
      if (/hour|night|after|schedule|when|time/.test(s)) return bot('Most clients choose evening or early-morning service so cleaning never interrupts their day. We set the schedule around your hours.', home);
      if (/service|clean|janitor|carpet|window|floor|wash|office|medical|construction/.test(s)) return services();
      bot('I can help with quotes, services and service areas. For anything else, call or text <a href="tel:' + INV.tel + '">' + INV.phone + '</a>.', home);
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = inp.value.trim(); if (!t) return; inp.value = ''; add(esc(t), 'me');
      if (expect === 'name') { lead.name = t.slice(0, 80); expect = 'phone'; bot('Thanks, ' + esc(lead.name) + '. What is the best phone number to reach you?'); return; }
      if (expect === 'phone') {
        if (t.replace(/\D/g, '').length < 7) { bot('That number looks too short. Please type it again with the area code.'); return; }
        lead.phone = t.slice(0, 30); expect = null; send(); return;
      }
      free(t);
    });
    var toggle = function (open) {
      box.hidden = !open; fab.classList.toggle('open', open); fab.classList.add('seen'); fab.setAttribute('aria-expanded', open ? 'true' : 'false');
      fab.setAttribute('aria-label', open ? 'Close chat' : 'Open chat with the Invicta assistant'); tip.classList.remove('show');
      if (open && !started) { started = true; bot('Hello. I am the Invicta assistant, an automated guide. How can I help you today?', home); }
      if (open) { setTimeout(function () { log.scrollTop = log.scrollHeight; }, 50); }
    };
    fab.addEventListener('click', function () { toggle(box.hidden); });
    document.getElementById('chat-x').addEventListener('click', function () { toggle(false); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) toggle(false); });
    opts.addEventListener('click', function (e) { if (e.target.tagName === 'A' && !/^tel:/.test(e.target.getAttribute('href'))) toggle(false); });
    var seen = false; try { seen = !!sessionStorage.getItem('inv-chat'); sessionStorage.setItem('inv-chat', '1'); } catch (e) {}
    if (seen) fab.classList.add('seen');
    else setTimeout(function () { if (box.hidden) { tip.classList.add('show'); setTimeout(function () { tip.classList.remove('show'); }, 6000); } }, 5000);
  }
})();

/* Google satellite map: fly to city / county */
(function () {
  var am = document.getElementById('am'), gm = document.getElementById('gmap'); if (!am || !gm) return;
  var title = document.getElementById('am-title'), text = document.getElementById('am-text'), link = document.getElementById('am-gmap');
  var load = document.getElementById('gm-load'), ph = document.getElementById('gm-ph'), phSel = document.getElementById('gm-ph-sel');
  var HOME = 'https://www.google.com/maps?ll=37.80,-122.02&t=h&z=10&output=embed';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.__PREVIEW) { gm.remove(); ph.hidden = false; }
  else { gm.addEventListener('load', function () { load.classList.remove('on'); }); }
  var go = function (src, label, scroll) {
    if (window.__PREVIEW) { phSel.textContent = label; }
    else { load.classList.add('on'); gm.src = src; setTimeout(function () { load.classList.remove('on'); }, 6000); }
    if (scroll && window.innerWidth < 1020) { am.querySelector('.am-map').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
  };
  var clear = function () { am.querySelectorAll('.on').forEach(function (n) { n.classList.remove('on'); }); };
  var place = function (q, z) { return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&t=h&z=' + z + '&output=embed'; };
  am.querySelectorAll('.am-city').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-city'), co = b.getAttribute('data-county'), q = c + ', ' + co + ' County, CA';
      clear(); b.classList.add('on'); am.classList.add('zoomed');
      title.textContent = c + ', ' + co + ' County';
      text.textContent = 'Commercial cleaning in ' + c + ' for offices, medical practices, schools, retail and managed properties.';
      link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
      go(place(q, 12), c + ', ' + co + ' County', true);
    });
  });
  am.querySelectorAll('.am-co').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.getAttribute('data-name'), q = n + ', CA';
      clear(); b.classList.add('on'); am.classList.add('zoomed');
      title.textContent = n; text.textContent = 'We serve every city in ' + n + '. Tap a city to see it outlined on the map.';
      link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
      go(place(q, 10), n, true);
    });
  });
  document.getElementById('am-reset').addEventListener('click', function () {
    clear(); am.classList.remove('zoomed'); title.textContent = 'Contra Costa and Alameda County';
    text.textContent = 'We cover both counties end to end. If you do not see your city, call us and we will confirm right away.';
    link.href = 'https://www.google.com/maps/search/?api=1&query=East+Bay%2C+CA';
    go(HOME, 'Contra Costa and Alameda County');
  });
})();

/* gallery lightbox (all galleries on the page) */
(function () {
  var lb = document.getElementById('lb'); if (!lb) return;
  var img = document.getElementById('lb-img'), cap = document.getElementById('lb-cap'), list = [], i = 0, last = null;
  var show = function (n) { i = (n + list.length) % list.length; var s = list[i].querySelector('img'); img.src = s.getAttribute('src'); img.alt = s.alt; cap.textContent = s.alt; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; };
  var close = function () { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.g-btn') : null; if (!b) return;
    var g = b.closest('.gal'); list = [].slice.call(g.querySelectorAll('.g-btn')); last = b;
    show(list.indexOf(b)); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lb-x').focus();
  });
  document.getElementById('lb-x').addEventListener('click', close);
  document.getElementById('lb-prev').addEventListener('click', function () { show(i - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(i + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  var x0 = null; lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; }, { passive: true });
})();
