/* kitcore.js — номенклатура и комплектность КД по ГОСТ Р 2.102-2023 (таблица 1). */
(function (root) {
'use strict';
// Столбцы: tp, ep, tehp — проектные стадии; d, se, k, km — рабочая документация (деталь, сборочная единица, комплекс, комплект)
// 'M' обязательный, 'o' необязательный (по ТЗ или решению разработчика), '-' не разрабатывают; 'M2' — обязательный, если документ основной
var COLS = ['tp', 'ep', 'tehp', 'd', 'se', 'k', 'km'];
var T = [
  ['ЭМД', 'Электронная модель детали', 'ГОСТ 2.056', '- - o M2 - - -', 'main-d'],
  ['ЧД', 'Чертеж детали', 'ГОСТ Р 2.109', '- - o M2 - - -', 'main-d'],
  ['ЭСБ', 'Электронная модель сборочной единицы', 'ГОСТ Р 2.057', 'o o o - o o o'],
  ['ЭМ', 'Электронная модель специализированная', '', 'o o o o o o o'],
  ['СБ', 'Сборочный чертеж', 'ГОСТ Р 2.109', '- - o - o o o'],
  ['ВО', 'Чертеж общего вида', 'ГОСТ 2.119', 'o o M - - - -'],
  ['ТЧ', 'Теоретический чертеж', '', '- o o o o o -'],
  ['ГЧ', 'Габаритный чертеж', 'ГОСТ Р 2.109', 'o o o o o o o'],
  ['МЭ', 'Электромонтажный чертеж', 'ГОСТ 2.413', '- - - - o o -'],
  ['МЧ', 'Монтажный чертеж', 'ГОСТ Р 2.109', '- - - - o o o'],
  ['УЧ', 'Упаковочный чертеж', 'ГОСТ 2.418', '- - - o o o o'],
  ['Схемы', 'Схемы (Э3, ПЭ3, Г3, К3…)', 'ГОСТ 2.701', 'o o o - o o o', 'sch'],
  ['ЭСК', 'Электронная конструктивная структура изделия', 'ГОСТ Р 2.053', 'o o o - M2 M2 M2', 'main-a'],
  ['СП', 'Спецификация', 'ГОСТ Р 2.106', 'o o o - M2 M2 M2', 'main-a'],
  ['ВС', 'Ведомость спецификаций', 'ГОСТ Р 2.106', '- - - - o o o'],
  ['ВД', 'Ведомость ссылочных документов', 'ГОСТ Р 2.106', '- - - - o o o'],
  ['ВП', 'Ведомость покупных изделий', 'ГОСТ Р 2.106', '- o o - o o o'],
  ['ВИ', 'Ведомость разрешения применения покупных изделий', 'ГОСТ Р 2.106, ГОСТ 2.124', '- o o - o o -'],
  ['ДП', 'Ведомость держателей подлинников', 'ГОСТ Р 2.106', '- - - - o o o'],
  ['ПТ', 'Ведомость технического предложения', 'ГОСТ Р 2.106', 'M - - - - - -'],
  ['ЭП', 'Ведомость эскизного проекта', 'ГОСТ Р 2.106', '- M - - - - -'],
  ['ТП', 'Ведомость технического проекта', 'ГОСТ Р 2.106', '- - M - - - -'],
  ['ПЗ', 'Пояснительная записка', 'ГОСТ Р 2.106', 'M M M - - - -'],
  ['ВЭД', 'Ведомость электронной КД', '', 'o o o o o o o'],
  ['ТУ', 'Технические условия', 'ГОСТ Р 2.114', '- - o o o o o'],
  ['ПМ', 'Программа и методика испытаний', 'ГОСТ Р 2.106', '- o o o o o -'],
  ['ТБ', 'Таблица', '', 'o o o o o o o'],
  ['РР', 'Расчет', '', 'o o o o o o o'],
  ['И', 'Инструкция', '', '- - - o o o o'],
  ['Д', 'Прочие документы', '', 'o o o o o o o'],
  ['ЭД', 'Эксплуатационные документы (РЭ, ФО, ПС, ЭТ…)', 'ГОСТ Р 2.601', '- - - o o o o', 'ed'],
  ['РД', 'Ремонтные документы (РК, РС, УК…)', 'ГОСТ 2.602', '- - - o o o o', 'rd']
].map(function (r) { var m = r[3].split(' '), o = { code: r[0], name: r[1], std: r[2], tag: r[4] || '' }; COLS.forEach(function (c, i) { o[c] = m[i]; }); return o; });
var BY = {}; T.forEach(function (r) { BY[r.code] = r; });
var STAGES = { tp: 'Техническое предложение', ep: 'Эскизный проект', tehp: 'Технический проект', rd: 'Рабочая документация' };
var KINDS = { d: 'Деталь', se: 'Сборочная единица', k: 'Комплекс', km: 'Комплект' }, KG = { d: 'детали', se: 'сборочной единицы', k: 'комплекса', km: 'комплекта' };
function col(stage, kind) { return stage === 'rd' ? kind : stage; }
// План комплекта: main — 'draw' | 'model' (деталь) или 'sp' | 'esk' (прочие)
function plan(stage, kind, main) {
  var c = col(stage, kind), out = { must: [], opt: [], no: [] };
  T.forEach(function (r) {
    var v = r[c];
    if (v === 'M2') {
      var isMain = (r.code === 'ЧД' && main === 'draw') || (r.code === 'ЭМД' && main === 'model') || (r.code === 'СП' && main === 'sp') || (r.code === 'ЭСК' && main === 'esk');
      (isMain ? out.must : out.opt).push(Object.assign({ main: isMain }, r));
    } else if (v === 'M') out.must.push(r); else if (v === 'o') out.opt.push(r); else out.no.push(r);
  });
  return out;
}
// Сопоставление кода документа строке таблицы
function rowOf(doc) {
  if (!doc) return null;
  if (BY[doc.code] && doc.code !== 'ЭД' && doc.code !== 'РД') return BY[doc.code];
  if (/2\.701/.test(doc.std || '')) return BY['Схемы'];
  if (/2\.601/.test(doc.std || '')) return BY['ЭД'];
  if (/2\.602/.test(doc.std || '')) return BY['РД'];
  if (doc.code === 'ЛУ' || doc.code === 'УЛ') return { code: doc.code, name: doc.code === 'ЛУ' ? 'Лист утверждения' : 'Удостоверяющий лист', std: 'ГОСТ Р 2.102, п. 4.5', any: true };
  return null;
}
var ASM = /^(СБ|ЭСБ|ВП|ВС|ВД|ВИ|ДП|МЭ|МЧ|ЭСК|СП)$/;
// Проверка списка обозначений. DESIG — модуль обозначений.
function check(lines, stage, DESIG) {
  var prods = {}, order = [], bad = [], seen = {};
  lines.forEach(function (raw) {
    var s = String(raw || '').trim(); if (!s) return;
    s = s.replace(/\.(pdf|docx?|xlsx?|dwg|dxf|step|stp|cdw|spw|m3d|a3d|sldprt|sldasm|slddrw|ipt|iam|idw|frw|grb)$/i, '').replace(/\s*\(.*\)\s*$/, '').replace(/[_\s]+(изм|rev|ред|v)\.?\s*\d+$/i, '').trim();
    var m = s.match(/^([А-ЯЁA-Z]{4}|\d{8}|\d{4})[.\s][^\s]+/); if (m) s = m[0].replace(/\s/g, '');
    var r = DESIG.analyze(s);
    if (r.method !== 'imp' && r.method !== 'obj') { bad.push({ raw: raw, msg: 'не похоже на обозначение по ГОСТ Р 2.201' }); return; }
    var norm = r.norm, base = norm, code = r.doc ? r.doc.code : '';
    if (code) { var i = norm.lastIndexOf(code); if (i > 0) base = norm.slice(0, i).replace(/[.\-]$/, ''); }
    var key = base.replace(/-\d{1,4}$/, ''); // исполнения — к базовому изделию
    if (!prods[key]) { prods[key] = { base: key, docs: [], cls: null }; order.push(key); }
    var P = prods[key], cm = key.match(/^[А-ЯЁ]{4}\.(\d{6})\./) || key.match(/^\d{8}\.(\d{6})\./); if (cm) P.cls = cm[1];
    var full = norm; if (seen[full]) { P.dup = (P.dup || []).concat(full); return; } seen[full] = 1;
    P.docs.push({ raw: String(raw).trim(), norm: norm, code: code, doc: r.doc || null, row: code ? rowOf(r.doc) : null, errs: r.issues.filter(function (x) { return x.sev === 'err'; }) });
  });
  var res = order.map(function (k) { return judge(prods[k], stage); });
  return { products: res, bad: bad };
}
function judge(P, stage, force) {
  var codes = P.docs.map(function (d) { return d.code; }), has = function (c) { return codes.indexOf(c) >= 0; };
  var noCode = P.docs.filter(function (d) { return !d.code; }), issues = [], kind;
  var asm = codes.some(function (c) { return ASM.test(c); }) || P.docs.some(function (d) { return d.row && d.row.tag === 'sch'; });
  var detCls = P.cls && /^7[1-6]/.test(P.cls);
  if (asm) kind = 'se'; else if (detCls) kind = 'd'; else if (has('ЧД') || has('ЭМД')) kind = 'd'; else kind = '?';
  var auto = kind; if (force) kind = force;
  if (asm && detCls && kind !== 'd') issues.push({ sev: 'warn', msg: 'Код классификационной характеристики ' + P.cls + ' — класс деталей (71–76), но в комплекте есть документы сборочной единицы.' });
  var c = stage === 'rd' ? (kind === '?' ? null : kind) : stage;
  // основной документ
  if (stage === 'rd') {
    if (kind === 'd' && !noCode.length && !has('ЧД') && !has('ЭМД')) issues.push({ sev: 'err', msg: 'Нет основного документа детали — чертежа или электронной модели (ГОСТ Р 2.102, п. 5.4).' });
    if (kind !== 'd' && kind !== '?' && !noCode.length && !has('СП') && !has('ЭСК')) issues.push({ sev: 'err', msg: 'Нет основного документа — спецификации или ЭСК (ГОСТ Р 2.102, п. 5.3). Обычно спецификация обозначается без кода: ' + P.base + '.' });
    if (kind === '?' && !noCode.length) issues.push({ sev: 'warn', msg: 'Не найден основной документ (обозначение без кода вида документа).' });
  } else {
    ['ПЗ', { tp: 'ПТ', ep: 'ЭП', tehp: 'ТП' }[stage]].concat(stage === 'tehp' ? ['ВО'] : []).forEach(function (m) {
      if (!has(m)) issues.push({ sev: 'warn', msg: 'Для стадии «' + STAGES[stage] + '» обязателен документ ' + m + ' — ' + BY[m].name + ' (если изделие не входит в более сложное, см. примечание к таблице 1).' });
    });
  }
  if (has('ЧД')) issues.push({ sev: 'note', msg: 'Основной документ рекомендуется обозначать без кода вида: ' + P.base + ' вместо ' + P.base + 'ЧД (п. 5.5).' });
  if (has('СП')) issues.push({ sev: 'note', msg: 'Спецификацию рекомендуется обозначать без кода вида: ' + P.base + ' вместо ' + P.base + 'СП (п. 5.5).' });
  if (has('ЧД') && noCode.length) issues.push({ sev: 'err', msg: 'Два основных документа: ' + P.base + ' и ' + P.base + 'ЧД.' });
  if (has('СП') && noCode.length) issues.push({ sev: 'err', msg: 'Два основных документа: ' + P.base + ' и ' + P.base + 'СП.' });
  if (has('ПЭ3') && !has('Э3')) issues.push({ sev: 'warn', msg: 'Есть перечень элементов ПЭ3, но нет схемы электрической принципиальной Э3.' });
  if (kind === 'se' && stage === 'rd' && !has('СБ') && !has('ЭСБ')) issues.push({ sev: 'note', msg: 'Нет сборочного чертежа (СБ) или электронной модели сборочной единицы (ЭСБ). Стандарт их не требует, но для сборки они обычно нужны.' });
  (P.dup || []).forEach(function (d) { issues.push({ sev: 'warn', msg: 'Повтор: ' + d + '.' }); });
  P.docs.forEach(function (d) {
    d.errs.forEach(function (e) { issues.push({ sev: 'err', msg: d.raw + ': ' + e.msg }); });
    if (d.code && !d.row) { if (!d.doc) issues.push({ sev: 'warn', msg: d.raw + ': код «' + d.code + '» не найден в ГОСТ Р 2.102, 2.601, 2.602, 2.701.' }); return; }
    if (!d.row || d.row.any || !c) return;
    var v = d.row[c];
    if (v === '-') issues.push({ sev: 'err', msg: d.norm + ' — ' + d.row.name + ': для ' + (stage === 'rd' ? 'рабочей документации ' + KG[c] : 'стадии «' + STAGES[stage] + '»') + ' не разрабатывают (таблица 1).' });
  });
  return { base: P.base, kind: kind, auto: auto, docs: P.docs, issues: issues, P: P };
}
var api = { VERSION: '0.1', T: T, BY: BY, COLS: COLS, STAGES: STAGES, KINDS: KINDS, plan: plan, check: check, judge: judge, KG: KG, rowOf: rowOf };
if (typeof module !== 'undefined') module.exports = api; else root.KIT = api;
})(this);
