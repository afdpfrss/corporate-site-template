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
})();
