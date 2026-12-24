# Contributing to the portfolio

Start with the [writing guide](documentation/writing-conventions.md) and
[design system](documentation/design-system.md). For a new page, follow the
[page guide](documentation/new-pages.md).

## Writing

Read the draft out loud. Would William say it that way to someone who asked
what he worked on? Keep the detail that answers the question.

- Give the title one job. “Timing a pendulum” names the subject. The first
  paragraph can explain why the recording shows nine cycles.
- Use “I” for individual work and “we” for a team result. Be precise about dates,
  roles and what shipped. If a project continued after a semester, say so.
- Let each piece find its own opening. A phone left on a stand makes an idle
  timer easy to understand. A project listing may only need a single sentence.
  Repeating the same setup across pages makes even good writing sound generic.
- Cut claims that could describe almost any project. Keep the tool, observation
  or decision that makes this one worth reading.

## Layout

Use the existing page rails, monospace type, quiet colors and square controls.
Group related work under one heading. Align names, dates and links so someone
can skim the page on a phone. Use spacing and a fine rule between entries.
Save panels for controls that work together.

Keep the main point visible. Put optional implementation details in a disclosure.
Use motion when it shows a change, such as a cursor moving through a recording.
The text and initial figure should still make sense with scripts disabled.

## Before publishing

1. Edit the [content sources](documentation/content.md), templates, CSS modules
   and browser modules. Generate public HTML and the stylesheet with
   `npm run build`.
2. Review the actual page on a phone-sized viewport and a desktop. Try keyboard
   navigation, a direct link to the section and reduced motion.
3. Follow the [test guide](documentation/testing.md). Run `npm run check`,
   `npm run check:generated` and `git diff --check`. Include generated files
   with the source changes.
4. Review the staged files as public material. Keep private coursework,
   transcripts, individual grades, personal phone numbers and credentials out
   of the repository. Check public résumé links and preserve the displayed GPA.
