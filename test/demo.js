/*
 * Тестова копія застосунку «Графік»: демодані всіх сценаріїв, імітація сервера й панель 🧪.
 * Підключається ДО коду застосунку (test/index.html збирає test/make.sh).
 * Усі імена й телефони вигадані.
 */

/* ───── Сценарій з адреси: ?who=…&day=…&state=…&sw=…&data=… ───── */

var DEMO_OPTS = {
  who: [
    ['brother', 'Брат-проповідник (Коваленко Андрій)'],
    ['presbyter', 'Пресвітер, п\'ятниця №3 (Мельничук Ігор)'],
    ['deacon', 'Диякон (Савчук Петро)'],
    ['host', 'Приймаючий у селі (Ткачук Олег, Любахи)'],
    ['choir', 'Хористка (Бондар Марія, Молодіжний хор)'],
    ['admin', 'Адмін (Левчук Давид) — кнопки заходів і файлів'],
    ['resp', 'Відповідальна за служіння (Гордійчук Оксана) — додає заходи'],
    ['none', 'Брат без жодних дат (Новак Степан)']
  ],
  day: [
    ['tue', 'Звичайний день — Вт 08.12'],
    ['fri', 'П\'ятниця: молитовне + розбір Слова — Пт 11.12'],
    ['zap', 'Перша неділя, «Заповідь» — Нд 06.12'],
    ['many', 'Багато зібрань: служіння, хори, поїздки, акція — Нд 20.12'],
    ['holiday', 'Свято: Різдво — Пт 25.12'],
    ['edge', 'Межа місяців, січень вантажиться — Вт 29.12'],
    ['edge_none', 'Межа місяців, січня ще немає — Вт 29.12']
  ],
  state: [
    ['ok', 'Усе гаразд'],
    ['slow', 'Повільне завантаження (4 с)'],
    ['stale', 'Збережений графік → «Оновлюю…» → свіжий'],
    ['stale_fail', 'Збережений графік, оновити не вдалося'],
    ['empty_tabs', 'Грудень порожній («Очікуйте графік…»)'],
    ['empty', 'У таблиці немає жодного місяця'],
    ['no_telegram', 'Відкрито не з Telegram'],
    ['not_connected', 'Не підключений до бота'],
    ['bad_auth', 'Не вдалося перевірити вхід'],
    ['no_token', 'Бот не налаштований'],
    ['error', 'Помилка сервера'],
    ['month_fail', 'Інший місяць не завантажився (сервер упав після старту)'],
    ['hang', 'Сервер не відповідає взагалі (зависає)']
  ],
  sw: [
    ['choose', 'Є з ким помінятися'],
    ['note', 'Є з ким, з приміткою'],
    ['none', 'Немає з ким'],
    ['pending', 'Запит уже надіслано'],
    ['manual', 'Розсилали вручну («зверніться до Давида»)'],
    ['busy', 'Бот робить розсилку'],
    ['error', 'Помилка'],
    ['gone', 'Запит уже не діє']
  ],
  data: [
    ['normal', 'Звичайні'],
    ['long', 'Складні: довгі імена, порожні місця, 4 + резерв'],
    ['worst', 'Найгірший випадок: довгі імена й села, по батькові, багато подій в один день'],
    ['sparse', 'Майже порожньо: порожні тижні, вкладки без даних, один захід']
  ]
};
var DEMO = (function () {
  var q = {}, s = location.search.replace(/^\?/, '');
  s.split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[kv[0]] = decodeURIComponent(kv[1] || ''); });
  var out = {};
  Object.keys(DEMO_OPTS).forEach(function (k) {
    var ok = DEMO_OPTS[k].some(function (o) { return o[0] === q[k]; });
    out[k] = ok ? q[k] : DEMO_OPTS[k][0][0];
  });
  return out;
})();

/* ───── Підміна Telegram (до коду застосунку) ───── */

(function () {
  var noop = function () {};
  var uid = 'demo_' + DEMO.who;
  window.Telegram = { WebApp: {
    initData: DEMO.state === 'no_telegram' ? '' : 'user=' + encodeURIComponent(JSON.stringify({ id: uid })) + '&hash=demo',
    platform: 'demo', version: '8.0',
    ready: noop, expand: noop, setHeaderColor: noop, setBackgroundColor: noop, setBottomBarColor: noop,
    disableVerticalSwipes: noop, close: function () { alert('У Telegram тут закрився б графік і відкрився чат з ботом.'); },
    BackButton: { onClick: noop, offClick: noop, show: noop, hide: noop }
  } };
})();

/* ───── Люди (вигадані) ───── */

