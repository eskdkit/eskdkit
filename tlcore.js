/* tlcore.js — титульный лист и лист утверждения (ГОСТ Р 2.105-2019, раздел 8), лист регистрации изменений (ГОСТ Р 2.503). Нужен BLANK. */
(function (root) {
'use strict';
var BLANK = root.BLANK || (typeof require !== 'undefined' ? require('./blankcore.js') : null);
var TW = 1440 / 25.4; function tw(mm) { return Math.round(mm * TW); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function str(s) { return String(s == null ? '' : s).trim(); }
function up(s) { return str(s).toUpperCase(); }
// подписи: [{role:'Главный конструктор', name:'И.И. Иванов'}]
function sigLines(p, year) { return [str(p.role), '_____________ ' + str(p.name), '«___» _____________ ' + (year || '') + ' г.']; }
function griff(kind, p, year) { if (!p || (!str(p.name) && !str(p.role))) return []; return [kind].concat(str(p.role) ? [str(p.role)] : [], str(p.org) ? [str(p.org)] : [], ['_____________ ' + str(p.name), '«___» _____________ ' + (year || '') + ' г.']); }
// Содержимое по полям (для PDF и Word)
function fields(d) {
  var lu = d.kind === 'lu', year = str(d.year), des = up(d.desig), luDes = des ? des + '-ЛУ' : '';
  return {
    utv: !lu && d.withLu && des ? ['Утвержден', luDes] : [],
    f1: str(d.ministry),
    f2l: !lu && str(d.okpd) ? 'ОКПД2 ' + str(d.okpd) : '', f2r: lu ? '' : str(d.marks),
    f3l: griff('СОГЛАСОВАНО', d.agree, year), f3r: lu ? [] : griff('УТВЕРЖДАЮ', d.approve, year),
    f4: [up(d.product), str(d.docName)].concat(str(d.part) ? [str(d.part)] : []).filter(Boolean),
    f5: lu ? 'ЛИСТ УТВЕРЖДЕНИЯ' : '',
    f6: lu ? luDes : des,
    f7: lu && +d.luSheets > 1 ? 'Листов ' + (+d.luSheets) : '',
    f8r: (d.signers || []).filter(function (p) { return str(p.name) || str(p.role); }).map(function (p) { return sigLines(p, year); }),
    f8l: (d.agreeMore || []).filter(function (p) { return str(p.name) || str(p.role); }).map(function (p) { return sigLines(p, year); }),
    docs: lu ? (d.docs || []).map(up).filter(Boolean) : [],
    year: d.showYear ? year : ''
  };
}
// Геометрия титульного листа / ЛУ — в формате BLANK (мм, y от низа)
function titleGeom(d) {
  var base = BLANK.build({ fmt: 'A4', orient: 'P', form: '2a', side: true, sideTop: false, num: false, meta: { invPodl: d.invPodl, vzamInv: d.vzamInv } });
  var S = base.S, tb = base.regions.tb, fr = base.regions.frame;
  var inTb = function (l) { return Math.min(l[0], l[2]) >= tb[0] - 0.01 && Math.max(l[1], l[3]) <= tb[3] + 0.01 && Math.min(l[1], l[3]) >= tb[1] - 0.01; };
  var isFrame = function (l) { return (l[1] === l[3] && (l[1] === fr[1] || l[1] === fr[3]) && Math.min(l[0], l[2]) === fr[0] && Math.max(l[0], l[2]) === fr[2]) || (l[0] === l[2] && (l[0] === fr[0] || l[0] === fr[2]) && Math.min(l[1], l[3]) === fr[1] && Math.max(l[1], l[3]) === fr[3]); };
  var g = { S: S, lines: base.lines.filter(function (l) { return !inTb(l) && (d.frame || !isFrame(l)); }), texts: base.texts.filter(function (t) { return !(t.x0 >= tb[0] - 0.01 && t.y1 <= tb[3] + 0.01); }), regions: { side: base.regions.side }, copy: d.frame ? base.copy : [] };
  if (d.frame) g.regions.frame = fr;
  var F = fields(d), X0 = 27, X1 = 198, MID = 112.5, fs = 12, lh = 7;
  function t(text, x0, y0, x1, y1, s, al) { if (str(text)) g.texts.push({ t: str(text), x0: x0, y0: y0, x1: x1, y1: y1, s: s, rot: 0, al: al || 'c', field: false, wrap: true, sub: '' }); }
  function block(lines, x0, x1, ytop, al, s) { lines.forEach(function (l, i) { t(l, x0, ytop - (i + 1) * lh, x1, ytop - i * lh, s || fs, al || 'l'); }); return ytop - lines.length * lh; }
  var y = 285;
  if (F.utv.length) block(F.utv, X0, 100, 287, 'l', 11);
  if (F.f1) { t(F.f1, 60, 272, 165, 284, fs); }
  if (F.f2l || F.f2r) { t(F.f2l, X0, 262, MID - 5, 269, 11, 'l'); t(F.f2r, MID + 10, 262, X1, 269, 11, 'l'); }
  var yl = block(F.f3l, X0, MID - 8, 258, 'l'), yr = block(F.f3r, MID + 18, X1, 258, 'l');
  y = Math.min(yl, yr, 230) - 25;
  F.f4.forEach(function (l, i) { var s = i === 0 ? 16 : 14, h = i === 0 ? 20 : 10; t(l, X0 + 5, y - h, X1 - 5, y, s); y -= h + 2; });
  if (F.f5) { t(F.f5, X0, y - 10, X1, y, 14); y -= 12; }
  if (F.f6) { t(F.f6, X0, y - 10, X1, y, 14); y -= 11; }
  if (F.f7) { t(F.f7, X0, y - 8, X1, y, 12); y -= 9; }
  y -= 18;
  var y8 = y, yR = y8, yL = y8;
  F.f8r.forEach(function (p) { yR = block(p, MID + 18, X1, yR, 'l') - 4; });
  F.f8l.forEach(function (p) { yL = block(p, X0, MID - 8, yL, 'l') - 4; });
  if (F.docs.length) { var yd = Math.min(yR, yL) - 4; F.docs.forEach(function (dd) { t(dd, MID + 18, yd - lh, X1, yd, 11, 'l'); yd -= lh; }); }
  if (F.year) t(F.year, 80, 12, 145, 20, 12);
  return g;
}
// Word-версия титульного листа / ЛУ: абзацы и таблицы без рамок
function titleDocx(d, font, italic) {
  var F = fields(d), g = titleGeom(Object.assign({}, d, { frame: d.frame }));
  function r(t, rpr) { return '<w:r>' + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + esc(t) + '</w:t></w:r>'; }
  function p(t, jc, sz, before, rpr) { return '<w:p><w:pPr><w:spacing w:before="' + (before || 0) + '" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="' + (jc || 'center') + '"/></w:pPr>' + (t ? r(t, (sz ? '<w:sz w:val="' + sz * 2 + '"/><w:szCs w:val="' + sz * 2 + '"/>' : '') + (rpr || '')) : '') + '</w:p>'; }
  function lines(arr, jc) { return arr.length ? arr.map(function (l) { return p(l, jc || 'left', 12, 0); }).join('') : p(''); }
  function twoCol(L, R, before) {
    var w = 175, a = 80, b = w - a, nb = '<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders>';
    return (before ? p('', 'left', 12, before) : '') + '<w:tbl><w:tblPr><w:tblW w:w="' + tw(w) + '" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="' + tw(a) + '"/><w:gridCol w:w="' + tw(b) + '"/></w:tblGrid><w:tr>' +
      '<w:tc><w:tcPr><w:tcW w:w="' + tw(a) + '" w:type="dxa"/>' + nb + '</w:tcPr>' + L + '</w:tc><w:tc><w:tcPr><w:tcW w:w="' + tw(b) + '" w:type="dxa"/>' + nb + '<w:tcMar><w:left w:w="' + tw(15) + '" w:type="dxa"/></w:tcMar></w:tcPr>' + R + '</w:tc></w:tr></w:tbl>';
  }
  var body = '';
  if (F.utv.length) body += lines(F.utv, 'left');
  body += p(F.f1, 'center', 12, F.utv.length ? 120 : 0);
  if (F.f2l || F.f2r) body += twoCol(lines(F.f2l ? [F.f2l] : []), lines(F.f2r ? [F.f2r] : []), 120);
  if (F.f3l.length || F.f3r.length) body += twoCol(lines(F.f3l), lines(F.f3r), 240);
  F.f4.forEach(function (l, i) { body += p(l, 'center', i === 0 ? 16 : 14, i === 0 ? 2400 : 240, i === 0 ? '<w:b/>' : ''); });
  if (F.f5) body += p(F.f5, 'center', 14, 360);
  if (F.f6) body += p(F.f6, 'center', 14, F.f5 ? 120 : 360);
  if (F.f7) body += p(F.f7, 'center', 12, 120);
  var R = F.f8r.map(function (s) { return lines(s) + p(''); }).join('') + F.docs.map(function (dd) { return p(dd, 'left', 11); }).join('');
  var L = F.f8l.map(function (s) { return lines(s) + p(''); }).join('');
  if (R || L) body += twoCol(L || p(''), R || p(''), 1200);
  if (F.year) body += p(F.year, 'center', 12, 1800);
  return BLANK.buildDocx(g, null, { font: font, italic: italic, title: d.docName || 'Титульный лист', bodyXml: body, line: 240, bodyPt: 12, gapSide: 7, gapTop: 10, noFrame: !d.frame });
}
// ЛРИ
var LRI_W = [10, 18, 18, 18, 18, 20, 20, 25, 20, 18];
var LRI_H1 = ['Изм.', 'Номера листов (страниц)', null, null, null, 'Всего листов (страниц) в докум.', '№ докум.', 'Входящий № сопроводительного докум. и дата', 'Подп.', 'Дата'];
var LRI_H2 = ['изменен- ных', 'заменен- ных', 'новых', 'аннулиро- ванных'];
function lriGeom(d) {
  var g = BLANK.build({ fmt: 'A4', orient: 'P', form: '2a', side: true, sideTop: false, num: true, n: d.sheet || '', total: '', meta: { desig: up(d.desig), invPodl: d.invPodl, vzamInv: d.vzamInv } });
  if (!d.sheet) g.texts.forEach(function (t) { if (t.field && t.t === '1' || t.t === 'undefined') t.t = ''; });
  var x0 = 20, x1 = 205, yT = 292, yTitle = yT - 10, yH1 = yTitle - 8, yH2 = yH1 - 18, bottom = 20, rowH = 8;
  var K = 'K', N = 'n';
  function L(a, b, c, e, w) { g.lines.push([a, b, c, e, w]); }
  function T(t, a, b, c, e, s, rot) { g.texts.push({ t: t, x0: a, y0: b, x1: c, y1: e, s: s, rot: rot || 0, al: 'c', field: false, wrap: true, sub: '' }); }
  T('Лист регистрации изменений', x0, yTitle, x1, yT, 12);
  L(x0, yTitle, x1, yTitle, K);
  var xs = [x0]; LRI_W.forEach(function (w) { xs.push(xs[xs.length - 1] + w); });
  // шапка
  L(x0, yH2, x1, yH2, K); L(xs[1], yH1, xs[5], yH1, K);
  for (var i = 1; i < xs.length - 1; i++) L(xs[i], (i >= 2 && i <= 4) ? yH1 : yTitle, xs[i], bottom, K);
  LRI_H1.forEach(function (h, i) { if (!h) return; if (i === 1) T(h, xs[1], yH1, xs[5], yTitle, 9); else T(h, xs[i], yH2, xs[i + 1], yTitle, 9); });
  LRI_H2.forEach(function (h, i) { T(h, xs[i + 1], yH2, xs[i + 2], yH1, 8.5); });
  var n = Math.floor((yH2 - bottom) / rowH), y = yH2;
  for (var k = 0; k < n - 1; k++) { y -= rowH; L(x0, y, x1, y, N); }
  return g;
}
function lriDocx(d, font, italic) {
  var g = BLANK.build({ fmt: 'A4', orient: 'P', form: '2a', side: true, sideTop: false, num: true, fields: true, meta: { desig: up(d.desig), invPodl: d.invPodl, vzamInv: d.vzamInv } });
  var bd = '<w:tcBorders><w:top w:val="single" w:sz="12"/><w:left w:val="single" w:sz="12"/><w:bottom w:val="single" w:sz="12"/><w:right w:val="single" w:sz="12"/></w:tcBorders>';
  var bdn = '<w:tcBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="12"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="12"/></w:tcBorders>';
  function cell(w, t, sz, extra, b) { return '<w:tc><w:tcPr><w:tcW w:w="' + tw(w) + '" w:type="dxa"/>' + (extra || '') + (b || bd) + '<w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="220" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>' + (t ? '<w:r><w:rPr><w:sz w:val="' + sz * 2 + '"/><w:szCs w:val="' + sz * 2 + '"/></w:rPr><w:t xml:space="preserve">' + esc(t) + '</w:t></w:r>' : '') + '</w:p></w:tc>'; }
  var grid = '<w:tblGrid>' + LRI_W.map(function (w) { return '<w:gridCol w:w="' + tw(w) + '"/>'; }).join('') + '</w:tblGrid>';
  var rTitle = '<w:tr><w:trPr><w:trHeight w:val="' + tw(10) + '" w:hRule="exact"/><w:tblHeader/></w:trPr>' + cell(185, 'Лист регистрации изменений', 12, '<w:gridSpan w:val="10"/>') + '</w:tr>';
  var r1 = '<w:tr><w:trPr><w:trHeight w:val="' + tw(8) + '" w:hRule="exact"/><w:tblHeader/></w:trPr>' + LRI_H1.map(function (h, i) {
    if (i === 2 || i === 3 || i === 4) return '';
    if (i === 1) return cell(72, h, 9, '<w:gridSpan w:val="4"/>');
    return cell(LRI_W[i], h, 9, '<w:vMerge w:val="restart"/>');
  }).join('') + '</w:tr>';
  var r2 = '<w:tr><w:trPr><w:trHeight w:val="' + tw(18) + '" w:hRule="exact"/><w:tblHeader/></w:trPr>' + LRI_W.map(function (w, i) { return i >= 1 && i <= 4 ? cell(w, LRI_H2[i - 1], 8, '') : cell(w, '', 9, '<w:vMerge/>'); }).join('') + '</w:tr>';
  var rows = ''; for (var k = 0; k < 29; k++) rows += '<w:tr><w:trPr><w:trHeight w:val="' + tw(8) + '" w:hRule="exact"/></w:trPr>' + LRI_W.map(function (w) { return cell(w, '', 10, '', bdn); }).join('') + '</w:tr>';
  var tbl = '<w:tbl><w:tblPr><w:tblW w:w="' + tw(185) + '" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="28" w:type="dxa"/><w:right w:w="28" w:type="dxa"/></w:tblCellMar></w:tblPr>' + grid + rTitle + r1 + r2 + rows + '</w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>';
  return BLANK.buildDocx(g, null, { font: font, italic: italic, title: 'Лист регистрации изменений', bodyXml: tbl, line: 240, bodyPt: 10, gapSide: 0, gapTop: 0 });
}
var api = { VERSION: '0.1', fields: fields, titleGeom: titleGeom, titleDocx: titleDocx, lriGeom: lriGeom, lriDocx: lriDocx };
if (typeof module !== 'undefined') module.exports = api; else root.TL = api;
})(typeof window !== 'undefined' ? window : globalThis);
