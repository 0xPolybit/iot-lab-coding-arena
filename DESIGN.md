---
name: IoT Lab Coding Arena
description: A matte, greyscale workspace for local company interview practice, with one golden-hour accent.
colors:
  canvas: "#111111"
  shell: "#151515"
  surface: "#191919"
  control: "#1F1F1F"
  raised: "#252525"
  active: "#2A2A2A"
  line: "#2E2E2E"
  line-strong: "#808080"
  copy: "#E6E6E6"
  muted: "#BABABA"
  faint: "#A1A1A1"
  inverse: "#E6E6E6"
  inverse-hover: "#F2F2F2"
  on-inverse: "#141414"
  on-accent: "#1A1A1A"
  focus: "#D9D9D9"
  selection: "#4A4A4A"
  light-canvas: "#E9E9E9"
  light-shell: "#E2E2E2"
  light-surface: "#F3F3F3"
  light-control: "#F8F8F8"
  light-raised: "#EAEAEA"
  light-active: "#DEDEDE"
  light-line: "#D2D2D2"
  light-line-strong: "#737373"
  light-copy: "#1B1B1B"
  light-muted: "#3D3D3D"
  light-faint: "#5A5A5A"
  light-inverse: "#1F1F1F"
  light-inverse-hover: "#383838"
  light-on-inverse: "#F3F3F3"
  light-focus: "#262626"
  light-selection: "#C4C4C4"
  accent-start: "#2460DA"
  accent-end: "#F6D365"
typography:
  display:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "26px"
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  body:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter Variable, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    letterSpacing: "0.01em"
  code:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.69
rounded:
  xs: "5px"
  sm: "6px"
  md: "7px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.inverse}"
    textColor: "{colors.on-inverse}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  button-secondary:
    backgroundColor: "{colors.control}"
    textColor: "{colors.copy}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.copy}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  badge-strong:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.copy}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  text-field:
    backgroundColor: "{colors.control}"
    textColor: "{colors.copy}"
    rounded: "{rounded.xs}"
    padding: "0 10px"
    height: "34px"
  navigation-active:
    backgroundColor: "{colors.active}"
    textColor: "{colors.copy}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "37px"
  workspace-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
---

# Design System: IoT Lab Coding Arena

## Overview

**Creative North Star: "Graphite Bench"**

The Instrument Bench layout: persistent navigation, a stable problem panel, the editor beside it, and execution readings that appear below the editor once there is something to read. The material changes. Dark mode is matte graphite; light mode is matte drafting paper. A single static grain sits over the whole app, so every region reads as one object. Hierarchy comes from tonal steps, hairline borders, type weight and icon shape, never from hue.

The one colour is the golden-hour gradient, a blend from IoT Lab royal blue to golden yellow. It appears in four places only: the identity mark, an accepted verdict, the rank-one medal and the certificate. Each is either the product's identity or something the student earned, so the colour always means something.

Inter carries navigation, controls and problem prose. IBM Plex Mono is reserved for code and measured data: identifiers, compiler commands, timings, and input or output. Motion stays brief and respects reduced-motion preferences.

**Key Characteristics:**

- Matte neutral surfaces in both themes, with a static grain and no gloss or ambient shadows.
- Greyscale only, apart from the coloured difficulty dots, company logos and profile photos. Primary actions are an inverse neutral fill, so the accent is never spent on buttons.
- States are shapes plus words: a filled, hollow or outlined mark with a label, and failures are heavier than passes.
- The golden-hour gradient is the only chromatic element in the interface, used sparingly. Company logos and profile photos keep their own colours.

## Colors

### Neutral ladder

Every neutral has zero chroma (R equals G equals B). Dark mode uses the `canvas` through `active` steps; light mode uses the `light-*` steps. Pure black and pure white are avoided so the matte surface does not look glossy or harsh.

