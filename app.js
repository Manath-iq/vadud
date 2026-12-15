import { icon } from "./icons.js";
import menu from "./menu.js?v=6";
import {
  read,
  write,
  sum,
  money,
  review,
  today,
  inputDate,
  dateText,
  breakfast,
  hasMorning,
  visitText,
  label,
} from "./order.js?v=6";
const $ = (s) => document.querySelector(s);
const all = (s) => document.querySelectorAll(s);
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
const bar = $(".bar:not(.floating)");
if (bar) {
  const setBar = () =>
    document.documentElement.style.setProperty("--barh", bar.offsetHeight + "px");
  setBar();
  addEventListener("resize", setBar);
}
function filterMenu(b) {
  all("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  all("[data-group]").forEach(
    (x) =>
      (x.hidden =
        b.dataset.filter !== "all" && b.dataset.filter !== x.dataset.group),
  );
  b.scrollIntoView({ block: "nearest", inline: "center" });
}
all("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      filterMenu(b);
      history.replaceState(
        null,
        "",
        location.pathname +
          (b.dataset.filter === "all" ? "" : "#" + b.dataset.filter),
      );
    }),
);
const linked = location.hash && $(`[data-filter="${location.hash.slice(1)}"]`);
if (linked) filterMenu(linked);
function dateLabel(date) {
  if (!date.parentElement.classList.contains("date-display")) {
    const shell = document.createElement("span");
    shell.className = "date-display";
    shell.innerHTML =
      '<span aria-hidden="true"></span><svg class="icon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>';
    date.replaceWith(shell);
    shell.append(date);
  }
  date.parentElement.firstChild.textContent = date.value
    ? new Date(date.valueAsNumber).toLocaleDateString("ru-RU", {
        timeZone: "UTC",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Выберите дату";
}
const cart = read("");
const portions = $("#portions"),
  basket = $("#basket");
const plan = read("-banquet", {
  people: 12,
  event: 0,
  day: inputDate(today() + 86400000),
  manual: false,
  items: { plov: 6, kebab: 3, manty: 3 },
});
const amounts = portions ? plan.items : cart;
const line = (d) =>
  d.img
    ? `<div class="food"><a href="menu/${d.file}/"><img src="assets/${d.img}.webp" alt="">${label(d)}<small>${d.price} ₽</small></a><div data-qty="${d.file}"></div></div>`
    : `<div class="food"><span class="plainline">${label(d)}<small>${d.price} ₽</small></span><div data-qty="${d.file}"></div></div>`;
// Для банкета показываем горячее, закуски, салаты и десерты (без напитков)
const banquetCats = [
  "Вторые блюда узбекской кухни",
  "Шашлык",
  "Мангал",
  "Вторые блюда",
  "Салаты",
  "Холодные закуски",
  "Горячие закуски",
  "Десерты",
];
const menuNotice = document.createElement("div");
menuNotice.className = "toast";
menuNotice.setAttribute("role", "status");
menuNotice.hidden = true;
document.body.append(menuNotice);
function morningConflict() {
  const visit = read("-visit", null);
  return visit && !breakfast(visit.time) && read("-mode", "hall") === "hall";
}
if (portions) {
  const people = $("#people"),
    event = $("#event"),
    date = $("#eventDay");
  portions.innerHTML = banquetCats
    .map(
      (c) =>
        `<h4 class="portioncat">${c}</h4>` +
        menu
          .filter((d) => d.cat === c)
          .map(line)
          .join(""),
    )
    .join("");
  function suggest() {
    const n = +people.value;
    amounts.plov = Math.ceil(n / 2);
    amounts.kebab = Math.floor(n / 4);
    amounts.manty = n - amounts.plov - amounts.kebab;
    amounts.lagman = 0;
  }
  const advice = [
    "Уточните у администратора условия подачи праздничного торта.",
    "Для тихой встречи спросите про VIP-зал.",
    "Обсудите рассадку и время подачи горячих блюд.",
    "Согласуйте время и отдельный стол для близких.",
  ];
  function updatePlan() {
    $("#advice").textContent = advice[event.selectedIndex];
    plan.event = event.selectedIndex;
    dateLabel(date);
    if (date.validity.valid) plan.day = date.value;
    if (people.validity.valid) {
      plan.people = +people.value;
      if (!plan.manual) suggest();
    }
    write("-banquet", plan);
    render();
  }
  function restorePlan() {
    const saved = read("-banquet", plan);
    Object.assign(amounts, saved.items);
    Object.assign(plan, saved, { items: amounts });
    people.value = plan.people;
    event.selectedIndex = plan.event;
    date.min = inputDate(today());
    date.value = plan.day < date.min ? "" : plan.day;
    updatePlan();
  }
  people.required = true;
  event.onchange = date.oninput = people.oninput = updatePlan;
  $("#recalculate").onclick = () => {
    plan.manual = false;
    updatePlan();
  };
  $("#banquetReview").onclick = () => {
    if (!date.reportValidity() || !people.reportValidity()) return;
    review({
      kind: "Банкет · " + event.value,
      details: dateText(date.valueAsNumber) + " · " + people.value + " чел.",
      items: amounts,
      day: date.valueAsNumber,
      people: plan.people,
    });
  };
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) restorePlan();
  });
  restorePlan();
}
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
    cartMode();
  }
  if (portions) {
    const valid = $("#people").validity.valid;
    $("#portionHelp").textContent = plan.manual
      ? "Вы выбрали порции вручную. При смене числа гостей состав сохранится."
      : "Для начала подобрали по одной порции на гостя. Количество можно изменить.";
    $("#recalculate").hidden = !plan.manual;
    $("#recalculate").disabled = !valid;
    $("#banquetReview").disabled = !valid || !sum(amounts);
    $("#estimate").textContent = valid
      ? money(sum(amounts)) +
        " · " +
        money(Math.round(sum(amounts) / plan.people)) +
        " на гостя"
      : "Укажите от 1 до 300 гостей";
  }
  all("[data-qty]").forEach((el) => {
    const key = el.dataset.qty,
      n = amounts[key] || 0,
      d = menu.find((x) => x.file === key);
    el.innerHTML = `${n ? '<button aria-label="Убрать ' + d.name + '" data-step="-1">' + icon("minus") + "</button>" + n : ""}${d.available ? '<button aria-label="Добавить ' + d.name + '" data-step="1">' + (n ? "" : "Добавить ") + icon("plus") + "</button>" : "Нет в наличии"}`;
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-step]");
  if (!b) return;
  const key = b.parentElement.dataset.qty;
  if (
    +b.dataset.step > 0 &&
    menu.find((d) => d.file === key).breakfast &&
    morningConflict()
  ) {
    menuNotice.innerHTML =
      'Завтраки подаём с 08:00 до 10:00. <a class="line" href="booking/">Изменить время</a><button aria-label="Закрыть">' +
      icon("close") +
      "</button>";
    menuNotice.hidden = false;
    menuNotice.querySelector("button").onclick = () =>
      (menuNotice.hidden = true);
    return;
  }
  amounts[key] = Math.max(0, (amounts[key] || 0) + Number(b.dataset.step));
  if (portions) {
    plan.manual = true;
    write("-banquet", plan);
  } else write("", cart);
  render();
  if (!e.detail)
    $(
      `[data-qty="${key}"] [data-step="${amounts[key] ? b.dataset.step : 1}"]`,
    )?.focus();
});
function cartMode() {
  const hall = read("-mode", "hall") === "hall",
    visit = read("-visit", null);
  all("[data-mode]").forEach((x) =>
    x.setAttribute("aria-pressed", (x.dataset.mode === "hall") === hall),
  );
  $("#method").textContent = hall
    ? visit
      ? visitText(visit)
      : "Выберите день, время и стол в зале."
    : "Выберите удобное время. Готовность заказа подтвердит администратор.";
  $("#takeaway").hidden = hall || !sum(cart);
  const note = $("#cartNote");
  note.hidden = true;
  if (hall) {
    if (hasMorning(cart) && morningConflict()) {
      note.hidden = false;
      note.textContent =
        "Для завтрака выберите время с 08:00 до 10:00 или уберите утренние блюда.";
    }
    $("#confirm").innerHTML =
      '<a class="cta" href="booking/">' +
      (visit ? "К бронированию" : "Выбрать стол") +
      " " +
      icon("outward") +
      "</a>";
    return;
  }
  const date = $("#takeDay"),
    time = $("#takeTime");
  date.min = inputDate(today());
  if (!date.value)
    date.value =
      read("-pickupDay", "") >= date.min
        ? read("-pickupDay")
        : inputDate(today() + 86400000);
  dateLabel(date);
  if (date.validity.valid) write("-pickupDay", date.value);
  const before = time.value || read("-pickup", "");
  const slots = Array.from(
    { length: hasMorning(cart) ? 4 : 30 },
    (_, i) =>
      String(8 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"),
  ).filter((t) => Date.parse(date.value + "T" + t + ":00+03:00") > Date.now());
  time.replaceChildren(...slots.map((t) => new Option(t, t)));
  if (slots.includes(before)) time.value = before;
  if (!slots.length || hasMorning(cart)) {
    note.hidden = false;
    note.textContent = !slots.length
      ? "Выберите другой день. На эту дату время вышло."
      : "В заказе есть завтраки. Выдача с 08:00 до 10:00.";
  }
  $("#confirm").innerHTML =
    '<button class="cta" type="button">Проверить заказ ' +
    icon("outward") +
    "</button>";
  $("#confirm button").disabled = !slots.length;
  $("#confirm button").onclick = () => {
    if (!date.reportValidity() || !time.value) return;
    review({
      kind: "Самовывоз",
      items: cart,
      details: dateText(date.valueAsNumber) + ", " + time.value,
      day: date.valueAsNumber,
      time: time.value,
    });
  };
  date.onchange = cartMode;
  time.onchange = () => write("-pickup", time.value);
}
all("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      write("-mode", b.dataset.mode);
      cartMode();
    }),
);
render();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    Object.assign(cart, read(""));
    render();
    menuNotice.hidden = true;
  }
});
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
