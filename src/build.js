import { icon } from "../icons.js";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import menu from "../menu.js";
const base = readFileSync("src/base.txt", "utf8");
const extract = (a, b) =>
  base.slice(base.indexOf(a), base.indexOf(b, base.indexOf(a)));
const phone =
  '<a class="cta" href="tel:+79870679090">Позвонить в чайхону ↗</a>';
const pic = (img, alt = "", lazy = true) =>
  `<img ${lazy ? 'loading="lazy"' : ""} src="assets/${img}.webp" alt="${alt}">`;
const link = (url, title) => `<a class="line" href="${url}">${title} ↗</a>`;
const pages = [
  ["", "Главная", "hero"],
  ["menu", "Меню", "plov"],
  ["booking", "Выбрать стол", "window"],
  ["about", "О чайхоне", "kazan"],
  ["halls", "Наши залы", "hall"],
  ["banquets", "Банкеты", "banquet"],
  ["breakfast", "Завтраки", "morning"],
  ["family", "Детям", "family"],
  ["gallery", "Галерея", "spread"],
  ["reviews", "Отзывы", "tea"],
  ["contacts", "Контакты", "hall"],
  ["cart", "Корзина", "manty"],
];
const toggle =
  '<button class="toggle" aria-haspopup="dialog"><i></i>Разделы</button>';
const cart = '<a href="cart/">Корзина <span class="count">0</span></a>';
const nav = `<dialog class="directory"><div><button class="close" aria-label="Закрыть">×</button><nav>${pages.map(([slug, name, f]) => `<a data-image="${f}" href="${slug ? slug + "/" : "./"}">${name}</a>`).join("")}</nav></div>${pic("hero")}</dialog>`;
const bar = `<div class="bar">${toggle}<a class="word" href="./">ВАДУД</a><nav><a href="menu/">Меню</a>${cart}<a href="booking/">Выбрать стол ↗</a></nav></div>`;
const footer = extract("<footer", "<dialog")
  .replace("#top", "./")
  .replace('<button data-menu="">Меню</button>', '<a href="menu/">Меню</a>')
  .replace('<a href="#events">Банкеты</a', "" + cart.slice(0, -1))
  .replace("#book", "booking/");
const yandex =
  "https://yandex.ru/maps/org/chaykhona_vadud/182301792920/reviews/";
