---
name: IoT Lab Coding Arena
description: A dark, editor-first workspace for local weekly challenge solving.
colors:
  primary: "#7ce0b7"
  primary-strong: "#a0efcf"
  warning: "#f3bf75"
  danger: "#ff8585"
  neutral-bg: "#101317"
  surface-sidebar: "#12171b"
  surface-editor: "#141a1f"
  surface-button: "#161c21"
  surface-control: "#171e23"
  surface-hover: "#1a2227"
  surface-raised: "#1d252b"
  nav-active: "#1a2722"
  nav-active-text: "#c4f3df"
  line: "#2b363d"
  line-strong: "#3a4a52"
  copy: "#e5edee"
  muted: "#a1adb2"
  faint: "#849198"
  ink: "#111a18"
typography:
  display:
    fontFamily: "Inter, sans-serif"
    fontSize: "clamp(38px, 4.3vw, 62px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "10px"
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
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  button-secondary:
    backgroundColor: "{colors.surface-button}"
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
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.danger}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "32px"
  badge-signal:
    backgroundColor: "rgb(124 224 183 / 10%)"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  text-field:
    backgroundColor: "{colors.surface-control}"
    textColor: "{colors.copy}"
    rounded: "{rounded.xs}"
    padding: "0 10px"
    height: "34px"
  navigation-active:
    backgroundColor: "{colors.nav-active}"
    textColor: "{colors.nav-active-text}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "37px"
  workspace-panel:
    backgroundColor: "{colors.surface-editor}"
    rounded: "{rounded.md}"
---

# Design System: IoT Lab Coding Arena

## Overview

**Creative North Star: "Instrument Bench"**

The interface treats local execution as the shared signal across questions, code, and results. Graphite and charcoal surfaces form a quiet working instrument; fine dividers, compact labels, and restrained mint accents make the active state legible without turning the workspace into decoration.

Inter is the intentionally selected face for navigation, controls, and readable problem prose. IBM Plex Mono is reserved for code and information that benefits from stable alignment: identifiers, compiler commands, timings, and input or output. Execution states pair color with plain-language labels or icons, and motion stays brief and respects reduced-motion preferences.

**Key Characteristics:**

- Dark, low-glare surfaces distinguished by tonal steps and hairline borders.
- A single mint signal for primary action and ready/progress states; amber and red carry warning and failure.
- Inter UI typography paired with IBM Plex Mono for code and measured data.
- Compact, persistent work regions with explicit text labels and visible focus.

## Colors

The palette is graphite-led. A controlled mint signal carries primary action and ready/progress; amber and red are reserved for status. Neutral surface steps separate the shell, editor, controls, and hover states.

### Primary

- **Lab Signal Mint**: Primary action, active navigation details, and ready/progress indicators. The stronger mint is reserved for hover and high-contrast emphasis.

### Secondary

- **Instrument Amber**: Waiting, warning, and caution states.
- **Instrument Red**: Failed or destructive states; keep it out of decorative use.

### Neutral

- **Graphite Canvas**: The application canvas behind all working regions.
- **Charcoal Sidebar**: Navigation and shell regions.
- **Editor Graphite**: Editor and panel surfaces.
- **Control Slate**: Selects and form fields.
- **Lifted Slate**: Hover and raised controls.
- **Cool Copy**: Main text and readable headings.
- **Muted Steel**: Supporting labels and secondary copy.
- **Quiet Steel**: Captions, metadata, and low-priority detail.
- **Hairline Slate**: Panel boundaries, table rows, and section dividers.
- **Strong Slate**: Hovered control borders and stronger separation.
- **Deep Ink**: Text on the mint primary action.
- **Active Forest**: Muted green backing for selected navigation, paired with pale mint text.

**The Named-State Rule.** Every state color is paired with a plain-language label, icon, or both; color never carries the meaning alone.

## Typography

**Display Font:** Inter (with sans-serif fallback)  
**Body Font:** Inter (with sans-serif fallback)  
**Label/Mono Font:** IBM Plex Mono (with monospace fallback)

**Character:** Inter keeps compact navigation, forms, and problem statements calm and readable. IBM Plex Mono gives code and measurements a precise, aligned voice without pushing ordinary prose into a technical style.

### Hierarchy

