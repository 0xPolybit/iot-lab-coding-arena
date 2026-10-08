---
name: IoT Lab Coding Arena
description: A dark, editor-first workspace for local weekly challenge solving.
colors:
  primary: "#2460da"
  primary-strong: "#6f99ff"
  secondary: "#4cc6e7"
  success: "#6ccf9f"
  warning: "#f3bf75"
  danger: "#ff8585"
  neutral-bg: "#080e20"
  surface-sidebar: "#0e162a"
  surface-editor: "#10192e"
  surface-button: "#131d34"
  surface-control: "#141f36"
  surface-hover: "#18243c"
  surface-raised: "#1c2942"
  nav-active: "#13203b"
  nav-active-text: "#c8d9ff"
  line: "#243450"
  line-strong: "#35486a"
  copy: "#edf2ff"
  muted: "#a5b4cf"
  faint: "#7f92b0"
  ink: "#ffffff"
  light-canvas: "#f7f6f2"
  light-surface: "#ffffff"
  light-raised: "#edf1f8"
  light-copy: "#101c38"
  light-muted: "#4e5f7f"
  light-line: "#d8e0ef"
  light-primary-strong: "#1e4fb3"
  light-success: "#147853"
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
    backgroundColor: "rgb(36 96 218 / 10%)"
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

The interface treats local execution as the shared signal across questions, code, and results. Deep navy surfaces form a quiet working instrument; fine dividers, compact labels, and IoT Lab royal blue make actions and active states legible without turning the workspace into decoration. The light theme uses the website's warm-white canvas and navy lettering.

Inter is the intentionally selected face for navigation, controls, and readable problem prose. IBM Plex Mono is reserved for code and information that benefits from stable alignment: identifiers, compiler commands, timings, and input or output. Execution states pair color with plain-language labels or icons, and motion stays brief and respects reduced-motion preferences.

**Key Characteristics:**

- A composed dark navy theme and a warm-white light theme, each with clear tonal steps and hairline borders.
- IoT Lab royal blue for primary action, focus, and selection; cyan for secondary information; green, amber, and red retain success, warning, and error meaning.
- Inter UI typography paired with IBM Plex Mono for code and measured data.
- Compact, persistent work regions with explicit text labels and visible focus.

## Colors

The palette follows the public [IoT Lab website](https://www.iotkiit.in/): royal blue `#2460DA`, navy `#060D29`, and cyan accents. The application keeps that blue concentrated on actions, focus, and selection so the code and problem content remain easy to scan.

### Primary

- **Lab Royal Blue**: Primary action and active navigation. `#2460DA` is the shared action fill; brighter blue is used for dark-theme focus and text accents.

### Secondary

- **Signal Cyan**: Secondary informational highlights and the attempted-state accent.
- **Solve Green**: Accepted solutions, solved counts, and healthy connectivity; never used for primary actions.
- **Instrument Amber**: Waiting, warning, and caution states.
- **Instrument Red**: Failed or destructive states; keep it out of decorative use.

### Neutral

- **Midnight Canvas**: Dark application canvas (`#080E20`) behind the working regions.
- **Navy Sidebar**: Navigation and shell (`#0E162A`).
- **Editor Navy**: Editor and panel surface (`#10192E`).
- **Control Navy**: Selects and form fields (`#141F36`).
- **Raised Navy**: Hover and raised controls (`#18243C` to `#1C2942`).
- **Warm Canvas**: Light theme page surface (`#F7F6F2`) with white panels.
- **Navy Copy**: Primary light-theme text (`#101C38`) and readable headings.
- **Steel Blue**: Supporting labels, quiet metadata, and hairline separators.
- **Active Blue Wash**: Pale blue in light mode and a deep blue wash in dark mode for selected navigation.
- **White Ink**: High-contrast text on the royal-blue primary action.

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

The system is flat by default. Tonal surface changes and 1px borders define depth; broad card shadows are not part of the observed system. The only recurring halo is a subtle blue ring around small active/running indicators.

**The Flat-By-Default Rule.** Keep panels flat at rest. Use the existing small status halo for state emphasis; do not add ambient shadows to ordinary containers.

## Shapes

The form language is softly squared and restrained: 5–7px corners for controls and panels, 8px for small marks, and full-round shapes for badges and avatars. Hairline strokes define boundaries. Avoid heavy outlines or ornamental geometry that competes with code and problem content.

## Components

### Buttons

Buttons are compact, direct, and text-led.

- **Shape:** Softly rounded corners (6px).
- **Primary:** Royal-blue fill with white text; the small workspace action is 32px high with 12px horizontal padding.
- **Secondary:** Panel fill with a quiet border; hover strengthens the border and lifts the background.
- **Ghost:** Transparent at rest; the muted label gains a raised background on hover.
- **Danger:** Isolated red text and border; hover adds a restrained red wash.
- **Focus / Disabled:** Keep the visible blue focus ring with a 2px offset. Disabled buttons fade and do not respond to pointer input. The default medium button is 40px high; compact workspace actions are 32px.

### Chips

Status badges use a full pill shape, 1px semantic border, subtle tinted backing, and compact text. Quiet badges use a raised neutral backing. Difficulty and role labels retain explicit words.

### Cards / Containers

Panels use an editor-navy fill, a fine blue-gray border, and softly squared corners (typically 6–7px). Table and list rows are separated by hairlines rather than shadows. Use surface changes to distinguish active rows.

### Inputs / Fields

Selects and form fields use a navy control fill in dark mode and a cool-white fill in light mode, with a 1px blue-gray border and 5px corners. Native option lists inherit the active theme's surface and text colors; selection uses the royal-blue action color. A typical single-line field is 34px high. Focus uses the shared 2px blue outline with a 2px offset; multiline code-like fields use IBM Plex Mono.

### Navigation

Desktop navigation is a 236px column, contracting at narrower widths and becoming a 64px icon rail at 720px and below. Links are 37px high with a muted default, a subtle raised hover surface, and a blue-tinted active row. Preserve the active marker and accessible focus treatment.

### Local Execution State

The results panel has a distinct top divider and a 40px tab strip; the active tab is marked by a 2px blue underline. Running, ready, accepted, and failed states keep text or icon labels beside their signal. The output area remains directly adjacent to run state and result readings. Accepted states use green, separate from blue actions.

## Do's and Don'ts

### Do:

- **Do** pair every status color with explicit text or an icon.
- **Do** keep royal blue for actions and selection, cyan for secondary information, and green for solved/healthy states.
- **Do** reserve IBM Plex Mono for code, identifiers, commands, timings, and aligned measurements.
- **Do** separate regions with tonal shifts and fine borders; keep neutral panels flat.
- **Do** preserve visible focus treatment and reduced-motion behavior.
- **Do** show truthful loading, empty, and permission-error states; never populate absent challenges, people, or results with invented data.

### Don't:

- **Don't** use amber or red as decorative accents.
- **Don't** set explanatory prose in the mono face.
- **Don't** communicate compile, run, or judge state through hue or motion alone.
- **Don't** invent challenge text, user records, scores, or standings.