const gis = "https://2gis.ru/nizhnekamsk/firm/70000001080351404/tab/reviews";
const reviews = `<section class="ratings"><div><small>Хорошее место · 2026</small><h2>Гости <em>о нас</em></h2></div><a href="${yandex}"><strong>5,0</strong>Яндекс Карты ↗</a><a href="${gis}"><strong>4,8</strong>2ГИС ↗</a></section>`;
const reviewDialog = `<dialog id="review" aria-labelledby="reviewTitle">
<div class="row"><h3 id="reviewTitle">Проверить заявку</h3><button class="close" aria-label="Закрыть">×</button></div>
<form autocomplete="off">
<p id="orderSummary"></p>
<label>Имя<input id="guestName" required maxlength="60" placeholder="Как к вам обращаться"></label>
<label>Телефон<input id="guestPhone" type="tel" required maxlength="24" placeholder="+7 900 000-00-00"></label>
<label>Пожелания<textarea id="notes" rows="2" maxlength="400" placeholder="Например, нужен детский стульчик"></textarea></label>
<p class="notice">Заявка останется на этом экране. Для подтверждения позвоните в чайхону.</p>
<p role="alert" id="formAlert"></p><button class="cta" type="submit">Составить заявку ↗</button>
</form>
<div id="localResult" hidden><p class="notice">Заявка не отправлена. Позвоните в «Вадуд», чтобы согласовать детали.</p><p id="resultText"></p><button id="copyOrder" class="line">Скопировать заявку</button> <button class="line" id="editOrder">Изменить</button>${phone}</div></dialog>`;
function page(path, content, title) {
  const depth = path ? path.split("/").length : 0;
  const head = extract("<!doctype", "<body>")
    .replace("<head>", `<head><base href="${"../".repeat(depth) || "./"}">`)
    .replace(
      "<title>",
      `<title>${title || pages.find((p) => p[0] === path)?.[1]} · `,
    );
  if (path) mkdirSync(path, { recursive: true });
  if (path && !content.includes("<h1"))
    content = content.replace(/<h2(.*?)>(.*?)<\/h2>/s, "<h1$1>$2</h1>");
  if (["booking", "cart", "banquets"].includes(path)) content += reviewDialog;
  const html =
    (path === "booking"
      ? head
          .replace("app.js?v=3", "app.js?v=4")
          .replace(
            "</head>",
            '<link rel="stylesheet" href="booking.css"><script type="module" src="booking.js"></script></head>',
          )
      : head) +
    `<body>${path ? bar : bar.replace('class="bar"', 'class="bar floating" inert')}<main>${content}</main>${footer}${nav}<dialog class="viewer"><button class="close" aria-label="Закрыть">×</button><img alt=""><button aria-label="Назад">←</button><button aria-label="Вперёд">→</button></dialog></body></html>`;
  const symbols = {
    "↗": "outward",
    "↓": "down",
    "↑": "up",
    "←": "left",
    "→": "right",
    "×": "close",
  };
  writeFileSync(
    (path ? path + "/" : "") + "index.html",
    html
      .replace(/(app.js|style.css)\?v=\d/g, "$1?v=5")
      .replace("booking.js", "booking.js?v=5")
      .replace("booking.css", "booking.css?v=5")
      .replace(/[↗↓↑←→×]/g, (symbol) => icon(symbols[symbol])),
  );
}
const banner = (file, kicker, title, desc = "", cta = "") =>
  `<section class="poster banner">${pic(file, "", false)}<div><small>${kicker}</small><h2>${title}</h2>${desc ? "<p>" + desc + "</p>" : ""}${cta}</div></section>`;
const split = (file, kicker, title, desc, cta = "", cls = "") =>
  `<section class="split ${cls}">${pic(file)}<div class="copy"><small>${kicker}</small><h2>${title}</h2><p>${desc}</p>${cta}</div></section>`;
const hero = extract('<section class="hero"', '<section class="split"')
  .replace(
    "</picture>",
    '</picture><img class="alternate" alt=""><div class="slides"><button aria-label="Застолье" aria-pressed="true"></button><button aria-label="Зал" aria-pressed="false"></button><button aria-label="Мангал" aria-pressed="false"></button></div>',
  )
  .replace(/<a href="#contacts" class="city".*?<\/a>/, toggle)
  .replace(
    /<nav>[\s\S]*?<\/nav>/,
    '<nav><a href="menu/">Меню</a><a href="halls/">Залы</a><a href="banquets/">Банкеты</a>' +
      cart +
      "</nav>",
  )
  .replace("#book", "booking/")
  .replace("стол ↓", "стол ↗")
  .replace("#contacts", "contacts/")
  .replace(
    /<button class="line" data-menu="">Смотреть меню ↗<\/button>/,
    link("menu/", "Смотреть меню"),
  );
const story = extract('<section class="story"', '<section id="kitchen"')
  .replace(
    '<button aria-pressed="false">Мангал',
    '<button aria-pressed="false">Казан</button><button aria-pressed="false">Мангал',
  )
  .replace("</h2>", "</h2>" + pic("kazan"));
const kitchen = extract('<section id="kitchen"', '<section id="book"')
  .replace(
    '<div class="rail"></div>',
    `<div class="rail">${menu.map((d) => `<a href="menu/${d.file}/"><span>${pic(d.file, d.name)}</span><b>${d.price} ₽</b>${d.name}</a>`).join("")}</div>`,
  )
  .replace(/<button class="line".*?<\/button>/, link("menu/", "Смотреть меню"));
