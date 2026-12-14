import { icon } from "./icons.js";
import menu from "./menu.js";
const $ = (s) => document.querySelector(s);
const all = (s) => document.querySelectorAll(s);
const money = (n) => n.toLocaleString("ru-RU") + " ₽";
const rail = $(".rail");
all(".arrows button").forEach(
  (b, i) =>
    (b.onclick = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
      const left = i
        ? rail.scrollLeft >= max - 2
          ? 0
          : rail.scrollLeft + step
        : rail.scrollLeft <= 2
          ? max
          : rail.scrollLeft - step;
      rail.scrollTo({
        left,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }),
);
const directory = $(".directory");
all(".toggle").forEach((b) => (b.onclick = () => directory.showModal()));
all(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
all("[data-image]").forEach(
  (a) =>
    (a.onfocus = a.onpointerenter =
      () =>
        (directory.querySelector("img").src =
          "assets/" + a.dataset.image + ".webp")),
);
const viewer = $(".viewer"),
  photos = [...all("[data-photo]")];
let current = 0;
function show(i) {
  current = (i + photos.length) % photos.length;
  const img = photos[current].querySelector("img");
  viewer.querySelector("img").src = img.src;
  viewer.querySelector("img").alt = img.alt;
  if (!viewer.open) viewer.showModal();
}
photos.forEach((b, i) => (b.onclick = () => show(i)));
viewer
  .querySelectorAll("button:not(.close)")
  .forEach((b, i) => (b.onclick = () => show(current + (i ? 1 : -1))));
viewer.onkeydown = (e) => {
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
};
all(".switch button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $(".story").dataset.scene = i;
      $(".story p").textContent = [
        "Заварим чай, пока накрывают на стол",
        "Плов из казана на общий ляган",
        "С мангала прямо к столу",
      ][i];
      all(".switch button").forEach((x) =>
        x.setAttribute("aria-pressed", x === b),
      );
    }),
);
all("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      all("[data-filter]").forEach((x) =>
        x.setAttribute("aria-pressed", x === b),
      );
      all("[data-group]").forEach(
        (x) =>
          (x.hidden =
            b.dataset.filter !== "all" && b.dataset.filter !== x.dataset.group),
      );
    }),
);
const cart = JSON.parse(sessionStorage.getItem("vadud") || "{}");
const sum = (obj) => menu.reduce((n, d) => n + (obj[d.file] || 0) * d.price, 0);
const line = (d) =>
  `<div class="food"><a href="menu/${d.file}/"><img src="assets/${d.file}.webp" alt="">${d.name}<small>${d.price} ₽</small></a><div data-qty="${d.file}"></div></div>`;
