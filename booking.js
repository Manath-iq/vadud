import { icon } from "./icons.js";
import {
  read,
  write,
  review,
  today,
  hasMorning,
  breakfast,
  sum,
  visitText,
} from "./order.js?v=5";
const $ = (s) => document.querySelector(s);
const zones = [...document.querySelectorAll(".zones button")];
const tables = [2, 4, 6, 4, 6, 8, 2, 4, 12];
const area = (i) => (i === 8 ? 2 : i < 3 ? 1 : 0);
const title = (i) => (i === 8 ? "VIP-зал" : "Стол " + (i + 1));
const party = $("#party"),
  picker = $("#picker"),
  options = $("#options");
const dayMs = 86400000;
const format = (day, opts) =>
  new Date(day).toLocaleDateString("ru-RU", { timeZone: "UTC", ...opts });
const short = (d) =>
  format(d, { day: "numeric", month: "short" }).replace(".", "");
const times = Array.from(
  { length: 30 },
  (_, i) =>
    String(8 + Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"),
);
const future = (d, t) => d + (times.indexOf(t) + 10) * 1800000 > Date.now();
let day, time, month, zone, selected;
function restore(useLink = false) {
  const saved = read("-visit");
  day = saved.day || today() + dayMs;
  time = saved.time || (hasMorning(read("")) ? "09:00" : "19:00");
  const requested = useLink
    ? { window: 1, vip: 2 }[new URLSearchParams(location.search).get("zone")]
    : undefined;
  zone = requested ?? saved.zone ?? 0;
  selected = saved.selected ?? -1;
  party.value = saved.count || 2;
  party.disabled = false;
  write("-mode", "hall");
  render();
}
function table(n, i) {
  const round = n === 2 || n === 4;
  const w = n === 12 ? 81 : n === 8 ? 64 : n === 6 ? 56 : 44;
  const h = round ? 44 : 38;
  const chairs = Array.from({ length: n }, (_, j) => {
    if (round)
      return `<rect x="42" y="4" width="16" height="7" rx="3" transform="rotate(${(j * 360) / n} 50 36)"/>`;
    const count = (n - 2) / 2;
    if (j >= n - 2)
      return `<rect x="${50 + (j === n - 2 ? -1 : 1) * (w / 2 + 5) - 3}" y="29" width="6" height="14" rx="3"/>`;
    const step = w / count;
    return `<rect x="${50 - w / 2 + ((j % count) + 0.5) * step - 7}" y="${j < count ? 7 : 58}" width="14" height="7" rx="3"/>`;
  }).join("");
  return `<button data-index="${i}" aria-label="${title(i)}, до ${n} гостей"><svg viewBox="0 0 100 72" aria-hidden="true"><g>${chairs}</g><rect x="${50 - w / 2}" y="${36 - h / 2}" width="${w}" height="${h}" rx="${round ? 22 : 7}"/><text x="50" y="41" text-anchor="middle">${i === 8 ? "VIP" : i + 1}</text></svg><span>до ${n}</span></button>`;
}
$(".tables").innerHTML = tables.map(table).join("");
const seats = [...document.querySelectorAll("[data-index]")];
function render() {
  const count = Number(party.value) || 1;
  if (day < today() || !future(day, "22:30"))
    day = today() + (future(today(), "22:30") ? 0 : dayMs);
  if (!future(day, time)) time = times.find((t) => future(day, t));
  $("#day strong").textContent =
    short(day) + ", " + format(day, { weekday: "short" });
  $("#hour strong").textContent = time;
  $(".party button").disabled = count <= 1;
  $(".party button:last-child").disabled = count >= 300;
  if (selected < 0 || area(selected) !== zone || tables[selected] < count)
    selected = tables.findIndex((n, i) => area(i) === zone && n >= count);
  zones.forEach((b, i) => b.setAttribute("aria-pressed", zone === i));
  seats.forEach((b, i) => {
    b.disabled = tables[i] < count;
    b.setAttribute("aria-pressed", selected === i);
  });
  const cart = JSON.parse(sessionStorage.getItem("vadud") || "{}");
  const cost = sum(cart);
  const seat =
    selected < 0
      ? "Размещение по телефону"
      : title(selected) + (zone === 1 ? " у окна" : "");
  write("-visit", {
    count,
    day,
    time,
    selected,
    zone,
    place:
      selected < 0 ? zones[zone].textContent + " · уточнить рассадку" : seat,
  });
  const conflict = hasMorning(cart) && !breakfast(time);
  $("#morningAlert").hidden = !conflict;
  $("#checkVisit").disabled = conflict;
  $("#choice").textContent =
    selected < 0
      ? "В этой зоне нет стола на всю компанию. Уточните рассадку у администратора."
      : seat + " · до " + tables[selected] + " гостей";
  $("#visit").innerHTML =
    `<b>${short(day)}, ${time}</b><span>${seat} · ${count} чел.</span>`;
  $(".res-bottom a").href = cost ? "cart/" : "menu/";
  $(".res-bottom a").innerHTML =
    (cost
      ? "Блюда на " + cost.toLocaleString("ru") + " ₽"
      : "Подобрать блюда") +
    " " +
    icon("outward");
}
seats.forEach(
  (b, i) =>
    (b.onclick = () => {
      zone = area(i);
      selected = i;
      render();
    }),
);
zones.forEach(
  (b, i) =>
    (b.onclick = () => {
      zone = i;
      render();
    }),
);
function guests(n) {
  party.value = Math.min(300, Math.max(1, parseInt(n, 10) || 1));
  render();
}
party.oninput = () => {
  party.value = party.value.replace(/\D/g, "");
  if (+party.value > 300) party.value = 300;
  if (+party.value) render();
};
party.onblur = () => guests(party.value);
party.onfocus = () => party.select();
$(".party button").onclick = () => guests(+party.value - 1);
$(".party button:last-child").onclick = () => guests(+party.value + 1);
const monthStart = (d, delta = 0) =>
  Date.UTC(new Date(d).getUTCFullYear(), new Date(d).getUTCMonth() + delta, 1);
function calendar() {
  let html = `<div class="month"><button aria-label="Назад" ${month <= monthStart(today()) ? "disabled" : ""}>${icon("left")}</button>${format(month, { month: "long", year: "numeric" })}<button aria-label="Вперёд">${icon("right")}</button></div><div class="dates">${"пн вт ср чт пт сб вс"
    .split(" ")
    .map((d) => "<span>" + d + "</span>")
    .join("")}`;
  for (let d = month; d < monthStart(month, 1); d += dayMs)
    html += `<button data-day="${d}" style="grid-column:${new Date(d).getUTCDay() || 7}" aria-pressed="${d === day}" ${future(d, "22:30") ? "" : "disabled"}>${new Date(d).getUTCDate()}</button>`;
  options.innerHTML = html + "</div>";
  options.querySelectorAll(".month button").forEach(
    (b, i) =>
      (b.onclick = () => {
        month = monthStart(month, i ? 1 : -1);
        calendar();
      }),
  );
  options.querySelectorAll("[data-day]").forEach(
    (b) =>
      (b.onclick = () => {
        day = +b.dataset.day;
        render();
        picker.close();
      }),
  );
}
$("#day").onclick = () => {
  month = monthStart(day);
  $("#pickTitle").textContent = "Дата визита";
  calendar();
  picker.showModal();
};
$("#hour").onclick = () => {
  render();
  $("#pickTitle").textContent = "Время · " + short(day);
  options.innerHTML =
    '<div class="times">' +
    times
      .map(
        (t) =>
          `<button aria-pressed="${time === t}" ${future(day, t) ? "" : "disabled"}>${t}</button>`,
      )
      .join("") +
    "</div>";
  options.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        time = b.textContent;
        render();
        picker.close();
      }),
  );
  picker.showModal();
  options
    .querySelector("[aria-pressed=true]")
    .scrollIntoView({ block: "nearest" });
};
picker.onclick = (e) => {
  if (e.target === picker && e.clientY < picker.getBoundingClientRect().top)
    picker.close();
};
$("#setMorning").onclick = () => {
  if (!future(day, "09:00")) day = today() + dayMs;
  time = "09:00";
  render();
};
$("#checkVisit").onclick = () => {
  render();
  if ($("#checkVisit").disabled) return;
  const v = read("-visit");
  review({
    kind: "Бронирование",
    details: visitText(v),
    items: read(""),
    day,
    time,
  });
};
window.addEventListener("pageshow", (e) => {
  if (e.persisted) restore();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});
restore(true);