var DM = {
  me: {
    brother: 'Коваленко Андрій', presbyter: 'Мельничук Ігор', deacon: 'Савчук Петро',
    host: 'Ткачук Олег', choir: 'Бондар Марія', admin: 'Левчук Давид', resp: 'Гордійчук Оксана', none: 'Новак Степан'
  },
  preachers: ['Шевчук Василь', 'Бойчук Роман', 'Мороз Олександр', 'Литвин Сергій', 'Кравчук Микола', 'Олійник Павло', 'Марчук Віталій',
    'Гнатюк Іван', 'Павлюк Тарас', 'Ковальчук Юрій', 'Мельник Богдан', 'Захарчук Денис', 'Поліщук Анатолій', 'Ткаченко Віктор', 'Руденко Максим'],
  deacons: ['Лисенко Григорій', 'Стасюк Михайло', 'Гаврилюк Леонід', 'Дмитрук Степан', 'Яковчук Олег'],
  presbyters: ['Вознюк Андрій', 'Сидоренко Василь', 'Кушнір Володимир'],
  villages: [
    ['Бабка', 'Остапчук Микола', '067 000 01 01'], ['Заболоття', 'Матвієнко Олег', '067 000 01 02'],
    ['Любахи', 'Ткачук Олег', '067 000 01 03'], ['Лозки', 'Пилипчук Микола', '067 000 01 04'],
    ['Суховоля', 'Довгалюк Іван', '067 000 01 05'], ['Острів', 'Семенюк Петро', '067 000 01 06']
  ],
  phone: function (name) { var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 10000; return '098 000 ' + ('0' + Math.floor(h / 100)).slice(-2) + ' ' + ('0' + h % 100).slice(-2); },
  choirs: ['Загальний хор', 'Молодіжний хор', 'Сестринський хор', 'Співочий гурт «Світанок»'],
  myChoir: 'Молодіжний хор'
};
DM.today = { tue: '2026-12-08', fri: '2026-12-11', zap: '2026-12-06', many: '2026-12-20', holiday: '2026-12-25', edge: '2026-12-29', edge_none: '2026-12-29' }[DEMO.day];

/* ───── Генерація місяця ───── */

function dIso(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
function dDow(iso) { return new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)).getDay(); }
var D_DOW = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
var D_TITLE = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];

/**
 * Місяць у тому вигляді, як його віддає сервер (до персоналізації).
 * cfg: { y, m, noMz: [дні без зібрань], put: { 'YYYY-MM-DD': [[слот, ім'я]] }, fri: [пресвітери по п'ятницях],
 *        trips: [неділі], tripPut: { 'YYYY-MM-DD': [[село, ім'я]] }, holidays: { iso: назва }, events: [...] }
 */
