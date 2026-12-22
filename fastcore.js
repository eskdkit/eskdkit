/* Обозначение крепежа по ГОСТ 1759.0-87 и стандартам на изделия: сборка и разбор условных обозначений */
(function (root) {
  'use strict';
  var VERSION = '0.1';
  function str(v) { return v == null ? '' : String(v).replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
  function fmtN(n) { return String(n).replace('.', ','); }
  function numOf(s) { return parseFloat(String(s).replace(',', '.')); }

  // крупный шаг по ГОСТ 8724
  var COARSE = { 1: 0.25, 1.2: 0.25, 1.4: 0.3, 1.6: 0.35, 2: 0.4, 2.5: 0.45, 3: 0.5, 3.5: 0.6, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5, 33: 3.5, 36: 4, 42: 4.5, 48: 5 };
  // мелкий шаг, принятый в стандартах на крепёж
  var FINE = { 8: [1], 10: [1.25], 12: [1.25, 1.5], 14: [1.5], 16: [1.5], 18: [1.5], 20: [1.5], 22: [1.5], 24: [2], 27: [2], 30: [2], 33: [2], 36: [3], 42: [3], 48: [3] };
  var D_SCREW = [1, 1.2, 1.4, 1.6, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20];
  var D_NONPREF = { 3.5: 1, 14: 1, 18: 1, 22: 1, 27: 1, 33: 1 };
  var CLS_BOLT = ['3.6', '4.6', '4.8', '5.6', '5.8', '6.6', '6.8', '8.8', '9.8', '10.9', '12.9'];
  var CLS_NUT = ['4', '5', '6', '8', '9', '10', '12'];
  // группы материалов болтов, винтов, гаек — ГОСТ 1759.0, табл. 2–4
  var GRP_FAST = { '21': '12Х18Н10Т, 12Х18Н9Т, 10Х17Н13М2Т', '22': '12Х13, 08Х21Н6М2Т', '23': '20Х13, 14Х17Н2', '24': '10Х11Н23Т3МР', '25': '13Х11Н2В2МФ, 25Х1МФ', '26': '07Х16Н6',
    '31': 'АМг5П, АМг5', '32': 'Л63, ЛС59-1', '33': 'Л63, ЛС59-1 антимагнитные', '34': 'БрАМц9-2', '35': 'Д1, Д1П, Д16, Д16П' };
  // группы материалов шайб — ГОСТ 18123-82, табл. 1
  var GRP_WASH = { '01': '08, 08кп, 10, 10кп', '02': 'Ст3, Ст3кп', '03': '15', '04': '20', '05': '35', '06': '45', '11': '40Х, 30ХГСА', '21': '12Х18Н10Т', '22': '20Х13',
    '31': 'АМг5', '32': 'Л63, ЛС59-1', '33': 'Л63 антимагнитная', '34': 'БрАМц9-2', '35': 'Д1', '37': 'АД1', '38': 'М3' };
  // покрытия — ГОСТ 1759.0, табл. 5
  var COAT = { '01': 'цинковое хроматированное', '02': 'кадмиевое хроматированное', '03': 'многослойное медь — никель', '04': 'многослойное медь — никель — хром', '05': 'окисное, пропитанное маслом',
    '06': 'фосфатное, пропитанное маслом', '07': 'оловянное', '08': 'медное', '09': 'цинковое', '10': 'окисное, наполненное хроматами', '11': 'окисное из кислых растворов', '12': 'серебряное', '13': 'никелевое' };
  var COAT_NO_THICK = { '05': 1, '06': 1, '10': 1, '11': 1 }; // химические покрытия: толщину обычно не указывают

  var STD = {
    '7798-70': { kind: 'bolt', name: 'Болт', title: 'Болты с шестигранной головкой класса точности В', d: [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48], ex: [1, 2, 3], acc: null, len: true, s: true, analog: 'ISO 4014, DIN 931 (с резьбой до головки — ISO 4017, DIN 933)', ex1: 'Болт М12-6g×60.58 ГОСТ 7798-70' },
    '17473-80': { kind: 'screw', name: 'Винт', title: 'Винты с полукруглой головкой классов точности А и В', d: D_SCREW, ex: [1, 2], acc: ['А', 'В'], len: true, b: true, analog: '', ex1: 'Винт А.М8-6g×50.48 ГОСТ 17473-80' },
    '17474-80': { kind: 'screw', name: 'Винт', title: 'Винты с полупотайной головкой классов точности А и В', d: D_SCREW, ex: [1, 2], acc: ['А', 'В'], len: true, b: true, analog: 'ISO 2010, DIN 964', ex1: 'Винт А.М8-6g×50.48 ГОСТ 17474-80' },
    '17475-80': { kind: 'screw', name: 'Винт', title: 'Винты с потайной головкой классов точности А и В', d: D_SCREW, ex: [1, 2], acc: ['А', 'В'], len: true, b: true, analog: 'ISO 2009, DIN 963', ex1: 'Винт А.М8-6g×50.48 ГОСТ 17475-80' },
    '1491-80': { kind: 'screw', name: 'Винт', title: 'Винты с цилиндрической головкой классов точности А и В', d: D_SCREW, ex: [1, 2], acc: ['А', 'В'], len: true, b: true, analog: 'ISO 1207, DIN 84', ex1: 'Винт А.М8-6g×50.48 ГОСТ 1491-80' },
    '11738-84': { kind: 'screw', name: 'Винт', title: 'Винты с цилиндрической головкой и шестигранным углублением под ключ класса точности А', d: [3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 33, 36], ex: [1], acc: null, len: true, analog: 'ISO 4762, DIN 912', ex1: 'Винт М8-6g×30.88 ГОСТ 11738-84' },
    '5915-70': { kind: 'nut', name: 'Гайка', title: 'Гайки шестигранные класса точности В', d: [1.6, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48], ex: [1, 2, 3], acc: null, s: true, analog: 'ISO 4032, DIN 934', ex1: 'Гайка М12-6Н.5 ГОСТ 5915-70' },
    '11371-78': { kind: 'washer', name: 'Шайба', title: 'Шайбы (плоские) классов точности А и С', d: [1, 1.2, 1.4, 1.6, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48], ex: [1, 2], acc: ['А', 'С'], analog: 'ISO 7089, DIN 125 (исполнение 2 с фаской — ISO 7090)', ex1: 'Шайба А.12.01.08кп.016 ГОСТ 11371-78' },
    '10450-78': { kind: 'washer', name: 'Шайба', title: 'Шайбы уменьшенные классов точности А и С', d: [1, 1.2, 1.4, 1.6, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48], ex: [1], acc: ['А', 'С'], analog: 'ISO 7092, DIN 433',
      status: 'С 01.01.2023 заменён ГОСТ ISO 7092-2016; восстановлен с 01.09.2023 только для продукции по государственному оборонному заказу.', ex1: 'Шайба 12.01.08кп.016 ГОСТ 10450-78' },
    '6402-70': { kind: 'spring', name: 'Шайба', title: 'Шайбы пружинные', d: [2, 2.5, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 36, 42, 48], ex: [1, 2], analog: 'DIN 127 (по форме близка к исполнению с отогнутыми концами — сверяйте размеры)', ex1: 'Шайба 8Л 65Г 029 ГОСТ 6402-70' }
  };
  var SPRING_TYPES = { '': 'нормальная (Н)', 'Л': 'лёгкая (Л)', 'Т': 'тяжёлая (Т)', 'ОТ': 'особо тяжёлая (ОТ)' };
  var SPRING_MAT = ['65Г', '70', '3Х13', 'БрКМц3-1'];

  /* ---------- сборка ---------- */
  function clsCode(c) { return String(c).replace('.', ''); }
  function coatCode(code, th) { return code ? code + (th ? String(th) : '') : ''; }
  function thread(o) {
    var d = numOf(o.d), p = o.pitch ? numOf(o.pitch) : 0, t = 'М' + fmtN(d);
    if (p && COARSE[d] !== p) t += '×' + fmtN(p);
    if (o.lh) t += 'LH';
    return t;
  }
  // o: { std, acc, ex, d, pitch, lh, tol, len, b, cls, grp, mat, coat, th, s, type (пружинные) }
  function build(o) {
    var S = STD[o.std]; if (!S) return { error: 'Неизвестный стандарт' };
    var ex = +o.ex || 1, parts = [S.name], s = '';
    if (S.kind === 'spring') {
      var p = [S.name];
      if (ex > 1 || o.u) p.push((ex > 1 ? String(ex) : '') + (o.u ? 'У' : ''));
      p.push(fmtN(numOf(o.d)) + (o.type || ''));
      if (o.mat) p.push(o.mat);
      if (o.coat) p.push(coatCode(o.coat, o.th));
      return { text: p.join(' ') + ' ГОСТ ' + o.std, std: o.std };
    }
    if (S.kind === 'washer') {
      var pre = [];
      if (o.std === '11371-78' && ex === 2) pre.push('2');
      else if (o.acc === 'А' && S.acc) pre.push('А');
      pre.push(fmtN(numOf(o.d)));
      if (o.grp) pre.push(o.grp);
      if (o.mat) pre.push(o.mat);
      if (o.coat) pre.push(coatCode(o.coat, o.th));
      return { text: S.name + ' ' + pre.join('.') + ' ГОСТ ' + o.std, std: o.std };
    }
    var head = (S.acc && o.acc ? o.acc : '') + (ex > 1 ? String(ex) : '');
    s = S.acc && o.acc ? head + '.' + thread(o) : head + thread(o);
    if (o.tol) s += '-' + o.tol;
    if (S.len && o.len) s += '×' + fmtN(numOf(o.len));
    if (S.b && o.b) s += '-' + fmtN(numOf(o.b));
    var tail = [];
    if (o.cls) tail.push(clsCode(o.cls)); else if (o.grp) tail.push(o.grp);
    if (o.mat) tail.push(o.mat);
    if (o.coat) tail.push(coatCode(o.coat, o.th));
    if (tail.length) s += '.' + tail.join('.');
    if (S.s && o.s) s += ' (S' + fmtN(numOf(o.s)) + ')';
    return { text: S.name + ' ' + s + ' ГОСТ ' + o.std, std: o.std };
  }

  /* ---------- разбор ---------- */
  function norm(t) {
    t = str(t).replace(/M(?=\s*\d)/g, 'М').replace(/[–—]/g, '-').replace(/\s*-\s*/g, '-').replace(/ГОСТ\s*/i, 'ГОСТ ').replace(/(\d)\s*,\s*(\d)/g, '$1,$2');
    // знак × — только внутри резьбовой части (М8×1-6g×50), чтобы не трогать марки вроде 3Х13 и 40Х
    return t.replace(/М\s*[\d,.]+(?:\s*[xхХ*×]\s*[\d,.]+)?(?:LH)?(?:-\d[a-hA-HНн]{1,2})?(?:\s*[xхХ*×]\s*[\d,.]+)?/g, function (m) { return m.replace(/\s*[xхХ*×]\s*/g, '×').replace(/\s+/g, ''); });
  }
  function lcTitle(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function stdKey(t) { var m = /ГОСТ\s*(\d{3,5}(?:\.\d+)?)-(\d{2,4})\s*$/.exec(t); return m ? m[1] + '-' + m[2] : ''; }
  function coatParse(c, out, warn) {
    var m = /^(0\d|1[0-3])(\d{0,2})$/.exec(c);
    if (!m) { warn.push('«' + c + '» — не похоже на цифровое обозначение покрытия по ГОСТ 1759.0 (01–13 и толщина в мкм).'); return; }
    out.coat = m[1]; out.th = m[2];
    if (!m[2] && !COAT_NO_THICK[m[1]]) warn.push('Покрытие ' + m[1] + ' (' + COAT[m[1]] + ') указано без толщины: обычно после кода пишут толщину в мкм, например ' + m[1] + '6.');
  }
  function parse(text) {
    var src = str(text), t = norm(src), r = { src: src, parts: [], warn: [], errors: [] };
    var nm = /^(Болт|Винт|Гайка|Шайба|Шпилька|Шуруп|Заклепка|Заклёпка|Штифт)(?=[\s\d.А-ЯA-Z]|$)\s*/i.exec(t);
    if (!nm) { r.errors.push('Не начинается с наименования изделия (Болт, Винт, Гайка, Шайба…).'); return r; }
    r.name = nm[1][0].toUpperCase() + nm[1].slice(1).toLowerCase();
    var rest = t.slice(nm[0].length), adjM = /^((?:[а-яё-]+\s+)+)(?=ГОСТ|DIN|ISO)/.exec(rest);
    if (adjM) rest = rest.slice(adjM[0].length);
    if (/^(ГОСТ\s*(ISO|ИСО|Р\s*ИСО)|DIN|ISO)/i.test(rest)) { r.iso = true; r.warn.push('Обозначение в стиле ISO/DIN («' + rest + '») — инструмент разбирает обозначения по ГОСТ 1759.0. Сверьте его со стандартом вручную.'); return r; }
    r.std = stdKey(rest);
    if (!r.std) { r.errors.push('В конце не найден стандарт вида «ГОСТ 7798-70».'); }
    var S = STD[r.std];
    if (r.std && !S) r.warn.push('ГОСТ ' + r.std + ' пока нет в справочнике инструмента — обозначение разобрано по общим правилам ГОСТ 1759.0, проверить диаметры и исполнения по стандарту нельзя.');
    if (S && S.name.toLowerCase() !== r.name.toLowerCase()) r.errors.push('По ГОСТ ' + r.std + ' изделие называется «' + S.name + '», а не «' + r.name + '».');
    if (S && S.status) r.warn.push('ГОСТ ' + r.std + ': ' + S.status);
    var body = rest.replace(/\s*ГОСТ.*$/, '').trim();
    var kind = S ? S.kind : (r.name === 'Гайка' ? 'nut' : r.name === 'Шайба' ? (/\s/.test(body) ? 'spring' : 'washer') : 'screw');
    r.kind = kind;
    if (kind === 'spring') return parseSpring(body, r, S);
    if (kind === 'washer') return parseWasher(body, r, S);
    return parseThreaded(body, r, S);
  }
  function parseThreaded(body, r, S) {
    var w = r.warn, e = r.errors;
    var sM = /\s*\(S\s*([\d,]+)\)\s*$/.exec(body); if (sM) { r.s = sM[1]; body = body.slice(0, sM.index); }
    var m = /^([АВAB]?)(\d?)\.?(М[\d,]+)(?:×([\d,]+))?(LH)?(?:-(\d[a-hA-HНн]{1,2}))?(?:×([\d,]+))?(?:-([\d,]+))?(?:\.(.*))?$/.exec(body.replace(/A/g, 'А').replace(/B/g, 'В'));
    if (!m) { e.push('Не удалось разобрать часть «' + body + '». Ожидается вид [класс][исполнение].М12×1,25-6g×60.58.016'); return r; }
    r.acc = m[1]; r.ex = m[2] ? +m[2] : 1; r.d = numOf(m[3].slice(1)); r.pitch = m[4] ? numOf(m[4]) : COARSE[r.d]; r.fine = !!m[4]; r.lh = !!m[5]; r.tol = (m[6] || '').replace(/H/g, 'Н').replace(/н/g, 'Н');
    r.len = m[7] ? numOf(m[7]) : null; r.b = m[8] ? numOf(m[8]) : null;
    if (m[4] && m[7] == null && S && S.len && !(FINE[r.d] && FINE[r.d].indexOf(numOf(m[4])) >= 0)) { r.len = numOf(m[4]); r.pitch = COARSE[r.d]; r.fine = false; }
    var tail = m[9] ? m[9].split('.') : [];
    r.parts.push(['Изделие', r.name + (S ? ' — ' + lcTitle(S.title) : '')]);
    if (r.acc) r.parts.push(['Класс точности', r.acc]);
    r.parts.push(['Исполнение', String(r.ex) + (m[2] ? '' : ' (не указывается)')]);
    r.parts.push(['Резьба', 'М' + fmtN(r.d) + ', шаг ' + fmtN(r.pitch || '?') + (r.fine ? ' (мелкий)' : ' (крупный)') + (r.lh ? ', левая' : '')]);
    if (r.tol) r.parts.push(['Поле допуска резьбы', r.tol]);
    if (r.len != null) r.parts.push(['Длина', fmtN(r.len) + ' мм']);
    if (r.b != null) r.parts.push(['Длина резьбы', fmtN(r.b) + ' мм (удлинённая)']);
    var isNut = r.kind === 'nut';
    // класс прочности или группа, марка, покрытие
    var t0 = tail.shift();
    if (t0 != null) {
      var cls = isNut ? (/^(0?\d|1[02])$/.test(t0) ? t0 : null) : (/^(36|46|48|56|58|66|68|88|98|109|129)$/.test(t0) ? t0.replace(/^(\d+)(\d)$/, '$1.$2') : null);
      if (cls) r.cls = cls;
      else if (GRP_FAST[t0]) { r.grp = t0; }
      else if (/^(0\d|1[0-3])\d{0,2}$/.test(t0)) { tail.unshift(t0); }
      else w.push('«' + t0 + '» — не похоже ни на класс прочности, ни на группу материала по ГОСТ 1759.0.');
    }
    if (tail.length && /[А-ЯЁA-Zа-яёa-z]/.test(tail[0])) r.mat = tail.shift();
    if (tail.length) coatParse(tail.shift(), r, w);
    if (tail.length) w.push('Лишняя часть «' + tail.join('.') + '» после покрытия.');
    if (r.cls) r.parts.push(['Класс прочности', r.cls]);
    if (r.grp) r.parts.push(['Группа материала', r.grp + ' — ' + GRP_FAST[r.grp]]);
    if (r.mat) r.parts.push(['Марка материала', r.mat]);
    if (r.coat) r.parts.push(['Покрытие', r.coat + ' — ' + COAT[r.coat] + (r.th ? ', ' + r.th + ' мкм' : '')]); else r.parts.push(['Покрытие', 'без покрытия']);
    if (r.s) r.parts.push(['Размер под ключ', 'S' + r.s + ' (указывают, когда размер отличается от основного)']);
    // проверки
    if (!r.tol) w.push('Не указано поле допуска резьбы (' + (isNut ? '6Н' : '6g') + ' и т. п.). В примерах стандартов оно указывается всегда.');
    else if (isNut ? !/^\d[НG]$/.test(r.tol) : !/^\d[a-h]$/.test(r.tol)) w.push('Поле допуска «' + r.tol + '» — для ' + (isNut ? 'внутренней резьбы гаек обычно 6Н' : 'наружной резьбы обычно 6g, для изделий с покрытием — 6e') + '.');
    if (!r.cls && !r.grp) w.push('Не указан класс прочности (' + (isNut ? '5, 8, 10…' : '4.8, 5.8, 8.8…') + ') или группа материала (21–35).');
    if (r.fine && FINE[r.d] && FINE[r.d].indexOf(r.pitch) < 0) w.push('Шаг ' + fmtN(r.pitch) + ' для М' + fmtN(r.d) + ' нетипичен для крепежа (обычно мелкий шаг ' + FINE[r.d].map(fmtN).join(' или ') + ').');
    if (r.fine && COARSE[r.d] === r.pitch) w.push('Шаг ' + fmtN(r.pitch) + ' — крупный для М' + fmtN(r.d) + ', его в обозначении не указывают.');
    if (!COARSE[r.d]) e.push('Диаметр М' + fmtN(r.d) + ' не из ряда метрических резьб ГОСТ 8724.');
    if (S) {
      if (S.d.indexOf(r.d) < 0) e.push('Диаметра М' + fmtN(r.d) + ' нет в ГОСТ ' + r.std + ' (есть ' + fmtN(S.d[0]) + '–' + fmtN(S.d[S.d.length - 1]) + ' мм).');
      else if (D_NONPREF[r.d]) w.push('М' + fmtN(r.d) + ' в стандарте в скобках — применять не рекомендуется.');
      if (S.ex.indexOf(r.ex) < 0) e.push('Исполнения ' + r.ex + ' в ГОСТ ' + r.std + ' нет (есть ' + S.ex.join(', ') + ').');
      if (S.acc && !r.acc) w.push('Не указан класс точности: ГОСТ ' + r.std + ' предусматривает классы ' + S.acc.join(' и ') + ', и в примерах стандарта класс пишут всегда («' + S.ex1.replace(/^\S+ /, '').replace(/ ГОСТ.*/, '') + '»).');
      if (!S.acc && r.acc) w.push('Класс точности в ГОСТ ' + r.std + ' один, его не указывают.');
      if (S.len && r.len == null) e.push('Не указана длина (×60 после резьбы).');
      if (!S.len && r.len != null) w.push('Для ' + r.name.toLowerCase() + ' по ГОСТ ' + r.std + ' длина не указывается.');
      if (r.b != null && !S.b) w.push('Длину резьбы в обозначении по ГОСТ ' + r.std + ' не указывают.');
    }
    if (r.mat && r.cls && !isNut && ['8.8', '9.8', '10.9', '12.9'].indexOf(r.cls) < 0) w.push('Марку стали обычно указывают для классов прочности 8.8 и выше; для класса ' + r.cls + ' проверьте, нужна ли она.');
    return r;
  }
  function parseWasher(body, r, S) {
    var w = r.warn, e = r.errors, tk = body.replace(/A/g, 'А').replace(/C/g, 'С').split('.');
    r.parts.push(['Изделие', r.name + (S ? ' — ' + lcTitle(S.title) : '')]);
    if (/^[АС]$/.test(tk[0])) { r.acc = tk.shift(); }
    if (/^2$/.test(tk[0]) && tk.length > 2 && /^\d/.test(tk[1])) { r.ex = 2; tk.shift(); } else r.ex = 1;
    if (!/^[\d,]+$/.test(tk[0] || '')) { e.push('Не найден диаметр крепёжной детали (Шайба А.12.01.08кп.016).'); return r; }
    r.d = numOf(tk.shift());
    if (tk.length && GRP_WASH[tk[0]] && tk.length >= 1 && !/^(0\d|1[0-3])\d{1,2}$/.test(tk[0] + (tk[1] || '').slice(0, 0))) r.grp = tk.shift();
    if (tk.length && /[А-ЯЁA-Zа-яёa-z]/.test(tk[0])) r.mat = tk.shift();
    if (tk.length) coatParse(tk.shift(), r, w);
    if (tk.length) w.push('Лишняя часть «' + tk.join('.') + '».');
    if (r.acc) r.parts.push(['Класс точности', r.acc]);
    r.parts.push(['Исполнение', String(r.ex)]);
    r.parts.push(['Для крепёжной детали', 'М' + fmtN(r.d)]);
    if (r.grp) r.parts.push(['Группа материала', r.grp + ' — ' + GRP_WASH[r.grp]]);
    if (r.mat) r.parts.push(['Марка материала', r.mat]);
    r.parts.push(['Покрытие', r.coat ? r.coat + ' — ' + COAT[r.coat] + (r.th ? ', ' + r.th + ' мкм' : '') : 'без покрытия']);
    if (!r.grp) w.push('Не указана группа материала по ГОСТ 18123 (01 — сталь 08кп, 02 — Ст3, 21 — 12Х18Н10Т…).');
    if (S) {
      if (S.d.indexOf(r.d) < 0) e.push('Диаметра ' + fmtN(r.d) + ' нет в ГОСТ ' + r.std + '.');
      if (S.ex.indexOf(r.ex) < 0) e.push('Исполнения ' + r.ex + ' в ГОСТ ' + r.std + ' нет.');
    }
    if (r.grp && r.mat && GRP_WASH[r.grp] && GRP_WASH[r.grp].toLowerCase().indexOf(r.mat.toLowerCase()) < 0) w.push('Марка ' + r.mat + ' не входит в группу ' + r.grp + ' (' + GRP_WASH[r.grp] + ').');
    return r;
  }
  function parseSpring(body, r, S) {
    var w = r.warn, e = r.errors, tk = body.split(' ');
    r.parts.push(['Изделие', r.name + ' — шайба пружинная']);
    r.ex = 1;
    var DRE = /^([\d,]+)(Л|Т|ОТ|Н)?$/;
    if (/^2[УуY]?$/.test(tk[0]) && DRE.test(tk[1] || '')) { r.ex = 2; r.u = /[УуY]/.test(tk[0]); tk.shift(); }
    else if (/^[УуY]$/.test(tk[0]) && DRE.test(tk[1] || '')) { r.u = true; tk.shift(); }
    var dm = DRE.exec(tk[0] || '');
    if (!dm) { e.push('Не найден диаметр (Шайба 8Л 65Г 029).'); return r; }
    tk.shift(); r.d = numOf(dm[1]); r.type = dm[2] || '';
    if (r.u) w.push('Буква «У» — шайба с размерами в скобках; по примечанию к ГОСТ 6402-70 такие шайбы допускалось применять до 01.01.85. В новых документах их не применяют.');
    if (r.type === 'Н') w.push('Тип «Н» (нормальная) в обозначении не пишут.');
    if (tk.length && !/^\d+$/.test(tk[0])) r.mat = tk.shift();
    if (tk.length) coatParse(tk.shift(), r, w);
    r.parts.push(['Исполнение', String(r.ex) + (r.u ? ', размеры в скобках (У)' : '')]);
    r.parts.push(['Для крепёжной детали', 'М' + fmtN(r.d)]);
    r.parts.push(['Тип', SPRING_TYPES[r.type === 'Н' ? '' : r.type] || r.type]);
    if (r.mat) r.parts.push(['Материал', r.mat]);
    r.parts.push(['Покрытие', r.coat ? r.coat + ' — ' + COAT[r.coat] + (r.th ? ', ' + r.th + ' мкм' : '') : 'без покрытия']);
    if (!r.mat) w.push('Не указан материал (65Г, 70, 3Х13).');
    else if (SPRING_MAT.indexOf(r.mat) < 0) w.push('Материал ' + r.mat + ' не из перечня ГОСТ 6402 (65Г, 70, 3Х13, БрКМц3-1).');
    if (S && S.d.indexOf(r.d) < 0) e.push('Диаметра ' + fmtN(r.d) + ' нет в ГОСТ 6402-70.');
    return r;
  }
  // разбор, затем пересборка из разобранных частей — для сравнения с правильной записью
  function suggest(r) {
    if (!r || r.errors.length || r.iso || !STD[r.std]) return '';
    var S = STD[r.std], o = { std: r.std, acc: r.acc || (S.acc ? S.acc[0] : ''), ex: r.ex, d: r.d, pitch: r.fine ? r.pitch : 0, lh: r.lh, len: r.len, b: r.b, cls: r.cls, grp: r.grp, mat: r.mat, coat: r.coat, th: r.th, s: r.s, u: r.u, type: r.type === 'Н' ? '' : r.type };
    if (S.kind === 'screw' || S.kind === 'bolt') o.tol = r.tol || '6g';
    if (S.kind === 'nut') o.tol = r.tol || '6Н';
    if (S.kind === 'washer') o.acc = r.acc || '';
    var b = build(o).text;
    return norm(b) === norm(r.src) ? '' : b;
  }

  var api = { VERSION: VERSION, STD: STD, COARSE: COARSE, FINE: FINE, CLS_BOLT: CLS_BOLT, CLS_NUT: CLS_NUT, GRP_FAST: GRP_FAST, GRP_WASH: GRP_WASH, COAT: COAT, SPRING_TYPES: SPRING_TYPES, SPRING_MAT: SPRING_MAT,
    build: build, parse: parse, suggest: suggest, norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FAST = api;
})(typeof self !== 'undefined' ? self : this);
