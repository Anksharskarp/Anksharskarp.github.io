const form = document.querySelector(".course-filters");
const groups = [...document.querySelectorAll(".semester")];
const count = document.querySelector(".course-count");
const { query, term, subject } = form.elements;
const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function filter() {
  const search = normalize(query.value);
  let total = 0;
  for (const group of groups) {
    const allowed = !term.value || group.dataset.term === term.value;
    let visible = 0;
    for (const row of group.querySelectorAll("li")) {
      const code = row.dataset.code;
      const name = row.querySelector(".course-name").textContent;
      row.hidden =
        !allowed ||
        (subject.value !== "" && !code.startsWith(subject.value + " ")) ||
        !normalize(code + name).includes(search);
      if (!row.hidden) visible++;
    }
    group.hidden = !visible;
    total += visible;
  }
  count.textContent = total
    ? `${total} ${total === 1 ? "class" : "classes"}`
    : "No classes found. Try a different search or clear the filters.";
}

form.addEventListener("input", filter);
form.addEventListener("reset", () => requestAnimationFrame(filter));
form.addEventListener("submit", (event) => event.preventDefault());
window.addEventListener("pageshow", filter);
filter();
form.hidden = false;
