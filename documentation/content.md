# Adding and editing content

Read [writing conventions](writing-conventions.md) before drafting text. Run
`npm run dev` while editing: it regenerates pages when content, templates, or CSS
modules change. Refresh the browser to see the result.

## Homepage sections

`src/templates/home.html` places About immediately after the hero and before
Projects. The numbered sections are About (01), Projects (02), Experience
(03), Blog (04), and Contact (05). About text, education, and skills
remain in `src/templates/partials/about.html`.

Change section placement in the template's document order, not with CSS ordering.
Keep the shared header (`src/templates/partials/header.html`), terminal hints
(`src/templates/partials/terminal.html`), and terminal help
(`assets/js/components/terminal.js`) in the same order. Preserve existing IDs such
as `about` and `work` so direct links, legacy aliases, and terminal commands keep
their destinations.

## Classes

Edit `content/courses.json` in reverse semester order. Each term has a
`courses` array. Each course needs a `code` such as `CS 47300`, a `title`,
and optionally a `link` with a label and an href relative to `classes/`.
The renderer generates a stable anchor such as `#cs-47300`. Only list
completed courses. Keep academic records, individual grades and future schedules outside
the repository.

## Work experience

Add an object to `content/experience.json`. Its position controls display order.

```json
{
  "organization": "Organization name",
  "role": "Role title",
  "dates": "May — Aug 2027",
  "paragraphsHtml": [
    "Describe what you built and the result. Use <strong>emphasis</strong> sparingly."
  ],
  "link": { "href": "blog/article-slug/", "label": "Read article" },
  "details": {
    "summary": "Additional work",
    "bodyHtml": "Supporting details that do not need to be visible by default."
  }
}
```

The link and details are optional. Keep the main contribution visible when
the details are closed. For an organization with semester projects, replace
`role` and `paragraphsHtml` with a `terms` array, newest first. Each item has
`term`, `name`, `description` and optionally `role` and `href`. The role belongs
to that semester. Link to the continuing position if the work outlasted the term.
See Purdue Stack in [experience.json](../content/experience.json).

## Project rows

Add an object to `content/projects.json` with `title`, `description`, and
`stack` (an array of names). An `id` and `link` (`href` and `label`) are optional.
For several destinations, use a `links` array instead of `link`. Give each link
a short label so they fit side by side on phones. Row
layout and escaping are handled by `projectCard` in `scripts/lib/components.mjs`.
The larger featured project has a different diagram layout and lives in
`src/templates/partials/featured-project.html`.

## Blog entries

1. Create `content/posts/<slug>.html` containing the article body. Use a lowercase
   slug with words separated by hyphens. Do not include a document head, header,
   footer, or an `h1`; those come from the shared page renderer.
2. Add metadata to `content/posts.json`:

```json
{
  "slug": "article-slug",
  "title": "A descriptive technical title",
  "description": "A direct one-sentence summary for the article card.",
  "deck": "A short introduction displayed beneath the title.",
  "date": "2027-08-20",
  "readMinutes": 6,
  "context": "Project name · Summer 2027",
  "topics": ["React Native", "Testing"],
  "featured": true
}
```

3. Use `<h2 id="section-name">Section title</h2>` in the article. The generator
   derives the contents list from these headings. To use shorter contents labels,
   provide `toc: [{ "id": "section-name", "label": "Short label" }]` in metadata.
   Every referenced ID must exist; broken anchors fail the build.
4. Set `featured: true` on the post you want first on the homepage and remove it from the
   previous featured post. The homepage list shows three articles. The hero links to the newest post by date. The blog index lists them all. The URL becomes
   `blog/<slug>/`.
5. Run `npm run check`, then commit the source and generated public files.

To embed one of the shared examples, set `example` to `flow`, `spiral`, `pendulum` or `pulse`
in the post metadata and place `{{example}}` once in the article body.
The site renderer includes the initial plot. `assets/js/article.js` loads
the matching example module. The pendulum and pulse comparison use the pinned
npm release of Sensor Atlas Core during generation. Check article snippets
and expected measurements when updating that dependency.

`pageTitle` is optional. Article assets can be placed under `assets/`; use
`../../assets/...` links from the article body. The article body is trusted authored
HTML, so escape code samples (`&lt;`, `&gt;`, `&amp;`) and do not add inline scripts or
event handlers. Label code blocks and make horizontally scrollable blocks keyboard
focusable, following the existing article.

Shared contact links and résumé location come from `content/site.json`. Education,
skills, and the introductory text live in their named partials. Changing
the featured project, a photograph, or a diagram never requires editing every page.

The current résumé download is `assets/documents/william-zhang-resume.pdf`.
Keep the GPA and remove the phone number from public copies. Verify extracted
text and links before publishing. If the public
path changes, update `resumePath`, project links that point to the résumé, the
`resume` destination in `assets/js/components/terminal.js`, and the PDF browser
check. Preserve previously published dated files for direct-link compatibility.
Review the featured project's metrics and article introductions as well as JSON
entries so roles and figures stay consistent across the site. Record source
changes or explicit exceptions in [content authority](writing-conventions.md#content-authority).

## Tools and examples

The differential-equations utility is composed by `src/templates/tools.html` from
`src/templates/tools/equations.html`, `plot.html`, `windows.html`, and `notes.html`.
Edit each part at its source: equations and initial values in the sidebar, plot
controls beside the plot, settings and results in their named windows, and
explanations in the notes. Keep secondary fields and the sample slider in these
windows so they do not turn into a long form beneath the plot.

Example names, equations, parameters, bounds, and initial values live in
`assets/js/tools/presets.js`, separate from work and blog content. See
[Tools](tools.md#adding-examples-tools-or-pages) for the preset format and adding a
utility with the shared page shell. Method notes and numerical limits must remain
consistent with the implementation.

After editing a template or navigation, run `npm run generate` and commit generated
HTML and CSS as well as source. `npm run check:generated` detects missing or stale
public files. A source-only commit does not update branch-root GitHub Pages.
