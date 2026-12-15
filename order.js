import menu from "./menu.js?v=6";

export const read = (key, fallback = {}) =>
  JSON.parse(sessionStorage.getItem("vadud" + key) || "null") ?? fallback;
export const write = (key, value) =>
  sessionStorage.setItem("vadud" + key, JSON.stringify(value));
export const today = () =>
  Date.parse(
    new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(
      new Date(),
    ),
  );
export const dateText = (day) =>
  new Date(day).toLocaleDateString("ru-RU", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
export const inputDate = (day) => new Date(day).toISOString().slice(0, 10);
export const breakfast = (time) => time >= "08:00" && time < "10:00";
export const hasMorning = (items) =>
  menu.some((d) => d.breakfast && items[d.file]);
export const sum = (items) =>
  menu.reduce((v, d) => v + d.price * (items[d.file] || 0), 0);
const generic = [
  "Пицца",
  "Авторские чаи",
  "Милкшейки",
  "Смузи",
  "Коктейли",
  "Морсы",
  "Фреши",
];
// Короткие названия («Клубничный», «Ассорти») дополняем разделом меню
export const label = (d) =>
  generic.includes(d.cat) ? d.cat + ": " + d.name : d.name;
export const WHATSAPP = "79870679090";
export const money = (n) => n.toLocaleString("ru-RU") + " ₽";
export const visitText = (v) =>
  [dateText(v.day), v.time, v.place, v.count + " чел."].join(" · ");
const $ = (s) => document.querySelector(s);
export function review({ kind, items, details, day, time, people }) {
  const dialog = $("#review");
  const rows = menu
    .filter((d) => items[d.file])
    .map(
      (d) =>
        label(d) + " × " + items[d.file] + " — " + money(items[d.file] * d.price),
    );
  const lines = [kind, details, ...rows];
  if (rows.length) lines.push("Блюда на " + money(sum(items)));
  if (people)
    lines.push(
      "На гостя около " +
        money(Math.round(sum(items) / people)) +
        " без напитков, аренды и обслуживания.",
    );
  const summary = lines.join("\n");
  dialog.querySelector("form").reset();
  $("#orderSummary").textContent = summary;
  $("#reviewTitle").textContent = "Проверить заявку";
  $("#review form").hidden = false;
  $("#localResult").hidden = true;
  $("#formAlert").textContent = "";
  $("#review form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#guestName").value.trim(),
      tel = $("#guestPhone").value,
      notes = $("#notes").value.trim();
    const digits = tel.replace(/\D/g, "");
    if (
      !name ||
      /[^0-9+() .\-]/.test(tel) ||
      !/^(?:[78]?\d{10})$/.test(digits)
    ) {
      $("#formAlert").textContent =
        "Укажите имя и номер телефона с кодом города или оператора.";
      return;
    }
    if (
      day < today() ||
      (time &&
        Date.parse(inputDate(day) + "T" + time + ":00+03:00") <= Date.now())
    ) {
      $("#formAlert").textContent =
        "Это время уже прошло. Вернитесь к выбору даты.";
      return;
    }
    $("#reviewTitle").textContent = "Заявка составлена";
    $("#review form").hidden = true;
    $("#localResult").hidden = false;
    const text = [
      summary,
      "Имя: " + name,
      "Телефон: " + tel,
      notes && "Пожелания: " + notes,
    ]
      .filter(Boolean)
      .join("\n");
    $("#resultText").textContent = text;
    $("#sendWhatsApp").href =
      "https://wa.me/" +
      WHATSAPP +
      "?text=" +
      encodeURIComponent("Здравствуйте! Заявка с сайта «Вадуд».\n" + text);
    $("#copyOrder").textContent = "Скопировать заявку";
    $("#copyOrder").onclick = async () => {
      try {
        await navigator.clipboard.writeText($("#resultText").textContent);
        $("#copyOrder").textContent = "Скопировано";
      } catch {
        const range = document.createRange();
        range.selectNodeContents($("#resultText"));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        $("#copyOrder").textContent = "Выделено для копирования";
      }
    };
    dialog.scrollTop = 0;
    $("#sendWhatsApp").focus({ preventScroll: true });
  };
  $("#editOrder").onclick = () => {
    $("#localResult").hidden = true;
    $("#review form").hidden = false;
    $("#reviewTitle").textContent = "Проверить заявку";
    dialog.scrollTop = 0;
  };
  dialog.onclose = () => {
    $("#review form").reset();
    $("#resultText").textContent = "";
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}