- **Canvas, shell, surface:** the layered background, sidebar and panel steps.
- **Control, raised, active:** inputs, hover and raised controls, and selected rows.
- **Line and line-strong:** hairline dividers are decorative only. Form-control boundaries and state borders use `line-strong`, which keeps them at 3:1 or better.
- **Copy, muted, faint:** primary, secondary and tertiary text. Faint text sits only on canvas through active, where it passes 4.5:1.
- **Inverse and on-inverse:** the primary action fill and its text.
- **Focus:** a 2px ring with a 2px offset, the highest-contrast neutral in each theme.
- **Selection:** a neutral wash behind selected text.

### Accent

`accent-start` `#2460DA` (IoT Lab royal blue) to `accent-end` `#F6D365` (golden yellow) at 135 degrees, interpolated in OKLCH along the longer hue arc (`in oklch longer hue`). The blend passes through violet, rose and orange rather than through green or grey, which keeps it a sunset rather than an aurora. The icons sit on the midpoint (`#EC6DA0`), where ink (`#1A1A1A`) passes at 6.0:1. The blue corner carries no text. Light mode adds a 1px inner ring to gradient elements, because gold on a light surface is faint.

The gradient appears only on:

1. **Brand mark:** the merged logo, a golden-hour tile with the pixel prompt glyph, in the window title bar, on the sign-in screen and on the loading screen.
2. **Accepted verdict:** a disc behind the check icon, including the one in the sign-in illustration.
3. **Rank-one medal:** the disc behind the first-place number.
4. **Certificate:** a band of pixel tiles in flat steps of the gradient, with ink motifs like the one in the logo. Certificates are images that leave the app, so they look the same in both themes.

None of these is interactive. Ordinary buttons never use the gradient.

### States without hue

| State                  | Mark                          | Label rule                               | Treatment                                       |
| ---------------------- | ----------------------------- | ---------------------------------------- | ----------------------------------------------- |
| Loading                | Muted solid dot               | "Loading …"                              | Plain text                                      |
| Ready                  | Hollow ring                   | Short status word                        | Muted ring                                      |
| Running                | Solid dot with halo           | "Running …"                              | Copy text, medium weight                        |
| Accepted               | Check in gradient disc        | "Accepted"                               | Copy, semibold                                  |
| Wrong answer or failed | Cross, circle-x or timer icon | Status word, with the count when partial | Copy outline box, semibold                      |
| Partial                | As failed                     | "3 of 5 cases passed"                    | Softer line-strong outline                      |
| Warning                | Triangle or alert icon        | Plain sentence                           | Raised surface, strong hairline, muted left bar |
| Error                  | Octagon or alert icon         | Plain sentence                           | Copy outline, copy left bar                     |
| Unavailable            | Hollow faint ring             | "Unavailable"                            | Faint text                                      |

**The Named-Shape Rule.** Every state pairs a shape with a plain word. Colour never carries state alone.

## Texture

A static, fixed grain layer (`body::after`) covers the app in both themes. It is an SVG turbulence tile embedded as a data URI, with alpha baked in (dark: white specks up to 6%; light: black specks up to 5%). It uses normal blending, so it adds no compositing cost on scroll. It has `pointer-events: none` and is removed under forced colours, high-contrast and print. Top-layer dialogs and their backdrops carry the same grain directly, because the overlay cannot reach them. Monaco and the sign-in page are grained too.

## Typography

**Display Font:** Inter Variable (with sans-serif fallback)
**Body Font:** Inter Variable (with sans-serif fallback)
**Label/Mono Font:** IBM Plex Mono (with monospace fallback)

Inter keeps navigation, forms and problem statements calm. IBM Plex Mono gives code and measurements a precise voice without pushing ordinary prose into a technical style.

### Hierarchy

