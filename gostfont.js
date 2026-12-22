/* Выбор шрифта для PDF: обычный (DejaVu Sans Condensed) или чертёжный ГОСТ 2.304-81 тип А / тип Б (OpenGost, SIL OFL 1.1). Файлы шрифтов загружаются только при выборе. */
(function (root) {
  'use strict';
  var FILES = { a: '%A%', b: '%B%' }, VAR = { a: 'FONT_GOST_A', b: 'FONT_GOST_B' }, cache = {}, KEY = 'eskd-font';
  var G = { cur: '', curSkew: 0 };
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load(k) {
    if (cache[k]) return cache[k];
    cache[k] = new Promise(function (ok, err) {
      if (root[VAR[k]]) return ok();
      var s = document.createElement('script'); s.src = FILES[k];
      s.onload = function () { ok(); }; s.onerror = function () { delete cache[k]; err(new Error('не загрузился шрифт ГОСТ')); };
      document.head.appendChild(s);
    }).then(function () { var b = atob(root[VAR[k]]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; });
    return cache[k];
  }
  // def — байты обычного шрифта (уже выбранного с учётом «Наклонный шрифт»), italic — отмечен ли наклон
  G.bytes = async function (def, italic) {
    var k = G.value();
    G.cur = k; G.curSkew = 0;
    if (!k) return def;
    var u = await load(k);
    G.curSkew = italic ? 15 : 0; // наклон 75° по ГОСТ 2.304
    return u;
  };
  G.value = function () { var el = document.getElementById('fontSel'); return el ? el.value : get(); };
  G.label = function () { var k = G.value(); return k === 'a' ? 'ГОСТ тип А' : k === 'b' ? 'ГОСТ тип Б' : ''; };
  // выпадающий список рядом с «Наклонный шрифт» (или в начале блока параметров)
  function mount() {
    if (document.getElementById('fontSel')) return;
    var it = document.getElementById('italic'), anchor = it ? it.closest('label') : document.querySelector('[data-fontsel]');
    if (!anchor) return;
    var wrap = document.createElement('label'); wrap.className = 'f'; wrap.setAttribute('for', 'fontSel'); wrap.textContent = 'Шрифт в PDF';
    var sel = document.createElement('select'); sel.id = 'fontSel';
    [['', 'Обычный (DejaVu Sans)'], ['a', 'Чертёжный ГОСТ 2.304, тип А'], ['b', 'Чертёжный ГОСТ 2.304, тип Б']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op); });
    sel.value = get();
    sel.addEventListener('change', function () { set(sel.value); if (sel.value) load(sel.value).catch(function () {}); sel.dispatchEvent(new Event('fontchange', { bubbles: true })); var t = document.getElementById(it ? 'italic' : ''); if (t) t.dispatchEvent(new Event('change', { bubbles: true })); });
    var note = document.createElement('p'); note.className = 'muted'; note.style.margin = '4px 0 8px'; note.style.fontSize = '13px';
    note.innerHTML = 'Шрифты ГОСТ — свободная версия <a href="o-sajte.html#licenses">OpenGost</a> (SIL OFL 1.1), загружаются только при выборе.';
    anchor.parentNode.insertBefore(wrap, anchor); anchor.parentNode.insertBefore(sel, anchor); anchor.parentNode.insertBefore(note, anchor);
    if (sel.value) load(sel.value).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  root.GOSTFONT = G;
})(typeof self !== 'undefined' ? self : this);
