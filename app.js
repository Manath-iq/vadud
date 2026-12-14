import menu from "./menu.js";
const $ = (s) => document.querySelector(s);
const all = (s) => document.querySelectorAll(s);
const money = (n) => n.toLocaleString("ru-RU") + " ₽";
const rail = $(".rail");
menu.forEach(({ name, file, price }) => {
  rail.insertAdjacentHTML(
    "beforeend",
    `<button data-menu="${file}"><span><img loading="lazy" src="assets/${file}.webp" alt=""></span><b>${money(price)}</b>${name.replace(" из говяжьей вырезки", " из говядины")}</button>`,
  );
});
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
all(".switch button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $(".story").classList.toggle("fire", !!i);
      $(".story p").textContent = i
        ? "С мангала прямо к столу"
        : "Заварим чай, пока накрывают на стол";
      all(".switch button").forEach((item) =>
        item.setAttribute("aria-pressed", item === b),
      );
    }),
);
const dialog = $("dialog"),
  results = $(".results"),
  total = $(".total");
const selected = new Map();
let filter = "";
function render(reset = true) {
  const visible = menu.filter(
    (d) =>
      !filter ||
      d.file === filter ||
      (filter === "Завтраки" && d.breakfast) ||
      (filter === "basket" && selected.has(d)),
  );
  const y = results.scrollTop;
  results.classList.toggle("single", visible.length === 1);
  results.innerHTML = visible
    .map((d) => {
      const qty = selected.get(d) || 0;
      return `<article><button class="zoom" data-view="${d.file}" aria-label="${visible.length === 1 ? "Вернуться в меню" : d.name}"><img src="assets/${d.file}.webp" alt="${d.name}"></button>
 <h3>${d.name}</h3>
 <div class="item"><span>${money(d.price)}</span>
 ${qty ? `<button data-id="${d.file}" data-step="-1" aria-label="Убрать ${d.name}">−</button>${qty}` : ""}
 <button data-id="${d.file}" data-step="1" aria-label="Добавить ${d.name}">+</button></div></article>`;
    })
    .join("");
  let sum = 0;
  for (const [d, qty] of selected) sum += d.price * qty;
  total.innerHTML = sum
    ? `<button class="line">${filter === "basket" ? "Всё меню" : "Выбранные блюда"}</button><strong>Итого ${money(sum)}</strong>`
    : "";
  all(".filters button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.filter === filter),
  );
  $(".filters span").textContent = filter === "basket" ? "Выбрано" : "";
  results.scrollTop = reset ? 0 : y;
}
total.onclick = () => {
  filter = filter === "basket" ? "" : "basket";
  render();
};
results.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.view) {
    filter = results.classList.contains("single") ? "" : b.dataset.view;
    render();
    if (!e.detail) results.querySelector(".zoom").focus();
    return;
  }
  const d = menu.find((x) => x.file === b.dataset.id),
    n = (selected.get(d) || 0) + Number(b.dataset.step);
  if (n) selected.set(d, n);
  else selected.delete(d);
  if (!selected.size && filter === "basket") filter = "";
  render(false);
  const next = results.querySelector(
    `[data-id="${d.file}"][data-step="${n ? b.dataset.step : 1}"]`,
  );
  if (!e.detail) next?.focus({ preventScroll: true });
};
all("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      render();
    }),
);
all("[data-menu]").forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.menu;
      dialog.showModal();
      render();
    }),
);
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.clientX < dialog.getBoundingClientRect().left && e.detail)
    dialog.close();
};
const date = $("#date"),
  time = $("#time"),
  guests = $("#guests"),
  zone = $("#zone");
function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(
    new Date(),
  );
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
  if (time.selectedOptions[0]?.disabled)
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
$("#events a").onclick = () => {
  guests.value = 20;
  update();
};