- **Display** (550, 26px, 1.2 line height): the sign-in and first-administrator titles only.
- **Headline** (500, 22px, 1.3 line height): page titles.
- **Title** (500, 15px): section and panel headings.
- **Body** (400, 13px, 1.5 line height): default interface and supporting copy.
- **Label** (500, 11px, sentence case): compact metadata. No text is smaller than 11px and nothing is set in all caps.
- **Code** (400, 13px, 22px line height): Monaco editor content and code-like values.

**The Mono-For-Data Rule.** Use IBM Plex Mono for code, problem identifiers, compiler commands, timings, and aligned numeric readings. Keep explanatory prose in Inter.

## Layout

The desktop shell places a narrow, persistent navigation column beside a flexible main region. Pages use a centred content area with a capped width. Inside it, thin dividers and stable panels organise dense task information. At 820px the sign-in layout becomes a single column. At 720px the navigation narrows to a 64px rail and the problem and editor regions stack. The 320px minimum viewport is respected, and content regions scroll rather than shrinking text.

## Elevation & Depth

The system is flat by default. Tonal steps and 1px borders create depth; no ambient card shadows are used. The only halo is the running indicator's 3px ring.

**The Flat-By-Default Rule.** Keep panels flat at rest. Use the running halo for state emphasis only.

## Shapes

Controls and panels use 5–7px corners, marks 8px, and badges and avatars are fully round. Hairline strokes define boundaries; ornamental geometry is avoided.

## Components

### Icons and avatars

Icons come from Phosphor, regular weight; the filled weight marks a selected bookmark and the Run and Submit actions. A person without a profile photo gets a dithered greyscale disc derived from their name, never initials.

### Buttons

- **Primary:** inverse neutral fill with on-inverse text, hovering to the inverse-hover step. The compact workspace action is 32px high.
- **Secondary:** control fill with a quiet border; hover strengthens the border and lifts the background.
- **Ghost:** transparent at rest, with a raised background on hover.
- **Destructive:** an outlined, semibold button with a leading icon. It fills with the inverse tone only on hover, so it stays distinct from primary without red.
- **Focus and disabled:** a 2px neutral focus ring with a 2px offset. Disabled buttons drop to 45% opacity and ignore pointer input.

### Badges

Badges are full pills with a 1px border and compact text.

