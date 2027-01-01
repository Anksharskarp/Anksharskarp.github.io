import { measureFlow } from "../../assets/js/components/flow.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  cpSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderSite } from "../../scripts/lib/site.mjs";
import { validateSite } from "../../scripts/lib/validate.mjs";
import {
  escapeHtml,
  safeHref,
  dateLabel,
} from "../../scripts/lib/templates.mjs";
import { commandDestination } from "../../assets/js/components/terminal.js";
import { resolveAlias } from "../../assets/js/components/navigation.js";
const root = fileURLToPath(new URL("../../", import.meta.url));
function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(), "wz-content-"));
  for (const path of ["content", "src"])
    cpSync(join(root, path), join(folder, path), { recursive: true });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
const json = (root, name) =>
  JSON.parse(readFileSync(join(root, "content", `${name}.json`), "utf8"));
const save = (root, name, value) =>
  writeFileSync(join(root, "content", `${name}.json`), JSON.stringify(value));

test("the existing site renders with its public URLs and links intact", () => {
  const pages = renderSite(root);
  assert.deepEqual(
    [...pages.keys()],
    [
      "index.html",
      "blog/index.html",
      "blog/timing-a-pendulum/index.html",
      "blog/plotting-sensor-data/index.html",
      "blog/gaps-in-a-recording/index.html",
      "blog/euler-spiral/index.html",
      "blog/keeping-a-call-alive/index.html",
      "tools/index.html",
      "classes/index.html",
    ],
  );
  assert.equal(validateSite(root, pages).pages, 9);
  const home = pages.get("index.html");
  for (const fact of [
    "Undergraduate AI Researcher",
    "83% test accuracy",
    "462 test queries",
    "63%",
    "900+ users",
    "Jun 2024 — Aug 2025",
    "1,663 instructional clips from 250 videos",
    "single-photon detection",
    "98.7% of the power",
    "TorchTitan",
    "4,002-token document to 513 tokens",
    "Black–Scholes",
    "Sensor Atlas",
    "Asymptotic",
    "May 2028",
  ])
    assert(home.includes(fact), fact);
});
test("adding one post updates the article, index, and homepage without editing templates", (t) => {
  const folder = fixture(t),
    posts = json(folder, "posts");
  posts.forEach((post) => (post.featured = false));
  posts.push({
    slug: "new-article",
    title: "New article <title>",
    description: "A direct description.",
    deck: "A short introduction.",
    date: "2026-09-08",
    readMinutes: 2,
    context: "Project",
    topics: ["JavaScript"],
    featured: true,
  });
  save(folder, "posts", posts);
  writeFileSync(
    join(folder, "content/posts/new-article.html"),
    '<p>Article text.</p><h2 id="details">Details</h2><p>More details.</p>',
  );
  const pages = renderSite(folder);
  assert(pages.has("blog/new-article/index.html"));
  assert(pages.get("index.html").includes("blog/new-article/"));
  assert(pages.get("blog/index.html").includes("New article &lt;title&gt;"));
  assert(pages.get("blog/new-article/index.html").includes('href="#details"'));
});
test("adding experience and projects preserves their data and escapes plain text", (t) => {
  const folder = fixture(t),
    entries = json(folder, "experience"),
    projects = json(folder, "projects");
  entries.unshift({
    organization: "R&D <Lab>",
    role: "Researcher",
    dates: "2027",
    category: "Research",
    paragraphsHtml: ["Built <strong>a tool</strong>."],
  });
  save(folder, "experience", entries);
  projects.push({
    title: "New project",
    category: "Software",
    dates: "2027",
    description: "Tools & testing",
    stack: ["C++"],
    links: [
      { href: "https://example.com/project", label: "View source" },
      { href: "https://example.com/docs", label: "Docs & examples" },
    ],
  });
  save(folder, "projects", projects);
  const home = renderSite(folder).get("index.html");
  assert(home.includes("R&amp;D &lt;Lab&gt;"));
  assert(home.includes("<strong>a tool</strong>"));
  assert(home.includes("Tools &amp; testing"));
  assert(home.includes('href="https://example.com/project">View source'));
  assert(home.includes('href="https://example.com/docs">Docs &amp; examples'));
  projects.at(-1).links[1].href = "javascript:alert(1)";
  save(folder, "projects", projects);
  assert.throws(() => renderSite(folder), /Unsupported link/);
});
test("invalid and duplicate article slugs fail before output can be generated", (t) => {
  const folder = fixture(t),
    posts = json(folder, "posts");
  posts.push({ ...posts[0], featured: false });
  save(folder, "posts", posts);
  assert.throws(() => renderSite(folder), /duplicate post slug/);
  posts.pop();
  posts[0].slug = "../escape";
  save(folder, "posts", posts);
  assert.throws(() => renderSite(folder), /post slug/);
});
test("two featured posts are rejected instead of silently choosing one", (t) => {
  const folder = fixture(t),
    posts = json(folder, "posts");
  posts.push({ ...posts[0], slug: "second-post" });
  save(folder, "posts", posts);
  assert.throws(() => renderSite(folder), /featured/);
});
test("date formatting is deterministic and impossible dates fail", () => {
  assert.equal(dateLabel("2026-09-07"), "September 7, 2026");
  assert.throws(() => dateLabel("2026-02-30"));
  assert.throws(() => dateLabel("not-a-date"));
});
test("plain strings are escaped and unsafe link schemes are rejected", () => {
  assert.equal(escapeHtml('<script>"&'), "&lt;script&gt;&quot;&amp;");
  for (const href of [
    "javascript:alert(1)",
    "data:text/html,test",
    "//example.com",
    'https://example.com/"bad',
  ])
    assert.throws(() => safeHref(href));
  assert.equal(safeHref("blog/a/"), "blog/a/");
  assert.equal(safeHref("mailto:a@example.com"), "mailto:a@example.com");
});
test("validation detects missing files, duplicate IDs, broken anchors, and event handlers", () => {
  const wrap = (body) =>
    `<!doctype html><html lang="en"><head><title>Test</title></head><body><h1>Test</h1>${body}</body></html>`;
  for (const body of [
    '<a href="missing.html">Link</a>',
    '<p id="same"></p><p id="same"></p>',
    '<a href="#missing">Link</a>',
    '<button onclick="alert(1)">Click</button>',
    '<a href="javascript:alert(1)">Link</a>',
  ])
    assert.throws(() =>
      validateSite(root, new Map([["index.html", wrap(body)]])),
    );
});
test("legacy commands resolve, but inherited properties and HTML are ordinary unknown input", () => {
  assert.equal(commandDestination("projects"), "#work");
  assert.equal(commandDestination("education"), "#about");
  assert.equal(commandDestination("tools"), "tools/");
  assert.equal(commandDestination("resume"), json(root, "site").resumePath);
  assert.equal(resolveAlias("timeline"), "experience");
  for (const input of [
    "constructor",
    "__proto__",
    "toString",
    "hasOwnProperty",
    "<img src=x>",
  ])
    assert.equal(commandDestination(input), null);
});