const events = extract(
  '<section id="events"',
  '<section class="split" id="breakfast"',
)
  .replace("#book", "banquets/")
  .replace("Обсудить банкет", "Собрать банкетное меню");
const morning = extract(
  '<section class="split" id="breakfast"',
  "</main>",
).replace(
  /<button class="line".*?<\/button>/,
  link("breakfast/", "Меню завтраков"),
);
const family = split(
  "family",
  "С детьми",
  "Всей<br><em>семьёй</em>",
  "Пока взрослые беседуют за чаем, дети могут поиграть в детской комнате. Для маленьких гостей есть отдельное меню.",
  link("family/", "Детям"),
  "reverse",
);
const intro = `<section id="hall" class="intro"><small>Нижнекамск · проспект Мира, 61Г</small><p>Здесь ломают ${pic("bread")} лепёшку руками, делят плов ${pic("plov")} на всех и подливают <em>чай</em> ${pic("tea")} друг другу.</p>${link("about/", "О чайхоне")}</section>`;
const halls = split(
  "hall",
  "Наши залы",
  "За одним<br><em>столом</em>",
  "Панорамные окна, мягкие полукруглые диваны и отдельный VIP-зал. В чайхоне до 300 мест.",
  link("halls/", "Осмотреть залы"),
);
const bookLink = banner(
  "window",
  "Бронирование",
  "Ваш <em>стол</em>",
  "У окна, в общем зале или отдельно для своей компании.",
  link("booking/", "Выбрать место"),
);
const gallery = (files) =>
  `<div class="gallery">${files.map(([f, n]) => `<button data-photo="${f}">${pic(f, n)}<span>${n} ↗</span></button>`).join("")}</div>`;
const photos = [
  ["hall", "Основной зал"],
  ["tea", "За чаем"],
  ["kazan", "Плов из казана"],
  ["window", "У окна"],
  ["fire", "Мангал"],
  ["banquet", "Банкетный стол"],
  ["family", "Семейный обед"],
  ["spread", "Дастархан"],
  ["morning", "Завтрак"],
  ["bread", "Лепёшка"],
  ["grill", "С мангала"],
  ["dessert", "Утро в чайхоне"],
];
page(
  "",
  hero +
    intro +
    kitchen +
    story +
    halls +
    bookLink +
    events +
    family +
    morning +
    `<section class="album"><div class="row"><h2>Вадуд <em>в кадре</em></h2>${link("gallery/", "Галерея")}</div>${gallery(photos.slice(-3))}</section>` +
    reviews +
    link("reviews/", "Что пишут гости").replace(
      'class="line"',
      'class="line more"',
    ),
);
const meta = (d) =>
  `<div class="foodmeta"><span>≈ ${d.grams} г</span><span>${!d.available ? "Нет в наличии" : d.breakfast ? "Завтрак · 08:00–10:00" : "Основное меню"}</span></div>`;
const grid = (list) =>
  `<div class="catalog">${list.map((d) => `<article data-group="${d.breakfast ? "morning" : "main"}"><a href="menu/${d.file}/">${pic(d.file, d.name)}<h3>${d.name}</h3></a>${meta(d)}<div class="item"><span>${d.price} ₽</span><div data-qty="${d.file}"></div></div></article>`).join("")}</div>`;
