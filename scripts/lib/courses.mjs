import { escapeHtml as e, safeHref, template } from "./templates.mjs";

export function classExplorer(root, semesters) {
  const subjects = new Set();
  const terms = new Set();
  const options = (items) =>
    [...items].map((item) => `<option>${e(item)}</option>`).join("");
  let total = 0;
  const courses = semesters.map(({ term, courses }) => {
    if (!term || terms.has(term) || !courses.length)
      throw new Error("Expected a unique semester with courses");
    terms.add(term);
    const rows = courses.map(({ code, title, link }) => {
      if (!/^[A-Z]+ \d{5}$/.test(code) || !title)
        throw new Error("Expected a course code and title");
      subjects.add(code.split(" ")[0]);
      total++;
      return `<li id="${code.toLowerCase().replace(" ", "-")}" data-code="${e(code)}"><span>${e(code)}</span>
        <span class="course-name">${e(title)}</span>${link ? `<a class="text-link" href="${safeHref(link.href)}">${e(link.label)} ↗</a>` : ""}
      </li>`;
    });
    return `<section class="semester" data-term="${e(term)}"><h2>${e(term)}</h2><ul>${rows.join("")}</ul></section>`;
  });
  return template(root, "classes", {
    terms: options(terms),
    subjects: options([...subjects].sort()),
    total,
    courses: courses.join("\n"),
  });
}