const portions = $("#portions");
const amounts = portions ? { plov: 6, kebab: 3, manty: 3 } : cart;
if (portions) {
  portions.innerHTML = menu
    .filter((d) => !d.breakfast)
    .map(line)
    .join("");
  $("#event").onchange = () =>
    ($("#advice").textContent = [
      "Уточните у администратора условия подачи праздничного торта.",
      "Для тихой встречи спросите про VIP-зал.",
      "Обсудите рассадку и время подачи горячих блюд.",
      "Согласуйте время и отдельный стол для близких.",
    ][$("#event").selectedIndex]);
  $("#event").onchange();
  $("#people").oninput = () => {
    const n = +$("#people").value;
    if ($("#people").checkValidity() && n) {
      amounts.plov = Math.ceil(n / 2);
      amounts.kebab = Math.floor(n / 4);
      amounts.manty = n - amounts.plov - amounts.kebab;
      amounts.lagman = 0;
    }
    render();
  };
}
const basket = $("#basket");
function render() {
  all(".count").forEach(
    (el) => (el.textContent = Object.values(cart).reduce((a, b) => a + b, 0)),
  );
  if (basket) {
    basket.innerHTML =
      menu
        .filter((d) => cart[d.file])
        .map(line)
        .join("") || "<p>Вы пока не выбрали блюда.</p>";
    $("#cost").textContent = "Итого " + money(sum(cart));
    $("#confirm").hidden = !sum(cart);
  }
  if (portions)
    $("#estimate").textContent =
      $("#people").checkValidity() && +$("#people").value
        ? money(sum(amounts)) +
          " · " +
          money(Math.round(sum(amounts) / $("#people").value)) +
          " на гостя"
        : "Укажите от 1 до 300 гостей";
  all("[data-qty]").forEach((el) => {
    const key = el.dataset.qty,
      n = amounts[key] || 0,
      name = menu.find((d) => d.file === key).name;
    el.innerHTML = `${n ? '<button aria-label="Убрать ' + name + '" data-step="-1">' + icon("minus") + "</button>" + n : ""}<button aria-label="Добавить ${name}" data-step="1">${n ? "" : "Добавить "}${icon("plus")}</button>`;
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-step]");
  if (!b) return;
  const key = b.parentElement.dataset.qty;
  amounts[key] = Math.max(0, (amounts[key] || 0) + Number(b.dataset.step));
  if (!portions) sessionStorage.setItem("vadud", JSON.stringify(cart));
  render();
  if (!e.detail)
    $(
      `[data-qty="${key}"] [data-step="${amounts[key] ? b.dataset.step : 1}"]`,
    )?.focus();
});
all("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      const hall = b.dataset.mode === "hall";
      all("[data-mode]").forEach((x) =>
        x.setAttribute("aria-pressed", x === b),
      );
      $("#method").textContent = hall
        ? "Подберите место и согласуйте заказ с администратором по телефону."
        : "Уточните время самовывоза и наличие блюд по телефону.";
      $("#confirm").innerHTML = hall
        ? '<a class="cta" href="booking/">Выбрать стол ' +
          icon("outward") +
          "</a>"
        : '<a class="cta" href="tel:+79870679090">Позвонить в чайхону ' +
          icon("outward") +
          "</a>";
    }),
);
$("[data-mode]")?.click();
render();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    Object.assign(cart, JSON.parse(sessionStorage.getItem("vadud") || "{}"));
    render();
    $(".fields")?.dispatchEvent(new Event("input"));
  }
});
if ($("#date")) {
  const date = $("#date"),
    time = $("#time"),
    guests = $("#guests"),
    zone = $("#zone");
  function today() {
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Moscow",
    }).format(new Date());
  }
  date.min = today();
  date.valueAsNumber = Date.parse(date.min) + 86400000;
  for (let h = 8; h < 23; h++)
    for (const m of ["00", "30"]) {
      const value = String(h).padStart(2, "0") + ":" + m;
      time.add(new Option(value, value));
    }
  time.value = "19:00";
  function update() {
    date.min = today();
    for (const o of time.options)
      o.disabled =
        Date.parse(date.value + "T" + o.value + ":00+03:00") <= Date.now();
    if (!time.value || time.selectedOptions[0]?.disabled)
      time.value = [...time.options].find((o) => !o.disabled)?.value || "";
    const day = date.valueAsDate?.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });
    $("#summary").textContent = !date.validity.valid
      ? "Выберите дату с сегодняшнего дня"
      : !time.value
        ? "На сегодня время вышло. Выберите другой день."
        : !guests.validity.valid
          ? "Укажите от 1 до 300 гостей"
          : day +
            ", " +
            time.value +
            " · " +
            zone.value +
            " · Гостей — " +
            guests.value;
  }
  $(".fields").oninput = update;
  update();
  zone.selectedIndex =
    { window: 1, vip: 2 }[new URLSearchParams(location.search).get("zone")] ||
    0;
  const tables = [
    [0, 1, 2],
    [0, 1, 4],
    [0, 1, 6],
    [0, 0, 4],
    [0, 0, 6],
    [0, 0, 8],
    [0, 0, 2],
    [0, 0, 4],
    [0, 2, 12],
  ];
  function plan() {
    update();
    const previous = $('.plan [aria-pressed="true"]')?.dataset.index;
    const fits = ([, z, n]) => z === zone.selectedIndex && n >= +guests.value;
    const active =
      previous !== undefined && fits(tables[previous])
        ? Number(previous)
        : tables.findIndex(fits);
    $(".plan").innerHTML = tables
      .map(
        ([, z, n], i) =>
          `<button ${n < +guests.value ? "disabled" : ""} data-index="${i}" aria-pressed="${i === active}">${z === 2 ? "VIP" : "Стол " + (i + 1)}<small>до ${n}</small></button>`,
      )
      .join("");
    const select = (i) => {
      all("[data-index]").forEach((b, j) =>
        b.setAttribute("aria-pressed", j === i),
      );
      $("#seat").textContent =
        (i < 0
          ? "Уточните размещение компании у администратора"
          : (i === 8 ? "VIP-зал" : "Стол " + (i + 1)) +
            " · до " +
            tables[i][2] +
            " гостей") + (sum(cart) ? " · Блюда на " + money(sum(cart)) : "");
    };
    select(active);
    all("[data-index]").forEach(
      (b, i) =>
        (b.onclick = () => {
          zone.selectedIndex = tables[i][1];
          update();
          select(i);
        }),
    );
  }
  $(".fields").oninput = plan;
  plan();
}
if ($(".hero")) {
  const topbar = $(".floating");
  new IntersectionObserver(
    ([entry]) => {
      topbar.inert = entry.isIntersecting;
    },
    { rootMargin: "-80px 0px 0px" },
  ).observe($(".hero"));
  let frame = 0;
  const alternate = $(".alternate");
  all(".slides button").forEach(
    (b, i) =>
      (b.onclick = async () => {
        frame = i;

        if (i) {
          const preload = new Image();
          preload.src = "assets/" + ["", "hall", "fire"][i] + ".webp";
          try {
            await preload.decode();
          } catch {
            if (i !== frame) return;
            if (!preload.naturalWidth) return;
          }
          if (i !== frame) return;
          alternate.src = preload.src;
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            alternate.animate(
              [
                { opacity: 0, transform: "scale(1.055)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 900, easing: "ease-out" },
            );
        }
        all(".slides button").forEach((x) =>
          x.setAttribute("aria-pressed", x === b),
        );
        alternate.classList.toggle("active", !!i);
      }),
  );
}