page(
  "menu",
  banner("spread", "Халяль · Нижнекамск", "Кухня <em>Вадуда</em>") +
    `<div class="tabs"><button data-filter="all" aria-pressed="true">Все блюда</button><button data-filter="main">Основные</button><button data-filter="morning">Завтраки</button>${cart}</div>` +
    grid(menu),
);
const descriptions = [
  "Золотистый рис с морковью и мясом, целая головка чеснока и острый перец. Из казана прямо на расписной ляган.",
  "Кусочки говяжьей вырезки на углях. К шашлыку — тонкие кольца лука и свежая зелень.",
  "Тонкое тесто и сочная мясная начинка. Готовим на пару и подаём горячими со сметаной.",
  "Густой бульон с мясом, длинная лапша, сладкий перец и зелень.",
  "Творожные сырники с золотистой корочкой, сметаной и ягодами.",
  "Яйца в густом соусе из помидоров и сладкого перца со свежей зеленью.",
];
menu.forEach((d, i) =>
  page(
    "menu/" + d.file,
    `<section class="detail">${pic(d.file, d.name, false)}<div>${link("menu/", "Меню")}<h2>${d.name}</h2><p>${descriptions[i]}</p>${meta(d)}<p class="portion">Вес указан по меню доставки. В зале порция может отличаться. Наличие уточните при звонке.</p><div class="item"><span>${d.price} ₽</span><div data-qty="${d.file}"></div></div>${link("cart/", "Перейти в корзину")}</div></section><h2 class="heading">Ещё <em>к столу</em></h2>` +
      grid(
        menu.filter((x) => x !== d && x.breakfast === d.breakfast).slice(0, 2),
      ),
    d.name,
  ),
);
page(
  "breakfast",
  banner(
    "dessert",
    "Ежедневно · 08:00 — 10:00",
    "Доброе<br><em>утро</em>",
    "Начните утро у панорамного окна с горячего завтрака и чашки чая.",
  ) +
    grid(menu.filter((d) => d.breakfast)) +
    bookLink,
);
page(
  "about",
  banner(
    "spread",
    "Чайхона Вадуд",
    "За одним<br><em>столом</em>",
    "На Востоке дастарханом называют и скатерть, и весь накрытый стол. За ним собирают семью и встречают гостей.",
  ) +
    split(
      "kazan",
      "Узбекская кухня",
      "Из <em>казана</em>",
      "Рис, морковь, мясо и чеснок томятся вместе. Горячий плов подают на большом расписном блюде — лягане.",
      link("menu/plov/", "Плов по-чайхански"),
    ) +
    story +
    halls,
);
page(
  "halls",
  banner(
    "hall",
    "До 300 мест в чайхоне",
    "Наши <em>залы</em>",
    "В основном зале — мягкие диваны, тёплый свет и панорамные окна.",
    link("booking/", "Выбрать стол"),
  ) +
    split(
      "window",
      "Основной зал",
      "У <em>окна</em>",
      "Для неспешного завтрака вдвоём или обеда с видом на город.",
      link("booking/?zone=window", "Выбрать место у окна"),
    ) +
    split(
      "banquet",
      "VIP-зал",
      "Своей<br><em>компанией</em>",
      "Для отдельной встречи или семейного торжества. Вместимость и условия подскажет администратор.",
      link("booking/?zone=vip", "Обсудить VIP-зал"),
      "reverse",
    ) +
    family,
);
page(
  "family",
  banner(
    "family",
    "Семейный обед",
    "Маленьким<br><em>гостям</em>",
    "В чайхоне есть детская комната и уголок для игр.",
  ) +
    split(
      "cakes",
      "Детское меню",
      "Что <em>выбрать</em>",
      "Куриная котлета с пюре, детский бургер или наггетсы. Состав и наличие блюд уточните у официанта. А утром можно заказать сырники на всю семью.",
      link("breakfast/", "Завтраки"),
    ) +
    bookLink,
);
page(
  "gallery",
  '<h2 class="heading">Вадуд <em>в кадре</em></h2>' +
    gallery(photos) +
    link("booking/", "Выбрать стол").replace(
      'class="line"',
      'class="line more"',
    ),
);
page(
  "reviews",
  reviews +
    `<section class="quotes"><blockquote>«Всё вкусно, уютно и тепло и приятная музыка»<br>${link(gis, "Отзыв в 2ГИС")}</blockquote><blockquote>«Потрясающий вид из панорамных окон!»<br>${link(yandex, "Отзыв на Яндекс Картах")}</blockquote></section>` +
    bookLink,
);
page(
  "contacts",
  banner(
    "window",
    "Нижнекамск · 08:00 — 23:00",
    "Мира, <em>61Г</em>",
    "Остановка «Молодёжная», рядом с Рамус Моллом. У чайхоны есть парковка.",
    phone,
  ) +
    `<section class="map"><h2>Как <em>добраться</em></h2><p>Нижнекамск, проспект Мира, 61Г</p><div>${link("https://yandex.ru/maps/org/chaykhona_vadud/182301792920/", "Открыть Яндекс Карты")}${link("https://2gis.ru/nizhnekamsk/firm/70000001080351404", "Посмотреть вход в 2ГИС")}</div></section>`,
);
const calendar =
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>';
const clock =
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
const picker = (id, label, mark) =>
  `<button id="${id}" aria-haspopup="dialog">${mark}<span>${label}<strong></strong></span><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>`;
