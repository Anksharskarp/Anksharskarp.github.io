const body = document.querySelector(".article-body");
const example = body.dataset.example;
if (example) {
  import(`./${example}-example.js`).catch(() => {
    // Static plots are part of the article HTML.
  });
}

const links = [...document.querySelectorAll(".article-toc a")];
const headings = links.map((link) =>
  document.getElementById(link.hash.slice(1)),
);
const header = document.querySelector(".site-header");
let pending = false;
let active;

function updateReadingPosition() {
  pending = false;
  const top = header.getBoundingClientRect().bottom;
  const article = body.getBoundingClientRect();
  const distance = article.height - (innerHeight - top);
  const progress = distance > 0 ? (top - article.top) / distance : 1;
  header.style.setProperty("--progress", Math.max(0, Math.min(1, progress)));
  const index = headings.findLastIndex(
    (section) => section.getBoundingClientRect().top <= top + 90,
  );
  const current = links[progress >= 1 ? links.length - 1 : index];
  if (current !== active) {
    active?.removeAttribute("aria-current");
    current?.setAttribute("aria-current", "location");
    active = current;
  }
}
function schedule() {
  if (!pending) requestAnimationFrame(updateReadingPosition);
  pending = true;
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(body);
schedule();

if (navigator.clipboard?.writeText) {
  for (const block of body.querySelectorAll("pre")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "Copy";
    button.setAttribute(
      "aria-label",
      "Copy code for " + block.getAttribute("aria-label"),
    );
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(block.textContent);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Select manually";
        block.focus();
      }
      timer = setTimeout(() => {
        button.textContent = "Copy";
      }, 1700);
    });
    const toolbar = document.createElement("div");
    toolbar.className = "code-toolbar";
    toolbar.append(button);
    block.before(toolbar);
  }
}

const contents = document.querySelector(".article-toc details");
const narrow = matchMedia("(max-width: 760px)");
function arrangeContents() {
  contents.open = !narrow.matches;
}
arrangeContents();
narrow.addEventListener("change", arrangeContents);