- **Default:** muted text on a hairline border (for example, a role or an Archived mark).
- **Strong:** copy text on a raised fill with a strong border (published, available, admin).
- **Inverse:** the inverse fill (the current user's "You").
- **Quiet:** faint text on a raised fill (drafts, guests, unavailable).

### Cards, containers and fields

Page panels use the surface fill with no border; dialogs and popovers keep a hairline border. Lists are separated by hairlines rather than shadows. Selects and search fields inside pages are borderless on a raised or control fill. Other inputs use the control fill, a `line-strong` border, and 5px corners. Native option lists inherit the active theme, and the selected option uses the inverse tone.

### Navigation

The sidebar is always an icon rail: 76px wide on desktop and 64px at 720px and below. Rail links are 44px wide and at least 42px high, with muted icons at rest. Each link and the account button shows its label in a tooltip to the right on hover or keyboard focus, with no delay. The active link uses the active fill, a strong hairline and copy text. The active marker is a small solid dot in its top-right corner.

### Window title bar

The window has no native frame, so a 36px strip in the shell fill, with a hairline underneath, carries the merged logo at 16px and the app name. A hairline divider then starts the breadcrumb trail, for example "Problems Bank › Google › Two Sum": ancestors are links, and the last crumb is the current page. Long trails truncate with an ellipsis, and the last crumb keeps its width. The crumbs sit outside the drag regions so their links take clicks, and the space after them stays draggable. The minimize, maximize or restore, and close controls sit at the right. Each control is 46px wide: quiet at rest, raised on hover. Close inverts to the inverse tone on hover instead of turning red.

### Problems Bank

The student page is named Problems Bank. A header row holds the title, search and refresh. Below it sit the last unfinished problem with its Resume action, saved problems as pills, then a dense grid of borderless company cards, each a centred column of logo, name, solved count and a short progress bar. A card with nothing solved shows its problem count and no bar, and an Archived badge sits in the top-right corner without taking layout space, only when every sheet is archived. All 35 companies fit a 1600 by 900 window. Search matches company names and sheet titles.

### Pages

Every page starts with one header row: a 22px title on the left, and its actions and a borderless refresh button on the right. Content sits in borderless surface panels with 10px corners and faint row dividers. Company, Events, Leaderboard, Admin and Profile pages are capped at 1160px and Settings at 940px, so a name and its numbers stay close together.

- **Company:** logo and sheet title, then one progress line (bar, solved, attempted, rank) with the Unsolved only switch, then one line of pills linking to matching roadmap.sh roadmaps and the company's hiring pages, then the problem table. A sheet switcher shows only when the company has several sheets.
- **Events:** one section per code marathon, newest first: company logo, name, dates, time left and Solve problems. Below them sit the student's own progress and the standings. "3 + 2" separates problems solved during the marathon from earlier ones, which take the faint part of the progress bar. A medal marks everyone who earned the badge.
- **Leaderboard:** the sheet picker sits in the header and names the current scope. Units live in the column headers, never in the rows. The Badges column shows a medal and the number of marathons won. The current student's row uses the active fill.
- **Profile:** identity in the header, the activity grid across the full width, then recent submissions beside latest solves.
- **Settings:** section names on the left and one panel of label-and-control rows on the right. On/off choices are switches. Descriptions are left out unless a label alone is unclear.
- **Admin:** users and roles only, because company sheets and problems come from the public catalog. The role select is the only place a role appears. Granting or removing an administrator always asks for confirmation, and removal warns that another administrator must remain.
- **Sign-in and first administrator:** a narrow form beside a flat, symmetrical illustration, which is hidden at 820px and below.

Filters are segmented controls without counts or dividers.

### Execution and leaderboard

- **Problem workspace:** one action bar (back, title, difficulty, timer, bookmark, Run, Submit) over borderless surface panels with 10px corners. The 8px gaps between panels are the resize handles, and their grip shows on hover and focus.
- **Statement:** 14px text with every example inline, then constraints. The input and output format and the topics stay closed until asked for.
- **Code:** the editor shares the surface tone. Its header holds the language, the draft state and one options menu. A toolchain warning shows only when the selected language cannot run.
- **Results:** hidden until the first run, and can be hidden again. Cases are listed on the left, and the chosen case shows input, expected and actual output side by side. The first failing case is selected. Judge case values are never shown.
- The verdict and per-case rows follow the state table above.
- Leaderboard ranks use tonal steps: rank one is a number on the gradient disc, rank two a number on a neutral disc, rank three a semibold number with no disc.
- Difficulty dots are coloured: green for easy, amber for medium, red for hard. The word beside them or their accessible label carries the same meaning.
- Company logos and profile photos keep their colours. Beyond these and the difficulty dots, the gradient is the only other colour in the interface chrome.

## Do's and Don'ts

### Do

- **Do** pair every state with a shape and a plain word.
- **Do** keep primary actions inverse neutral, and reserve the gradient for the four placements above.
- **Do** keep focus rings neutral and high-contrast in both themes.
- **Do** keep faint text only on canvas through active.
- **Do** reserve IBM Plex Mono for code, identifiers, commands, timings, and aligned measurements.
- **Do** show truthful loading, empty and permission-error states; never invent problem text, user records, scores or standings.

### Don't

- **Don't** add hue to the interface. The accent gradient, company logos and profile photos are the only exceptions.
- **Don't** use the gradient on buttons, borders, text or backgrounds beyond the four placements.
- **Don't** set explanatory prose in the mono face.
- **Don't** communicate compile, run or judge state through colour or motion alone.
- **Don't** add ambient shadows, gloss or glass effects to ordinary containers.