page(
  "booking",
  `
<section class="reservation">
<div class="res-title"><h1>Ваш <em>стол</em></h1><p>Схема зала условная. Бронь подтвердит администратор по телефону.</p></div>
<div class="preferences">
<div class="pickers">${picker("day", "Дата", calendar)}${picker("hour", "Время", clock)}</div>
<div class="party"><label for="party">Гостей</label><button aria-label="На одного меньше">${icon("minus")}</button><input id="party" disabled inputmode="numeric" value="2" maxlength="3"><button aria-label="На одного больше">${icon("plus")}</button></div>
<div class="zones" aria-label="Расположение стола" role="group"><button>Основной зал</button><button>У окна</button><button>VIP-зал</button></div>
</div>
<div class="room"><div class="windows">Панорамные окна</div><div class="tables" role="group" aria-label="Условная схема зала"></div>
<div class="key"><span>Выбран</span><span>Подходит</span><span>Мало мест</span></div></div>
<div class="res-bottom"><div id="choice" aria-live="polite"></div>${link("menu/", "Подобрать блюда")}</div>
</section>
<div id="morningAlert" class="notice" hidden>Завтраки подаём с 08:00 до 10:00. <button class="line" id="setMorning">Выбрать утро</button> или <a class="line" href="cart/">изменить заказ</a></div>
<div class="callbar"><div id="visit"></div><button id="checkVisit">Продолжить ↗</button></div>
<dialog id="picker" aria-labelledby="pickTitle"><div class="row"><h3 id="pickTitle"></h3><button class="close" aria-label="Закрыть">×</button></div><div id="options"></div></dialog>` +
    gallery([photos[0], photos[3], photos[5]]),
);
page(
  "cart",
  `<h2 class="heading">Ваш <em>заказ</em></h2><section class="basket"><div id="basket"></div><div><div class="tabs"><button data-mode="hall" aria-pressed="true">К столику</button><button data-mode="take">С собой</button></div><h3 id="cost"></h3><p id="method"></p><div id="takeaway" hidden><label>Дата самовывоза<input type="date" id="takeDay" required></label><label>Время<select id="takeTime"></select></label></div><p id="cartNote" class="notice" hidden></p><div id="confirm"></div>${link("menu/", "Вернуться в меню")}</div></section>`,
);
page(
  "banquets",
  banner(
    "banquet",
    "Банкеты",
    "Семейные<br><em>праздники</em>",
    "Выберите повод и составьте меню для своей компании.",
  ) +
    `<section class="basket banquet"><div><h2>На <em>всех</em></h2><p>Предварительный расчёт блюд по меню. Напитки, аренда и обслуживание в сумму не входят.</p><label>Дата мероприятия<input type="date" required id="eventDay"></label><label>Повод<select id="event"><option>День рождения</option><option>Семейный праздник</option><option>Корпоратив</option><option>Поминальный обед</option></select></label><p id="advice"></p><label>Гостей<input type="number" id="people" min="1" max="300" value="12"></label></div><div><div id="portions"></div><p id="portionHelp"></p><button id="recalculate" class="line">Подобрать порции заново</button><h3 id="estimate" aria-live="polite"></h3><button id="banquetReview" class="cta">Обсудить банкет ↗</button></div></section>` +
    halls,
);
