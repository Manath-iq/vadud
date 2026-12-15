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
} from "./order.js?v=6";
const $ = (s) => document.querySelector(s);
const zones = [...document.querySelectorAll(".zones button")];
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
let day, time, month, zone;
function restore(useLink = false) {
  const saved = read("-visit");
  day = saved.day || today() + dayMs;
  time = saved.time || (hasMorning(read("")) ? "09:00" : "19:00");
  const requested = useLink
    ? { window: 1, vip: 2 }[new URLSearchParams(location.search).get("zone")]
    : undefined;
  zone = requested ?? saved.zone ?? 0;
  party.value = saved.count || 2;
  party.disabled = false;
  write("-mode", "hall");
  render();
}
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
  zones.forEach((b, i) => b.setAttribute("aria-pressed", zone === i));
  const cart = JSON.parse(sessionStorage.getItem("vadud") || "{}");
  const cost = sum(cart);
  const seat = zones[zone].textContent;
  write("-visit", { count, day, time, zone, place: seat });
  const conflict = hasMorning(cart) && !breakfast(time);
  $("#morningAlert").hidden = !conflict;
  $("#checkVisit").disabled = conflict;
  $("#choice").textContent =
    seat + " · " + count + " чел. Стол подберёт администратор.";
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
