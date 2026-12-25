(function () {
  const rows = [...document.querySelectorAll(".index .row")];
  const detail = document.getElementById("cap-detail");
  if (!rows.length || !detail) return;
  const show = (row) => {
    rows.forEach((r) => r.classList.toggle("is-active", r === row));
    detail.replaceChildren();
    const h = document.createElement("h3");
    const p = document.createElement("p");
    h.textContent = row.dataset.title;
    p.textContent = row.dataset.copy;
    detail.append(h, p);
  };
  rows.forEach((row) => {
    row.addEventListener("click", () => show(row));
    row.addEventListener("mouseenter", () => show(row));
  });
  show(rows[0]);
})();