function genMonth(cfg) {
  var y = cfg.y, m = cfg.m, last = new Date(y, m, 0).getDate(), mo = { key: dIso(y, m, 1).slice(0, 7), title: D_TITLE[m - 1] + ' ' + y,
    mz: [], trips: [], sermons: [], choir: [], events: [] };
  var pi = cfg.seed || 0, di = cfg.seed || 0, fi = 0, sundays = 0;
  var nextP = function () { return DM.preachers[pi++ % DM.preachers.length]; };
  for (var d = 1; d <= last; d++) {
    var iso = dIso(y, m, d), w = dDow(iso), hol = (cfg.holidays || {})[iso];
    /* Молитовні: Пн, Вт, Чт, Пт, Сб — диякон + проповідник (№1/№2 по черзі), у п'ятницю ще пресвітер №3. */
    if ([1, 2, 4, 5, 6].indexOf(w) >= 0 && (cfg.noMz || []).indexOf(d) < 0) {
      var dc = DM.deacons[di++ % DM.deacons.length], pr = nextP();
      var ppl = d % 2 ? [dc, pr] : [pr, dc];
      if (w === 5) ppl.push((cfg.fri || DM.presbyters)[fi++ % (cfg.fri || DM.presbyters).length]);
      mo.mz.push({ date: iso, dow: D_DOW[w], time: w === 5 ? '19:00' : '18:30', people: ppl });
    }
    /* Неділя: ранок, день, вечір. Перша неділя (хліболамання): ранок і день — 3 проповідники без резерву. */
    if (w === 0 || hol) {
      var items, first = w === 0 && d <= 7;
      if (hol) items = [{ svc: 'Ранок', time: '10:00', people: crew(3, true) }, { svc: 'Вечір', time: '17:00', people: crew(2, true) }];
      else items = [
        { svc: 'Ранок', people: crew(first ? 3 : 2 + (sundays % 3), !first) },
        { svc: 'День', people: crew(first ? 3 : 2, !first) },
        { svc: 'Вечір', people: crew(2, true) }
      ];
      var sd = { date: iso, items: items };
      if (hol) sd.holiday = hol;
      mo.sermons.push(sd);
      mo.choir.push({ date: iso, items: hol
        ? [{ svc: 'Ранок', choir: DM.choirs[0] }, { svc: 'Вечір', choir: DM.myChoir }]
        : [{ svc: 'Ранок', choir: DM.choirs[sundays % 3] }, { svc: 'Вечір', choir: DM.choirs[(sundays + 1) % 3] }] });
      if (w === 0) sundays++;
    }
    /* Середа: розбір Слова — 1 проповідник + резерв. */
    if (w === 3) mo.sermons.push({ date: iso, items: [{ svc: 'Середа', people: crew(1, true) }] });
  }
  function crew(n, res) {
    var out = [];
    for (var i = 1; i <= n; i++) out.push({ n: String(i), name: nextP() });
    if (res) out.push({ n: 'Р', name: nextP() });
    return out;
  }
  /* Поїздки: дві останні неділі, по одному в кожне село. */
  (cfg.trips || []).forEach(function (iso) {
    mo.trips.push({ date: iso, rows: DM.villages.map(function (v) { return { village: v[0], name: nextP(), host: v[1], hostPhone: v[2] }; }) });
  });
  /* Точкові заміни, щоб «я» мав потрібні дати. */
  Object.keys(cfg.put || {}).forEach(function (iso) {
    var day = mo.mz.filter(function (x) { return x.date === iso; })[0];
    if (day) cfg.put[iso].forEach(function (p) { day.people[p[0]] = p[1]; });
  });
  Object.keys(cfg.svcPut || {}).forEach(function (iso) {
    var sd = mo.sermons.filter(function (x) { return x.date === iso; })[0];
    if (sd) cfg.svcPut[iso].forEach(function (p) { sd.items[p[0]].people[p[1]].name = p[2]; });
  });
  Object.keys(cfg.tripPut || {}).forEach(function (iso) {
    var s = mo.trips.filter(function (x) { return x.date === iso; })[0];
    if (s) cfg.tripPut[iso].forEach(function (p) { s.rows[p[0]].name = p[1]; });
  });
  Object.keys(cfg.choirPut || {}).forEach(function (iso) {
    var c = mo.choir.filter(function (x) { return x.date === iso; })[0];
    if (!c) { c = { date: iso, items: [] }; mo.choir.push(c); mo.choir.sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
    cfg.choirPut[iso].forEach(function (it) { c.items.push(it); });
  });
  mo.events = (cfg.events || []).map(function (e, i) { e.row = i + 2; return e; });
  return mo;
}

var ME = DM.me;
function buildDb() {
  var db = {};
  if (DEMO.data === 'worst') worstPeople();
  db['2026-11'] = genMonth({ y: 2026, m: 11, seed: 3, trips: ['2026-11-22', '2026-11-29'],
    put: { '2026-11-10': [[0, ME.brother]], '2026-11-17': [[1, ME.deacon]], '2026-11-20': [[0, ME.admin]] },
    tripPut: { '2026-11-22': [[1, ME.brother]] },
    events: [
      { date: '2026-11-14', time: '16:00–18:00', title: 'Сестринське зібрання', place: 'ДЦ, 2 поверх', who: 'Сестри церкви' },
      { date: '2026-11-28', time: '10:00', title: 'Прибирання території', place: 'Молитовний дім', who: 'Усі охочі', note: 'Візьміть рукавиці.' }
    ] });
  db['2026-12'] = genMonth({ y: 2026, m: 12, seed: 0,
    noMz: [24, 25, 26, 31], holidays: { '2026-12-25': 'Різдво Христове', '2026-12-26': 'Різдво Христове' },
    fri: [DM.presbyters[0], ME.presbyter, DM.presbyters[2]],
    trips: ['2026-12-20', '2026-12-27'],
    put: {
      '2026-12-03': [[1, ME.brother]], '2026-12-15': [[0, ME.brother]], '2026-12-29': [[1, ME.brother]],
      '2026-12-01': [[0, ME.deacon]], '2026-12-10': [[1, ME.deacon]], '2026-12-22': [[0, ME.deacon]],
      '2026-12-14': [[1, ME.admin]], '2026-12-08': [[0, ME.admin]]
    },
    svcPut: {
      '2026-12-06': [[0, 0, ME.presbyter], [1, 2, ME.brother]],
      '2026-12-13': [[0, 1, ME.brother]],
      '2026-12-20': [[2, 0, ME.presbyter], [0, 2, ME.admin]],
      '2026-12-27': [[0, 2, ME.brother]] /* резерв */
    },
    tripPut: { '2026-12-20': [[5, ME.admin]], '2026-12-27': [[1, ME.brother]] },
    choirPut: { '2026-12-19': [{ svc: 'Субота', choir: DM.choirs[3] }], '2026-12-31': [{ svc: 'Четвер', choir: DM.myChoir }] },
    events: [
      { date: '2026-12-05', time: '16:00–18:00', title: 'Сестринське зібрання', place: 'ДЦ, 2 поверх', who: 'Сестри церкви', resp: 'Бондар Марія', min: 'Сестринське' },
      { date: '2026-12-11', time: '17:00', title: 'Розбір Слова: Послання до филип\'ян', place: 'Молитовний дім', note: 'Веде Мельничук Ігор' },
      { date: '2026-12-14', end: '2026-12-20', title: 'Акція «Різдвяний кошик»', place: 'Фойє молитовного дому', who: 'Усі охочі',
        note: 'Приносьте продукти й речі для самотніх людей. Пакування — у суботу 19.12 о 10:00.' },
      { date: '2026-12-18', time: '12:00', title: 'БА «Серце в долонях»', place: 'ДЦ, 2 поверх', who: 'Для людей з особливими потребами', min: 'Соціальне',
        resp: 'Левчук Давид', note: 'Захід у рамках благодійної акції (БА) «Серце в долонях». Спів, гостина і подарунки.' },
      { date: '2026-12-19', time: '17:00–19:30', title: 'Вечір молоді', place: 'ДЦ, 2 поверх', who: 'Молодь', resp: 'Гордійчук Оксана', min: 'Молодіжне' },
      { date: '2026-12-20', time: '10:00–12:00', title: 'Різдвяний урок', place: 'ДЦ, 1 поверх', who: 'Діти церкви', resp: 'Шевчук Василь', min: 'Освіта' },
      { date: '2026-12-31', time: '22:00–00:30', title: 'Новорічне зібрання', place: 'Молитовний дім', who: 'Уся церква' }
    ] });
  /* Служіння без проповідників — примітка з «–» замість номера (як «Різдвяне дитяче служіння» 27.12, Давид 01.12.2026) */
  db['2026-12'].sermons.forEach(function (sd) {
    if (sd.date !== '2026-12-27') return;
    sd.holiday = 'Різдво Христове';
    sd.items[1] = { svc: 'День', people: [{ n: '–', name: 'Різдвяне дитяче служіння' }] };
  });
  if (DEMO.day === 'edge') db['2027-01'] = genMonth({ y: 2027, m: 1, seed: 7, noMz: [1],
    put: { '2027-01-02': [[0, ME.deacon]], '2027-01-05': [[1, ME.brother]] },
    events: [{ date: '2027-01-07', time: '10:00', title: 'Різдвяне служіння', place: 'Молитовний дім', who: 'Уся церква' }] });
  if (DEMO.data === 'long') makeHard(db['2026-12']);
  if (DEMO.data === 'worst') makeWorst(db['2026-12']);
  if (DEMO.data === 'sparse') makeSparse(db['2026-12']);
  if (DEMO.state === 'empty_tabs') db['2026-12'] = { key: '2026-12', title: 'Грудень 2026', mz: [], trips: [], sermons: [], choir: [], events: [] };
  return db;
}

/** Складні дані: довгі імена, порожні місця, 4 проповідники + резерв, довгі назви заходів. */
function makeHard(mo) {
  var LONG = ['Костянтинопольський Олександр-Максиміліан', 'Новоград-Волинський Вʼячеслав', 'Шевчук-Іваненко Святослав Петрович'];
  mo.mz.forEach(function (d, i) {
    if (i % 4 === 1) d.people[d.people[0] === ME.brother ? 1 : 0] = LONG[i % 3];
    if (d.date === '2026-12-09' || d.date === '2026-12-12') d.people = [];
    if (d.date === '2026-12-16') d.people = [d.people[0]];
  });
  mo.sermons.forEach(function (d) {
    if (d.date === '2026-12-13') d.items[0].people = [
      { n: '1', name: LONG[0] }, { n: '2', name: ME.brother }, { n: '3', name: LONG[1] }, { n: '4', name: LONG[2] }, { n: 'Р', name: 'Литвин Сергій' }];
    if (d.date === '2026-12-20') d.items[1].people = [];
  });
  mo.trips.forEach(function (s) { s.rows[0].name = LONG[0]; s.rows[3].name = ''; });
  mo.choir.forEach(function (c, i) { if (i === 1) c.items[0].choir = 'Об\'єднаний хор молодіжного й сестринського служіння'; });
  mo.events.forEach(function (e, i) {
    if (i === 1) e.title = 'Розбір Слова: Послання апостола Павла до филип\'ян, розділи 1–4, з обговоренням у групах';
    if (i === 3) e.note = 'Програма: спів, свідчення, гра, чай. Кожен може запросити друга. Збір о 16:30 біля входу в ДЦ; хто приїде пізніше — підходьте одразу на другий поверх. Тривалість — до 19:30, але може затягнутися.';
  });
}

/*
 * Найгірший реалістичний випадок (break-ui, 01.12.2026). Обмежень довжини в таблиці й Apps Script немає,
 * тому значення — правдоподібні, а не «аааа…»: подвійні прізвища, по батькові, апостроф, зайві пробіли з таблиці,
 * довгі назви сіл, хорів і заходів, багато зібрань в один день (Нд 20.12), захід через межу місяців, приймаючий без телефону.
 */
var WORST = ['Костянтинопольський Олександр', 'Шевчук-Іваненко Святослав Петрович', 'Кухарець Олександр Володимирович',
  'Мар\'янчук Мар\'ян', 'Ус Ян', '  Вікулов   Андрій ', 'Вишневецький-Корибут Максиміліан'];
function worstPeople() {
  ME.brother = 'Дзюбенко-Здоровецький Вʼячеслав Олександрович'; /* «я» — найдовше ім'я, з кнопкою «Помінятись» */
  DM.villages = [
    ['Велике Вербче', 'Матвієнко-Остапчук Олександр', '067 000 01 01'], ['Заболоття', 'Матвієнко Олег', '067 000 01 02'],
    ['Любахи', 'Ткачук Олег', '067 000 01 03'], ['Лозки', 'Пилипчук Микола', '067 000 01 04'],
    ['Суховоля', 'Довгалюк Іван', ''], /* приймаючий без телефону */
    ['Нова Рафалівка', 'Семенюк Петро', '067 000 01 06']
  ];
}
function isDemoMe(n) { return Object.keys(ME).some(function (k) { return ME[k] === n; }); }
function makeWorst(mo) {
  var W = WORST;
  mo.mz.forEach(function (d, i) {
    d.people = d.people.map(function (p, k) { return isDemoMe(p) ? p : W[(i * 2 + k) % W.length]; });
    if (d.date === '2026-12-12') d.people = [];
    if (d.date === '2026-12-22') d.people = [W[6]];
  });
  var P = function (n, name) { return { n: n, name: name }; };
  mo.sermons.forEach(function (d) {
    if (d.date === '2026-12-13' || d.date === '2026-12-20') d.items = [
      { svc: 'Ранок', people: [P('1', W[1]), P('2', W[0]), P('3', ME.brother), P('4', W[2]), P('Р', W[6])] },
      { svc: 'День', people: [P('1', W[5]), P('2', W[3]), P('3', W[4]), P('4', ME.admin), P('Р', W[1])] },
      { svc: 'Вечір', people: [P('1', ME.presbyter), P('2', W[2]), P('Р', W[0])] }
    ];
    if (d.date === '2026-12-16') d.items[0].people = [P('1', W[2]), P('Р', W[1])];
  });
  mo.sermons.push({ date: '2026-12-31', holiday: 'Новорічне служіння подяки', items: [{ svc: 'Вечір', time: '22:00', people: [P('1', W[1]), P('2', ME.brother), P('Р', W[3])] }] });
  mo.trips.forEach(function (s) {
    s.rows[0].name = W[0]; s.rows[2].name = W[1]; s.rows[3].name = '';
    if (s.date === '2026-12-27') { s.rows[1].name = W[3]; s.rows[5].name = ME.brother; }
  });
  mo.choir.forEach(function (c) {
    if (c.date === '2026-12-20') c.items = [
      { svc: 'Ранок', choir: 'Об\'єднаний хор молодіжного, сестринського та дитячого служіння' },
      { svc: 'День', choir: 'Співочий гурт «Світанок» і гості з Рівного' },
      { svc: 'Вечір', choir: DM.myChoir },
      { svc: 'Різдвяна програма для дітей і батьків', choir: 'Дитячий хор недільної школи' }
    ];
  });
  mo.events = [
    { date: '2026-12-05', time: '16:00–18:00', title: 'Сестринське зібрання', place: 'ДЦ, 2 поверх', who: 'Сестри церкви' },
    { date: '2026-12-14', end: '2026-12-20', title: 'Акція «Різдвяний кошик»', place: 'Фойє молитовного дому', who: 'Усі охочі',
      note: 'Приносьте продукти й речі для самотніх людей. Пакування — у суботу 19.12 о 10:00.' },
    { date: '2026-12-20', time: '9:00', title: 'Молитовний сніданок для братів', place: 'Їдальня молитовного дому', who: 'Брати церкви' },
    { date: '2026-12-20', time: '15:00–17:30', title: 'Хрещення: підготовча бесіда для тих, хто бажає прийняти водне хрещення навесні',
      place: 'ДЦ, 2 поверх, мала зала (вхід з боку парковки)', who: 'Усі, хто подав заяву на хрещення, і їхні наставники', resp: 'Шевчук-Іваненко Святослав Петрович' },
    { date: '2026-12-20', time: '16:00–18:00', title: 'Семінар для вчителів недільної школи та помічників «Як говорити з дітьми про Різдво»',
      place: 'Молитовний дім', who: 'Вчителі недільної школи, помічники та всі, хто хоче долучитися', note: 'Веде ' + W[1] },
    { date: '2026-12-28', end: '2027-01-03', title: 'Різдвяний табір для підлітків «Світло у темряві»', place: 'Табір «Сосновий бір», с. Нова Рафалівка',
      who: 'Підлітки 12–17 років' },
    { date: '2026-12-31', time: '22:00–00:30', title: 'Новорічне зібрання', place: 'Молитовний дім', who: 'Уся церква' }
  ].map(function (e, i) { e.row = i + 2; return e; });
}

/** Майже порожньо: два тижні без молитовних, без проповідей, хорів і поїздок, лише один захід за місяць. */
function makeSparse(mo) {
  mo.mz = mo.mz.filter(function (d) { return d.date < '2026-12-06' || d.date >= '2026-12-21'; });
  mo.sermons = []; mo.choir = []; mo.trips = [];
  mo.events = [{ date: '2026-12-19', time: '17:00–19:30', title: 'Вечір молоді', place: 'ДЦ, 2 поверх', who: 'Молодь', row: 2 }];
}

/** Персоналізація, як на сервері: свої дати (mine), приймаючому — хто приїде і його телефон. */
function personalize(mo, who) {
  var me = ME[who], c = JSON.parse(JSON.stringify(mo));
  (c.sermons || []).forEach(function (d) { d.items.forEach(function (it) { it.people.forEach(function (p) { p.mine = p.name === me; }); }); });
  (c.choir || []).forEach(function (d) { d.items.forEach(function (it) { it.mine = who === 'choir' && it.choir === DM.myChoir; }); });
  (c.trips || []).forEach(function (s) {
    s.rows.forEach(function (r) {
      var host = r.host, hostPhone = r.hostPhone;
      delete r.host; delete r.hostPhone;
      if (r.name && r.name === me) { r.mine = true; r.host = host; r.hostPhone = hostPhone; }
      if (host === me) { r.iHost = true; if (r.name) r.phone = DM.phone(r.name); }
    });
  });
  return c;
}

/* ───── Імітація сервера ───── */

var DB = null;
function demoIndex() {
  if (DEMO.state === 'empty') return [];
  return Object.keys(DB).sort().map(function (k) { return { key: k, title: DB[k].title }; });
}
function demoReply(month) {
  return { ok: true, me: ME[DEMO.who], admin: DEMO.who === 'admin', evAdmin: DEMO.who === 'admin' || DEMO.who === 'resp', people: DEMO.who === 'admin' || DEMO.who === 'resp' ? demoPeople() : undefined,
    today: DM.today, bot: 'https://t.me/blagodat_grafik_bot',
    current: DM.today.slice(0, 7), index: demoIndex(), months: month && DB[month] ? [demoLinks(personalize(DB[month], DEMO.who))] : [] };
}
function later(ms, f) { setTimeout(f, ms); }

function demoApi(extra, cb) {
  cb = apiGuard(cb, null, apiWait(extra)); /* та сама межа очікування, що й у справжньому api() */
  if (extra.swap) return demoSwap(extra.swap, cb);
  if (extra.action === 'event') return later(900, function () { cb(demoEvent(extra.req)); });
  if (extra.action === 'choirFile') return later(1500, function () { cb({ ok: true }); });
  if (DEMO.state === 'hang') return; /* Apps Script так і не відповів */
  if (DEMO.state === 'month_fail' && extra.month) return later(1200, function () { cb({ ok: false, reason: 'error' }); });
  var fail = { not_connected: 1, bad_auth: 1, no_token: 1, error: 1 };
  if (fail[DEMO.state]) return later(600, function () { cb({ ok: false, reason: DEMO.state }); });
  if (DEMO.state === 'stale_fail') return later(2000, function () { cb({ ok: false, reason: 'error' }); });
  var first = !extra.month, month = extra.month || DM.today.slice(0, 7);
  var wait = first ? { slow: 4000, stale: 2500 }[DEMO.state] || 500 : month === '2027-01' ? 1800 : 700;
  later(wait, function () { cb(demoReply(DEMO.state === 'empty' ? '' : month)); });
}

/** Контакти для підказок і посилань (у справжньому сервері — «Бот: контакти»). Гордійчука в контактах немає — його ім'я без посилання. */
function demoPeople() {
  var all = [].concat(DM.preachers, DM.deacons, DM.presbyters, Object.keys(ME).map(function (k) { return ME[k]; }));
  return all.filter(function (n, i) { return all.indexOf(n) === i; }).sort(function (a, b) { return a.localeCompare(b, 'uk'); });
}
/** Посилання на чат: справжній сервер бере ім'я користувача Telegram, а без нього — телефон. Тут номери вигадані. */
function demoRespUrl(n) {
  var i = demoPeople().indexOf(n);
  return i < 0 ? '' : 'https://t.me/+38067000' + ('000' + (100 + i)).slice(-4);
}
function demoLinks(mo) { (mo.events || []).forEach(function (e) { if (e.resp) e.respUrl = demoRespUrl(e.resp); else delete e.respUrl; }); return mo; }
/** Та сама перевірка накладок, що й на сервері: той самий час у тому самому місці. */
function demoClash(e, row) {
  var out = [], pk = placeKey(e.place), sp = evSpan(e.date, e.end, e.time);
  Object.keys(DB).forEach(function (k) {
    (DB[k].events || []).forEach(function (x) {
      if (x.row === row || placeKey(x.place) !== pk) return;
      var o = evSpan(x.date, x.end, x.time);
      if (o[0] < sp[1] && sp[0] < o[1]) out.push({ date: x.date, end: x.end || '', time: x.time || '', title: x.title });
    });
  });
  return out;
}

/** Адмін: додати / змінити / видалити захід (лише в пам'яті сторінки). */
function demoEvent(req) {
  var e = req.ev, mk = (e.date || '').slice(0, 7), old = null;
  if (req.op !== 'del' && !req.force) { var cl = demoClash(e, req.row); if (cl.length) return { ok: false, reason: 'clash', clash: cl }; }
  Object.keys(DB).forEach(function (k) { (DB[k].events || []).forEach(function (x) { if (x.row === req.row) old = { k: k, x: x }; }); });
  if (old) DB[old.k].events.splice(DB[old.k].events.indexOf(old.x), 1);
  if (req.op !== 'del') {
    if (!DB[mk]) return { ok: false, reason: 'bad_date' };
    var clean = {}; Object.keys(e).forEach(function (k) { if (e[k]) clean[k] = e[k]; });
    clean.row = old ? old.x.row : 100 + Math.floor(Math.random() * 900);
    DB[mk].events.push(clean);
    DB[mk].events.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  return { ok: true, month: mk };
}

/** «Помінятись»: відповіді сервера для кожного сценарію з панелі. */
var SWD = { pending: null };
function demoSwap(req, cb) {
  var mode = DEMO.sw, kind = SW.req && SW.req.kind;
  var cands = kind === 'T'
    ? [{ i: 0, name: 'Шевчук Василь', text: 'Нд 20.12, поїздка в с. Бабка' }, { i: 1, name: 'Гнатюк Іван', text: 'Нд 27.12, поїздка в с. Лозки' }]
    : [{ i: 0, name: 'Бойчук Роман', text: 'Чт 17.12 о 18:30, другим' }, { i: 1, name: 'Олійник Павло', text: 'Пн 21.12 о 18:30, першим' },
       { i: 2, name: 'Павлюк Тарас', text: 'Сб 19.12 о 18:30, другим' }];
  var choose = { ok: true, state: 'choose', id: 7, cands: cands };
  var res;
  if (req.op === 'open') {
    res = mode === 'choose' ? choose
      : mode === 'note' ? (choose.note = 'Обмін можливий не пізніше ніж за добу і не частіше ніж раз на тиждень.', choose)
      : mode === 'none' ? { ok: true, state: 'choose', id: 7, cands: [] }
      : mode === 'pending' ? { ok: true, state: 'pending', id: 7, b: cands[0].name, to: cands[0].text, at: 'сьогодні 10:30' }
      : mode === 'manual' ? { ok: true, state: 'unavailable' }
      : mode === 'busy' ? { ok: false, reason: 'busy' }
      : mode === 'error' ? { ok: false, reason: 'error' }
      : { ok: true, state: 'gone', text: 'Цей запит уже не діє: брат уже відповів або дата змінилася.' };
  } else if (req.op === 'pick') {
    var c = cands.filter(function (x) { return x.i === req.i; })[0] || cands[0];
    res = { ok: true, state: 'pending', id: 7, b: c.name, to: c.text, at: 'щойно' };
  } else if (req.op === 'resend') {
    res = choose;
  } else {
    res = { ok: true, state: 'cancelled', text: 'Запит скасовано. Ваша дата лишається за вами.' };
  }
  later(req.op === 'open' ? 800 : 600, function () { cb(res); });
}

/* ───── Старт ───── */

function demoStart() {
  DB = buildDb();
  api = demoApi; /* замість справжнього сервера */
  localToday = function () { return DM.today; }; /* «сьогодні» зі сценарію, а не з годинника */
  var store = 'ma_v2_demo_' + DEMO.who;
  try {
    localStorage.setItem('ma_help_tip', '1'); /* одноразову підказку не показуємо, щоб не заважала */
    localStorage.removeItem(store);
    if (DEMO.state === 'stale' || DEMO.state === 'stale_fail') {
      /* «Збережений» графік: той самий місяць, але без заходів і хорів — щоб було видно, що оновилося. */
      var cur = personalize(DB[DM.today.slice(0, 7)], DEMO.who);
      if (DEMO.state === 'stale') { cur.events = []; cur.choir = []; }
      localStorage.setItem(store, JSON.stringify({ me: ME[DEMO.who], bot: 'https://t.me/blagodat_grafik_bot', index: demoIndex(),
        months: [{ key: cur.key, title: cur.title, mz: cur.mz, trips: cur.trips, choir: cur.choir, events: cur.events, sermons: cur.sermons }] }));
    }
  } catch (e) {}
  start();
  demoPanel();
}

/* ───── Панель сценаріїв 🧪 ───── */

function demoPanel() {
  var css = document.createElement('style');
  css.textContent =
    '#app .body.withnav { padding-bottom: calc(160px + max(10px, env(safe-area-inset-bottom))); }' +
    '#dmBtn { position: relative; z-index: 1; display: block; margin: calc(-150px - max(10px, env(safe-area-inset-bottom))) 0 calc(106px + max(10px, env(safe-area-inset-bottom))) max(16px, calc((100vw - 480px) / 2 + 16px));' +
    ' min-height: 44px; padding: 0 16px; border: 1px dashed #b9b3a4; border-radius: 10px; background: none; color: #626b64; font: 600 15px system-ui, sans-serif; }' +
    'body:has(#swapUi.open) #dmBtn, body:has(#edUi.open) #dmBtn, body:has(#helpUi.open) #dmBtn, body:has(#dtUi.open) #dmBtn { display: none; }' +
    '#dmUi { position: fixed; inset: 0; z-index: 50; display: none; }' +
    '#dmUi.open { display: block; }' +
    '#dmUi .sh { position: absolute; inset: 0; background: rgba(10,20,35,.45); }' +
    '#dmUi .pn { position: absolute; left: 0; right: 0; bottom: 0; max-width: 560px; margin: 0 auto; max-height: 88dvh; overflow: auto;' +
    ' background: #fff; border-radius: 18px 18px 0 0; padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); font-family: Inter, system-ui, sans-serif; }' +
    '#dmUi h3 { margin: 0 0 4px; font-size: 18px; font-weight: 800; color: #1b2a3d; }' +
    '#dmUi .hint { font-size: 13px; color: #5b6b80; margin: 0 0 12px; line-height: 1.4; }' +
    '#dmUi label { display: block; font-size: 13px; font-weight: 700; color: #5b6b80; margin: 10px 0 4px; }' +
    '#dmUi select { width: 100%; min-height: 44px; font: 600 16px Inter, system-ui, sans-serif; color: #1b2a3d; border: 1px solid #cfd8e3;' +
    ' border-radius: 12px; padding: 0 10px; background: #f5f7fa; }' +
    '#dmUi .row2 { display: flex; gap: 10px; margin-top: 16px; }' +
    '#dmUi .row2 button { flex: 1; min-height: 48px; border-radius: 12px; font: 800 15px Inter, system-ui, sans-serif; border: 0; }' +
    '#dmUi .go { background: #1f3d63; color: #fff; } #dmUi .rs { background: #eef2f7; color: #1f3d63; }';
  document.head.appendChild(css);
  var b = document.createElement('button');
  b.id = 'dmBtn'; b.textContent = '🧪 Тестові сценарії'; b.setAttribute('aria-label', 'Сценарії тестової копії');
  b.onclick = function () { document.getElementById('dmUi').className = 'open'; };
  document.body.appendChild(b);
  var LBL = { who: 'Хто я', day: 'Сьогодні', state: 'Стан', sw: 'Кнопка «Помінятись»', data: 'Дані' };
  var h = '<div class="sh" onclick="document.getElementById(\'dmUi\').className=\'\'"></div><div class="pn" role="dialog" aria-label="Сценарії">' +
    '<h3>Тестова копія</h3><p class="hint">Дані й імена вигадані, сервер не викликається. Зміни заходів живуть до перезавантаження.</p>';
  Object.keys(DEMO_OPTS).forEach(function (k) {
    h += '<label for="dm_' + k + '">' + LBL[k] + '</label><select id="dm_' + k + '">' + DEMO_OPTS[k].map(function (o) {
      return '<option value="' + o[0] + '"' + (DEMO[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  });
  h += '<div class="row2"><button class="rs" onclick="demoGo(true)">Скинути</button><button class="go" onclick="demoGo(false)">Показати</button></div></div>';
  var ui = document.createElement('div');
  ui.id = 'dmUi'; ui.innerHTML = h;
  document.body.appendChild(ui);
}
/**
 * Перемикач «Демо / Найгірший / Порожньо» (break-ui). Лише в тестовій копії: живе в demo.js,
 * який test/promote.sh прибирає, тож у робочий застосунок не потрапить. Вибір — у адресі (?data=…), тому переживає перезавантаження.
 */
var DATA_BAR = [['normal', 'Демо'], ['worst', 'Найгірший'], ['sparse', 'Порожньо']];
function demoDataBar() {
  var css = document.createElement('style');
  css.textContent =
    '#dmBar { position: fixed; left: 8px; bottom: calc(86px + env(safe-area-inset-bottom)); z-index: 40; display: flex; gap: 2px; padding: 3px;' +
    ' border-radius: 10px; background: #d9dce3; font: 600 12px system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,.15); }' +
    '#dmBar button { border: 0; border-radius: 7px; padding: 6px 9px; background: none; color: #3b4252; font: inherit; }' +
    '#dmBar button.on { background: #fff; color: #1c2230; box-shadow: 0 1px 2px rgba(0,0,0,.15); }' +
    'body:has(#swapUi.open) #dmBar, body:has(#edUi.open) #dmBar, body:has(#helpUi.open) #dmBar, body:has(#dtUi.open) #dmBar, body:has(#dmUi.open) #dmBar { display: none; }';
  document.head.appendChild(css);
  var bar = document.createElement('div');
  bar.id = 'dmBar'; bar.setAttribute('role', 'radiogroup'); bar.setAttribute('aria-label', 'Дані тестової копії');
  bar.innerHTML = DATA_BAR.map(function (o) {
    var on = DEMO.data === o[0];
    return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" onclick="demoData(\'' + o[0] + '\')">' + o[1] + '</button>';
  }).join('');
  document.body.appendChild(bar);
}
function demoData(v) {
  if (v === DEMO.data) return;
  location.href = location.pathname + '?' + Object.keys(DEMO_OPTS).map(function (k) { return k + '=' + (k === 'data' ? v : DEMO[k]); }).join('&');
}
function demoGo(reset) {
  var q = reset ? '' : '?' + Object.keys(DEMO_OPTS).map(function (k) { return k + '=' + document.getElementById('dm_' + k).value; }).join('&');
  location.href = location.pathname + q;
}
