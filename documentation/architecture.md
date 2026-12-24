# Architecture

This is a static site with a small Node.js generator and optional browser components.
Pages contain their content in HTML. JavaScript adds navigation feedback, terminal
commands, the loading introduction, and an interactive model. The Tools page uses
JavaScript for its calculator; its method notes are static HTML.

## Source and output

| Location                     | Purpose                                                           |
| ---------------------------- | ----------------------------------------------------------------- |
| `content/site.json`          | Shared page metadata, owner name, contact URLs, and résumé path   |
| `content/experience.json`    | Work and research entries, in display order                       |
| `content/projects.json`      | Project rows, in display order                                   |
| `content/courses.json`       | Public course codes, titles and related links by semester        |
| `content/posts.json`         | Article metadata; articles are sorted newest first                |
| `content/posts/<slug>.html`  | Article body, including references                                |
| `src/templates/home.html`    | Homepage section layout                                           |
| `src/templates/tools.html`   | Differential-equations toolbar and workspace composition          |
| `src/templates/tools/`       | Equations, plot, settings/results windows, and reference notes    |
| `src/templates/partials/`    | Header, footer, hero, featured project, about, contact, terminal  |
| `scripts/lib/components.mjs` | Reusable project, experience, post, and page renderers            |
| `scripts/lib/site.mjs`       | Reads content and composes the page set                           |
| `scripts/lib/templates.mjs`  | Template substitution, HTML escaping, dates, URL checks           |
| `scripts/lib/validate.mjs`   | Generated HTML, links, IDs, and anchor validation                 |
| `assets/css/modules/`        | CSS sources in an explicitly ordered cascade                      |
| `assets/js/components/`      | Independent browser features                                      |
| `assets/js/model/`           | Three.js scene geometry and viewer lifecycle                      |
| `assets/js/tools/`           | Equation parser, solver, analysis, plotting, presets, and UI       |
| `documentation/`             | Maintainer documentation; not copied into the distributable build |

`npm run generate` writes the root `index.html`, blog pages, `classes/index.html`, `tools/index.html`, bundled
`assets/css/site.css`, and the pinned Three.js browser files under `assets/vendor/`.
These generated assets are committed for the existing branch-based GitHub Pages
setup. **Edit the sources, not the generated HTML or bundled stylesheet.**

`npm run build` generates and validates the site, then copies the public files to
`dist/`. Validation occurs before writing the pages. A content error therefore leaves
the last valid pages available during development.

## Rendering conventions

`{{name}}` placeholders in templates require explicit values; an unresolved
placeholder is a build error. Plain JSON text is escaped before insertion into HTML.
Fields named `paragraphsHtml`, `bodyHtml`, and article body files are trusted,
repository-authored HTML. They may contain links and emphasis. They are not an API
for rendering submissions from untrusted users.

Public URLs include `index.html`, `classes/`, `blog/`, `blog/keeping-a-call-alive/`, and `tools/`. Legacy
homepage anchors and terminal commands still resolve to the current sections.
Old article files are retained when an entry is removed from the index; deleting or
redirecting an old URL must be an intentional content decision.

The homepage order is hero, About (01), Selected work (02), Experience (03), Blog
(04), Contact (05), then the optional terminal. `src/templates/home.html` controls
document order; the About content stays in its own partial. Shared navigation and
terminal help list About before Work. Reorder the source HTML when moving a
section so reading, keyboard, and visual order agree. Keep section IDs stable and
update numbering, navigation, terminal help, and order checks together.

Three.js is pinned in `package-lock.json` and copied locally with its MIT license.
There are no runtime CDN requests. The homepage loads the optional viewer on demand;
blog and tools pages do not load Three.js. Navigation and the terminal initialize before the
optional model module is requested.

The shared renderer marks Classes, Blog or Tools as the current navigation destination and
selects each page's browser module through `modulePath`. Its optional `pageClass`
sets a body class for page-specific layout. Tools uses `pageClass: "tools-page"`
to widen the existing page rails and `modulePath: "assets/js/tools/workspace.js"`
independently of the homepage entry point. Other pages retain their normal width.

The Tools template composes four partials: equations, plot, windows, and notes.
Its workspace module owns pending edits, applied configuration, and results;
`components/tool-windows.js` owns native dialog opening, closing, and focus return.
Numerical modules have no DOM dependencies. See [Tools](tools.md) for these
boundaries, dialog form ownership, and adding another utility.

Branch-root GitHub Pages serves committed generated files without running the Node
generator. `npm run check:generated` detects missing or stale public output; run it
before committing after generation. See the [deployment procedure](testing.md#github-pages).
