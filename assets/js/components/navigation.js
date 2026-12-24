export const aliases = Object.freeze({
  overview: "about",
  education: "about",
  skills: "about",
  courses: "about",
  awards: "about",
  timeline: "experience",
  activities: "experience",
  projects: "work",
});
export function resolveAlias(value) {
  return Object.hasOwn(aliases, value) ? aliases[value] : value;
}
export function initNavigation() {
  function legacyAnchor() {
    const key = location.hash.slice(1);
    const resolved = resolveAlias(key);
    if (key === resolved) return;
    const target = document.getElementById(resolved);
    if (target) {
      history.replaceState(null, "", `#${resolved}`);
      target.scrollIntoView();
    }
  }
  legacyAnchor();
  window.addEventListener("hashchange", legacyAnchor);
  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter(Boolean);
  if (!sections.length || !("IntersectionObserver" in window)) return;
  // Use the same offset as fragment navigation, even with the two-line header.
  let observer;
  function watchSections() {
    observer?.disconnect();
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const line = Math.min(innerHeight - 1, Math.ceil(offset) + 2);
    const visible = new Set();
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        for (const link of links) {
          if (visible.has(link.hash.slice(1)))
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      },
      { rootMargin: `-${line}px 0px ${line + 1 - innerHeight}px 0px` },
    );
    sections.forEach((section) => observer.observe(section));
  }
  watchSections();
  window.addEventListener("resize", watchSections);
}
