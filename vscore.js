/* Ведомость спецификаций (ВС) из спецификаций по ГОСТ Р 2.106-2019 (п. 4.3, формы 3 и 3а, лист А4) */
(function (root) {
  'use strict';
  var VERSION = '0.1';
  function str(v) { return v == null ? '' : String(v).replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
  var natural = function (a, b) { return String(a).localeCompare(String(b), 'ru', { numeric: true, sensitivity: 'base' }); };
  function num(q) {
    var s = str(q).replace(',', '.'), m = /^(\d+(?:\.\d+)?)(?:\/(\d+))?\s*([А-Яа-яA-Za-z.]*)$/.exec(s);
    if (!m) return null;
    var n = +m[1]; if (m[2]) n = n / +m[2];
    return { n: n, frac: !!m[2] };
  }
  function fmtQ(n) {
    if (n == null || !isFinite(n) || !n) return '';
    if (Math.abs(n - Math.round(n)) > 1e-9) {
      for (var d = 2; d <= 1000; d++) { var p = n * d; if (Math.abs(p - Math.round(p)) < 1e-7) return Math.floor(n) ? String(Math.round(n * 1e4) / 1e4).replace('.', ',') : Math.round(p) + '/' + d; }
    }
    return String(Math.round(n * 1e4) / 1e4).replace('.', ',');
  }
  var UNIT_SECT = ['Комплексы', 'Сборочные единицы', 'Комплекты'];

  /* ---------- Состав ---------- */
  // specs: [{ base, name, items:[{section, base, name, qty}], group, file }]
  // opt.ownVS: { 'АБВГ.…': 1 } — составные части со своими ВС; opt.missing: включать СЕ без загруженной спецификации;
  // opt.fillRoot: заполнять «Куда входит» и для составных частей, входящих непосредственно в изделие
  function build(specs, rootBase, opt) {
    opt = opt || {};
    var warn = [], by = {}, ownVS = opt.ownVS || {};
    specs.forEach(function (s) { if (s.base) { if (by[s.base]) warn.push({ sev: 'warn', msg: 'Спецификация ' + s.base + ' загружена дважды (' + by[s.base].file + ', ' + s.file + '). Учтена первая.' }); else by[s.base] = s; } });
    var rootSpec = by[rootBase];
    if (!rootSpec) return { error: 'Не найдена спецификация изделия ' + rootBase + '.', warnings: warn };
    var ent = {}, order = [], refs = {}, missing = [], seen = {};
    function entry(base, name, kit) {
      if (!ent[base]) { ent[base] = { base: base, name: name, kit: kit, uses: {}, total: 0 }; order.push(base); }
      else if (kit) ent[base].kit = true;
      return ent[base];
    }
    function visit(s, m, path) {
      if (path.indexOf(s.base) >= 0) { warn.push({ sev: 'error', msg: 'Циклическая ссылка в составе: ' + path.concat(s.base).join(' → ') + '.' }); return; }
      if (s.group) { warn.push({ sev: 'error', msg: 'Спецификация ' + s.base + ' — групповая, но графы «Кол. на исполнение» не разобраны. Её состав не учтён.' }); return; }
      seen[s.base] = 1;
      s.items.forEach(function (it) {
        if (UNIT_SECT.indexOf(it.section) < 0 || !it.base) return;
        var child = by[it.base], kit = it.section === 'Комплекты';
        var q = num(it.qty);
        if (!q || it.multi) { warn.push({ sev: 'error', msg: 'В спецификации ' + s.base + ' не удалось прочитать количество для ' + it.base + ' — в ВС записано без количества, её состав не учтён.' }); }
        var nm = str(child && child.name ? child.name : it.name);
        if (ownVS[it.base]) {
          if (!refs[it.base]) refs[it.base] = { base: it.base, name: nm };
          return;
        }
        if (!child) {
          if (missing.indexOf(it.base) < 0) missing.push(it.base);
          if (!opt.missing) return;
        }
        var e = entry(it.base, nm, kit), u = e.uses[s.base] || (e.uses[s.base] = { parent: s.base, q: 0, total: 0, bad: false });
        if (q && !it.multi) { u.q += q.n; u.total += m * q.n; e.total += m * q.n; } else u.bad = true;
        if (child && q && !it.multi) visit(child, m * q.n, path.concat(s.base));
      });
    }
    visit(rootSpec, 1, []);
    if (missing.length) warn.push({ sev: 'warn', msg: (opt.missing ? 'Записаны в ВС, но их спецификации не загружены — состав этих сборочных единиц не учтён: ' : 'Не записаны в ВС: их спецификации не загружены, поэтому они считаются покупными. Если какая-то из них — ваша сборочная единица или комплект, загрузите её спецификацию или включите настройку «Записывать сборочные единицы и комплекты, спецификации которых не загружены»: ') + missing.join(', ') + '.' });
    var stem = function (b) { return String(b || '').replace(/-\d{2,3}$/, ''); }, usedStem = {};
    Object.keys(seen).concat(order).forEach(function (b) { usedStem[stem(b)] = 1; });
    Object.keys(ownVS).forEach(function (b) { if (!refs[b]) warn.push({ sev: 'note', msg: b + ' указана как составная часть со своей ВС, но в составе изделия не найдена.' }); });
    specs.forEach(function (s) { if (s.base && !seen[s.base] && !ent[s.base] && !usedStem[stem(s.base)] && !refs[s.base]) warn.push({ sev: 'note', msg: 'Спецификация ' + s.base + ' не входит в состав ' + rootBase + ' и не учтена.' }); });
    Object.keys(refs).forEach(function (b) { if (by[b]) warn.push({ sev: 'note', msg: 'Спецификация ' + b + ' загружена, но не записана: на эту составную часть есть своя ВС, в конце ведомости дана ссылка на неё.' }); });

    var rows = function (kit) {
      return order.filter(function (b) { return !!ent[b].kit === kit; }).sort(natural).map(function (b) {
        var e = ent[b], us = Object.keys(e.uses).map(function (k) { return e.uses[k]; }).sort(function (a, c) { return (a.parent === rootBase ? -1 : 0) - (c.parent === rootBase ? -1 : 0) || natural(a.parent, c.parent); });
        var direct = us.length === 1 && us[0].parent === rootBase && !opt.fillRoot;
        return { base: b, name: e.name, total: e.total, uses: direct ? [] : us, direct: direct, missing: !by[b], bad: us.some(function (u) { return u.bad; }) };
      });
    };
    var seenW = {}; warn = warn.filter(function (w) { if (seenW[w.msg]) return false; seenW[w.msg] = 1; return true; });
    return {
      root: { base: rootBase, name: str(rootSpec.name) },
      units: rows(false), kits: rows(true),
      refs: Object.keys(refs).sort(natural).map(function (b) { return refs[b]; }),
      warnings: warn, used: Object.keys(seen)
    };
  }
  function count(res) { return 1 + res.units.length + res.kits.length + res.refs.length; }

  /* ---------- PDF: форма 3 и 3а, А4 ---------- */
  // № строки 8, Обозначение 46, Наименование 56, Куда входит: обозначение 43, кол. 10; Общее кол. 10, Примечание 12 (итого 185)
  var W = [8, 46, 56, 43, 10, 10, 12];
  var X = [20]; W.forEach(function (w, i) { X.push(X[i] + w); });
  var G = { X: X, headH: 15, rowH: 8, tb1: 40, tb2: 15 };

  // строки ведомости до разбивки на листы; block — неразрывная группа строк одной спецификации
  function blocks(res, wrap) {
    var cw = function (i) { return X[i + 1] - X[i] - 2; }, out = [];
    function one(r) {
      var ds = wrap(r.base, cw(1)), nm = wrap(r.name, cw(2)), nt = wrap(r.note || '', cw(6)), b = [];
      var uses = r.uses || [], n0 = Math.max(ds.length, nm.length, nt.length, 1);
      if (!uses.length) {
        for (var l = 0; l < n0; l++) b.push({ des: ds[l] || '', name: nm[l] || '', note: nt[l] || '', total: l === 0 ? (r.totalText != null ? r.totalText : fmtQ(r.total)) : '' });
        return b;
      }
      var head = 0;
      uses.forEach(function (u, ui) {
        var kd = wrap(u.parent, cw(3)), n = ui === 0 ? Math.max(n0, kd.length) : kd.length;
        for (var l = 0; l < n; l++) {
          var row = { des: '', name: '', note: '', kuda: kd[l] || '', q: l === 0 ? (u.bad ? '' : fmtQ(u.q)) : '', total: l === 0 ? (u.bad ? '' : fmtQ(u.total)) : '' };
          if (ui === 0) { row.des = ds[head] || ''; row.name = nm[head] || ''; row.note = nt[head] || ''; head++; }
          b.push(row);
        }
      });
      while (head < n0) { b.push({ des: ds[head] || '', name: nm[head] || '', note: nt[head] || '', kuda: '', q: '', total: '' }); head++; }
      if (uses.length > 1) b.push({ des: '', name: '', note: '', kuda: '', q: '', total: fmtQ(r.total), sum: true });
      return b;
    }
    out.push(one({ base: res.root.base, name: res.root.name, total: 1 }));
    res.units.forEach(function (r) { out.push(one(r)); });
    res.kits.forEach(function (r) { out.push(one(r)); });
    res.refs.forEach(function (r) { out.push(one({ base: r.base + ' ВС', name: r.name + '. Ведомость спецификаций', totalText: '' })); });
    return out;
  }
  function lowFirst(s) { s = str(s); return /^[А-ЯЁ][а-яё]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; }

  function paginate(bl, F) {
    var rowsFirst = Math.floor((F.fy1 - G.headH - (F.fy0 + G.tb1)) / G.rowH), rowsNext = Math.floor((F.fy1 - G.headH - (F.fy0 + G.tb2)) / G.rowH);
    var pages = [[]], cap = rowsFirst, no = 0;
    bl.forEach(function (b) {
      if (cap - pages[pages.length - 1].length < Math.min(b.length, cap)) { pages.push([]); cap = rowsNext; }
      no++;
      b.forEach(function (r, i) {
        if (cap - pages[pages.length - 1].length < 1) { pages.push([]); cap = rowsNext; }
        r.no = i === 0 ? String(no) : ''; pages[pages.length - 1].push(r);
      });
    });
    return { pages: pages, rowsFirst: rowsFirst, rowsNext: rowsNext };
  }

  async function render(PDFLib, fontkit, fontBytes, res, meta, opt) {
    opt = opt || {};
    var E = root.ESKDPDF || (typeof require !== 'undefined' ? require('./eskdpdf.js') : null);
    var F = E.fmt('A4');
    var K = await E.create(PDFLib, fontkit, fontBytes, opt), SZ = K.SZ;
    var wrap = function (t, w) { return t ? K.wrapW(t, w, SZ.body) : ['']; };
    var pg = paginate(blocks(res, wrap), F), total = pg.pages.length;
    pg.pages.forEach(function (rows, i) {
      var p = K.addPage(F), first = i === 0, n = first ? pg.rowsFirst : pg.rowsNext;
      K.sideGraphs(p, F, first, meta);
      var top = F.fy1, ht = top - G.headH, bottom = F.fy0 + (first ? G.tb1 : G.tb2), RH = (ht - bottom) / n, yb = ht - n * RH, mid = ht + 7;
      K.L(p, X[0], ht, X[7], ht, K.thick);
      for (var c = 1; c < 7; c++) K.L(p, X[c], c === 4 ? mid : top, X[c], yb, K.thick);
      K.L(p, X[3], mid, X[5], mid, K.thin);
      K.C(p, '№', X[0], ht + 7, X[1], top - 2, SZ.head - 1); K.C(p, 'строки', X[0], ht + 2, X[1], ht + 7, SZ.head - 4);
      K.C(p, 'Обозначение', X[1], ht, X[2], top, SZ.head);
      K.C(p, 'Наименование', X[2], ht, X[3], top, SZ.head);
      K.C(p, 'Куда входит', X[3], mid, X[5], top, SZ.head);
      K.C(p, 'Обозначение', X[3], ht, X[4], mid, SZ.head - 1);
      K.C(p, 'Кол.', X[4], ht, X[5], mid, SZ.head - 2);
      K.C(p, 'Общее', X[5], ht + 7, X[6], ht + 12, SZ.head - 3); K.C(p, 'кол.', X[5], ht + 2, X[6], ht + 7, SZ.head - 3);
      K.C(p, 'Приме-', X[6], ht + 7, X[7], ht + 12, SZ.head - 3); K.C(p, 'чание', X[6], ht + 2, X[7], ht + 7, SZ.head - 3);
      for (var r = 1; r < n; r++) K.L(p, X[0], ht - r * RH, X[7], ht - r * RH, K.thin);
      rows.forEach(function (row, k) {
        var y1 = ht - k * RH, y0 = y1 - RH, base = y0 + 2.4;
        if (row.no) K.C(p, row.no, X[0], y0, X[1], y1, SZ.body - 1);
        K.T(p, row.des, X[1] + 1, base, SZ.body, { max: X[2] - X[1] - 2 });
        K.T(p, row.name, X[2] + 1, base, SZ.body, { max: X[3] - X[2] - 2 });
        if (row.kuda) K.T(p, row.kuda, X[3] + 1, base, SZ.body, { max: X[4] - X[3] - 2 });
        if (row.q) K.C(p, row.q, X[4], y0, X[5], y1, SZ.body - (row.q.length > 3 ? 2 : 0));
        if (row.total) K.C(p, row.total, X[5], y0, X[6], y1, SZ.body - (row.total.length > 3 ? 2 : 0));
        if (row.sum) K.L(p, X[5] + 1.5, y1 - 0.8, X[6] - 1.5, y1 - 0.8, K.thick); // итоговая черта
        if (row.note) K.T(p, row.note, X[6] + 1, base, SZ.body - 2, { max: X[7] - X[6] - 2 });
      });
      if (first) K.form2(p, F, meta, total); else K.form2a(p, F, meta, i + 1);
      K.footer(p, F);
    });
    var bytes = await K.save(meta, 'Инструменты ЕСКД: ведомость спецификаций');
    return { bytes: bytes, pages: total };
  }

  /* ---------- Таблица для Excel ---------- */
  function num4(n) { if (!n) return ''; if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n); var f = fmtQ(n); return /\//.test(f) ? f : Math.round(n * 1e6) / 1e6; }
  function tableRows(res) {
    var out = [['№ строки', 'Обозначение', 'Наименование', 'Куда входит: обозначение', 'Куда входит: кол.', 'Общее кол.', 'Примечание']], no = 0;
    function one(base, name, uses, total, note) {
      no++;
      if (!uses || !uses.length) { out.push([no, base, name, '', '', total === '' ? '' : num4(total), note || '']); return; }
      uses.forEach(function (u, i) { out.push([i ? '' : no, i ? '' : base, i ? '' : name, u.parent, u.bad ? '' : num4(u.q), u.bad ? '' : num4(u.total), i ? '' : note || '']); });
      if (uses.length > 1) out.push(['', '', '', '', 'Итого', num4(total), '']);
    }
    one(res.root.base, res.root.name, null, 1);
    res.units.concat(res.kits).forEach(function (r) { one(r.base, r.name, r.uses, r.total, r.missing ? 'спецификация не загружена' : ''); });
    res.refs.forEach(function (r) { one(r.base + ' ВС', r.name + '. Ведомость спецификаций', null, ''); });
    return out;
  }

  var api = { VERSION: VERSION, build: build, count: count, render: render, tableRows: tableRows, blocks: blocks, G: G };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VS = api;
})(typeof self !== 'undefined' ? self : this);
