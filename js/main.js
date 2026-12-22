// ほしの木工務店(架空)— 少量の JavaScript。JS が無効でも全ページが読める作り。
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // スマホ用メニュー
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // 施工事例の絞り込み(JS が無ければ全件表示のまま)
  var filters = document.querySelectorAll('[data-filter]');
  var items = document.querySelectorAll('[data-category]');
  var count = document.getElementById('filter-count');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      var shown = 0;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      items.forEach(function (it) {
        var show = cat === 'all' || it.getAttribute('data-category') === cat;
        it.hidden = !show;
        if (show) shown++;
      });
      if (count) count.textContent = shown + '件を表示しています';
    });
  });

  // お問い合わせフォーム(デモ。入力チェックだけで、どこにも送信しない)
  var form = document.getElementById('contact-form');
  if (form) {
    var result = document.getElementById('form-result');
    var rules = {
      name: function (v) { return v.trim() ? '' : 'お名前を入力してください。'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'メールアドレスを正しい形式で入力してください。'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'ご相談内容を10文字以上で入力してください。'; },
      agree: function (v, el) { return el.checked ? '' : '内容の確認に同意をお願いします。'; }
    };
    var validate = function (el) {
      var rule = rules[el.name];
      var msg = rule ? rule(el.value, el) : '';
      var err = document.getElementById(el.id + '-error');
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      return !msg;
    };
    form.setAttribute('novalidate', '');
    form.querySelectorAll('input, textarea, select').forEach(function (el) {
      el.addEventListener('blur', function () { if (rules[el.name]) validate(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      form.querySelectorAll('input, textarea').forEach(function (el) {
        if (rules[el.name] && !validate(el) && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); result.hidden = true; return; }
      result.hidden = false;
      result.focus();
      form.reset();
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // スクロールで順に現れる(JS が無ければ最初から表示)
  var reveals = document.querySelectorAll('[data-reveal]');
  if (!hasIO || reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  // 数字のカウントアップ(本文には最終の数字が書いてあるので、JS が無くても読める)
  var counters = document.querySelectorAll('[data-count]');
  var runCount = function (el) {
    var to = Number(el.getAttribute('data-count'));
    if (reduce) { return; }
    var t0 = null, dur = 1600;
    var fmt = function (v) { return Math.round(v).toLocaleString('ja-JP'); };
    var step = function (t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  if (hasIO) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // 固定して切り替わるセクション
  var steps = document.querySelectorAll('.story-step');
  var storyImgs = document.querySelectorAll('.story-media img');
  if (steps.length && storyImgs.length && hasIO) {
    var activate = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      storyImgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    };
    activate(0);
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) activate(Number(en.target.getAttribute('data-step')));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
  } else {
    steps.forEach(function (s) { s.classList.add('on'); });
    if (storyImgs[0]) storyImgs[0].classList.add('on');
  }

  // 視差(ゆっくり動く背景)
  var plx = document.querySelectorAll('.parallax > img, .hero-media');
  if (plx.length && !reduce) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      plx.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = el.classList.contains('hero-media') ? -0.12 : 0.1;
        var off = (r.top + r.height / 2 - vh / 2) * k;
        el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // 施工事例のライトボックス(JS が無ければ写真のリンクがそのまま開く)
  var links = document.querySelectorAll('a.zoom');
  if (links.length && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', '施工事例の写真');
    dlg.innerHTML = '<figure><img alt="" width="1200" height="800"><figcaption></figcaption></figure>' +
      '<button type="button" class="x" aria-label="閉じる">&times;</button>' +
      '<button type="button" class="prev" aria-label="前の写真">&#8249;</button>' +
      '<button type="button" class="next" aria-label="次の写真">&#8250;</button>';
    document.body.appendChild(dlg);
    var lbImg = dlg.querySelector('img'), lbCap = dlg.querySelector('figcaption');
    var cur = 0, list = [];
    var visible = function () {
      return Array.prototype.filter.call(links, function (a) { var c = a.closest('[data-category]'); return !c || !c.hidden; });
    };
    var show = function (i) {
      cur = (i + list.length) % list.length;
      var a = list[cur], im = a.querySelector('img');
      lbImg.src = a.getAttribute('href');
      lbImg.alt = im ? im.alt : '';
      var cap = a.closest('figure');
      lbCap.textContent = (cap && cap.querySelector('h2, h3') ? cap.querySelector('h2, h3').textContent : '') + '(' + (cur + 1) + ' / ' + list.length + ')';
    };
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        list = visible();
        show(list.indexOf(a));
        dlg.showModal();
        dlg.querySelector('.x').focus();
      });
    });
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.prev').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('.next').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    dlg.addEventListener('close', function () { if (list[cur]) list[cur].focus(); });
  }
})();