- **Display** (500, responsive 38–62px, 1.08 line height): The sign-in introduction only.
- **Headline** (500, 22px, 1.3 line height): Page titles.
- **Title** (500, 15px): Section and panel headings; larger problem titles use the same restrained weight.
- **Body** (400, 13px, 1.5 line height): Default interface and supporting copy.
- **Label** (500, 10px, slight positive tracking): Navigation captions and compact metadata; local components use 9–11px as needed.
- **Code** (400, 13px, 22px line height): Monaco editor content and code-like values.

**The Mono-For-Data Rule.** Use IBM Plex Mono for code, question identifiers, compiler commands, timings, and aligned numeric readings. Keep explanatory prose in Inter.

## Layout

The desktop shell places a narrow, persistent navigation column beside a flexible main region. Pages use a centered content area with a capped width and generous outer gutters; inside it, thin dividers and stable panels organize dense task information. The weekly editor’s exact panel arrangement is defined in the weekly-workspace surface brief.

At 1150px the navigation and editor columns contract. At 930px the editor toolbar can wrap into two rows. At 820px the sign-in layout becomes a single column. At 720px the navigation becomes a 64px icon rail, table columns reduce, and the question and editor regions stack so code and results remain usable. Respect the 320px minimum viewport and allow content regions to scroll rather than shrinking text into illegibility.

Use a compact 4/8/12/16/24px rhythm for controls and panel interiors; larger page gutters are set by the individual surface. Keep result status next to the result it describes.

## Elevation & Depth

The system is flat by default. Tonal surface changes and 1px borders define depth; broad card shadows are not part of the observed system. The only recurring halo is a subtle mint ring around small ready/running indicators.

**The Flat-By-Default Rule.** Keep panels flat at rest. Use the existing small status halo for state emphasis; do not add ambient shadows to ordinary containers.

## Shapes

The form language is softly squared and restrained: 5–7px corners for controls and panels, 8px for small marks, and full-round shapes for badges and avatars. Hairline strokes define boundaries. Avoid heavy outlines or ornamental geometry that competes with code and problem content.

## Components

### Buttons

Buttons are compact, direct, and text-led.

- **Shape:** Softly rounded corners (6px).
- **Primary:** Mint fill with dark ink; the small workspace action is 32px high with 12px horizontal padding.
- **Secondary:** Panel fill with a quiet border; hover strengthens the border and lifts the background.
- **Ghost:** Transparent at rest; the muted label gains a raised background on hover.
- **Danger:** Isolated red text and border; hover adds a restrained red wash.
- **Focus / Disabled:** Keep the visible mint focus ring with a 2px offset. Disabled buttons fade and do not respond to pointer input. The default medium button is 40px high; compact workspace actions are 32px.

### Chips

Status badges use a full pill shape, 1px semantic border, subtle tinted backing, and compact text. Quiet badges use a raised neutral backing. Difficulty and role labels retain explicit words.

### Cards / Containers

Panels use an editor-charcoal fill, a fine slate border, and softly squared corners (typically 6–7px). Table and list rows are separated by hairlines rather than shadows. Use surface changes to distinguish active rows.

### Inputs / Fields

Selects and form fields use a dark control fill, 1px slate border, and 5px corners. A typical single-line field is 34px high. Focus uses the shared 2px mint outline with a 2px offset; multiline code-like fields use IBM Plex Mono.

### Navigation

Desktop navigation is a 236px column, contracting at narrower widths and becoming a 64px icon rail at 720px and below. Links are 37px high with a muted default, a subtle raised hover surface, and a green-tinted active row. Preserve the active marker and accessible focus treatment.

### Local Execution State

The results panel has a distinct top divider and a 40px tab strip; the active tab is marked by a 2px mint underline. Running, ready, accepted, and failed states keep text or icon labels beside their signal. The output area remains directly adjacent to run state and result readings.

## Do's and Don'ts

### Do:

- **Do** pair every status color with explicit text or an icon.
- **Do** reserve IBM Plex Mono for code, identifiers, commands, timings, and aligned measurements.
- **Do** separate regions with tonal shifts and fine borders; keep neutral panels flat.
- **Do** preserve visible focus treatment and reduced-motion behavior.
- **Do** show truthful loading, empty, and permission-error states; never populate absent challenges, people, or results with invented data.

### Don't:

- **Don't** use amber or red as decorative accents.
- **Don't** set explanatory prose in the mono face.
- **Don't** communicate compile, run, or judge state through hue or motion alone.
- **Don't** invent challenge text, user records, scores, or standings.