test("the explorer publishes just the public course fields", () => {
  const pages = renderSite(root);
  assert.match(pages.get("index.html"), /GPA 3\.90 \/ 4\.00/);
  for (const [path, html] of pages) {
    assert.doesNotMatch(html, /transcript|quality points|credit hours/i);
    if (path !== "index.html") assert.doesNotMatch(html, /\bGPA\b/i);
  }
  for (const semester of json(root, "courses")) {
    assert.deepEqual(Object.keys(semester).sort(), ["courses", "term"]);
    for (const course of semester.courses) {
      for (const field of Object.keys(course))
        assert(["code", "title", "link"].includes(field), field);
      assert(
        pages.get("classes/index.html").includes(escapeHtml(course.title)),
      );
    }
  }
});

test("the sample flow integral only covers intervals within the chosen limit", () => {
  for (const [limit, seconds, volume] of [
    [1, 0, 0],
    [2, 2, 0.1],
    [4, 9, 0.6],
    [9, 9, 0.6],
    [10, 19, 1.35],
  ]) {
    const result = measureFlow(limit);
    assert.equal(result.seconds, seconds);
    assert(Math.abs(result.litres - volume) < 1e-10);
  }
});

test("article examples agree with the published Sensor Atlas package", () => {
  const pages = renderSite(root);
  const timing = pages.get("blog/timing-a-pendulum/index.html");
  assert.match(timing, /9 cycles · 1\.20 s/);
  assert.equal(
    timing.match(/data-samples="([^"]+)"/)[1].split(",").length,
    601,
  );
  const comparison = pages.get("blog/plotting-sensor-data/index.html");
  assert.equal((comparison.match(/data-peak="8"/g) || []).length, 11);
  assert.equal((comparison.match(/data-peak="0"/g) || []).length, 9);
});

test("semester projects escape names and reject unsafe links", (t) => {
  const folder = fixture(t);
  const entries = json(folder, "experience");
  const project = entries.find((entry) => entry.terms).terms[0];
  project.name = "R&D <Test>";
  save(folder, "experience", entries);
  assert(renderSite(folder).get("index.html").includes("R&amp;D &lt;Test&gt;"));
  project.href = "javascript:alert(1)";
  save(folder, "experience", entries);
  assert.throws(() => renderSite(folder), /Unsupported link/);
});
