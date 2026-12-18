const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const prefix =
  location.hostname + ":" + location.pathname.replace(/[^/]*$/, "");
function load(key, def) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? def;
  } catch {
    return def;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch {
    alert("本機儲存無法使用，離開頁面前請另存資料。");
  }
}
if ($("#query")) {
  const input = $("#query"),
    favorites = new Set(load("saved", [])),
    cards = all("article");
  let group = "全部資源";
  function update() {
    const words = input.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const card of cards) {
      const star = card.querySelector(".star"),
        link = card.querySelector("a").href,
        saved = favorites.has(link);
      star.textContent = saved ? "★" : "☆";
      star.setAttribute("aria-pressed", saved);
      const text = (card.textContent + " " + card.dataset.key).toLowerCase();
      card.hidden =
        !(
          group === "全部資源" ||
          group === card.dataset.cat ||
          (group === "我的收藏" && saved)
        ) || !words.every((w) => text.includes(w));
      if (!card.hidden) count++;
    }
    $("#result").textContent = group + " · " + count;
    $("#empty").hidden = !!count;
    all("[data-group]").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.group === group),
    );
    $("aside button:last-child span").textContent = favorites.size;
  }
  for (const card of cards)
    card.querySelector(".star").onclick = () => {
      const url = card.querySelector("a").href;
      if (favorites.has(url)) favorites.delete(url);
      else favorites.add(url);
      save("saved", [...favorites]);
      update();
    };
  all("[data-group]").forEach(
    (b) =>
      (b.onclick = () => {
        group = b.dataset.group;
        update();
      }),
  );
  function search(text) {
    input.value = text;
    group = "全部資源";
    update();
  }
  all(".quick button").forEach(
    (b) => (b.onclick = () => search(b.textContent)),
  );
  $("#reset").onclick = () => search("");
  input.oninput = update;
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && e.target !== input) {
      e.preventDefault();
      input.focus();
    }
  });
  update();
}
