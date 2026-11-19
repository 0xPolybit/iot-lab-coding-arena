# Weekly challenge workspace

<!-- impeccable:surface-schema 1 -->

## Mode

Operate. Students use this screen to continue the current IoT Lab weekly challenge, understand a problem, write code, run it, and inspect the local result.

## Confirmed product truth

- Primary workflow: complete weekly IoT Lab challenges.
- Users are verified `@kiit.ac.in` students, IoT Lab members, and administrators.
- The user chose a dark, editor-first Instrument Bench direction and a code-first build.
- The Tauri/Rust client owns local compiler detection, compilation, execution, and judging.
- No challenge content or score data exists yet. Empty states must say so instead of showing fabricated competition data.

## Direction: Instrument Bench

A dark working surface borrows the organization of a lab instrument bench: questions, code, and execution readings stay in distinct, persistent regions, while a single execution signal connects compile, run, and judge. The instrument language supplies state and layout; plain labels keep actions understandable.

### First viewport

At desktop width, persistent navigation leads to weeks, questions, the leaderboard, settings, and (for administrators) admin tools. The weekly workspace puts the selected question and sample cases in one stable side region. Monaco owns the central working area, with language, run, and submit controls above it and execution output directly below. The compile → run → judge state appears as text and status markers.

### System grammar

- **Material:** matte graphite surfaces in dark mode and matte drafting-paper surfaces in light mode, with one static grain across the whole app. Every interface colour is neutral, so hierarchy comes from tonal steps, hairlines and type weight. The blue-to-gold golden-hour gradient appears only as the brand mark, the accepted verdict and the rank-one medal. Company logos keep their own colours. Failures carry heavier weight and an icon, so state never depends on colour.
- **Typography:** Inter for UI copy; IBM Plex Mono for code, question IDs, and measurements. Keep prose readable and reserve monospace for actual code or data.
- **Topology:** stable regions tile the desktop surface. Route changes replace region contents without hiding the editor when it remains relevant.
- **Controls:** explicit verbs (Run, Submit, Open question). The primary action gets one signal accent; dangerous actions remain visually isolated.
- **Responsive behavior:** collapse navigation and the question panel by priority, keep the editor usable, and keep run status adjacent to results. Respect reduced-motion preferences.
- **Signature interaction:** running code updates one compile → run → judge indicator and its result rows; status is visible immediately and has a reduced-motion equivalent.

### Reach and content

Carry the panel and state grammar into question browsing, leaderboard rows, settings, and admin editing. Use real Firestore questions and role documents when present. Until they are configured, show useful loading, empty, and permission-error states without synthetic people, scores, or problem statements.

### Risk

Instrument vocabulary could make basic programming actions harder to parse. Keep every control and status explicitly named in plain language.

## Direction decision

The user selected Instrument Bench from the offered direction round. Code-first is the recorded build workflow. The category-standard path remains a conventional dark editor with a question list and results pane.

## Grounded directions considered

1. Weekly problem-set folio: an editorial weekly packet keeps the challenge sequence visible.
2. Workshop field log: a student solve journal emphasizes resumable attempts.
3. Dark coding console: a familiar IDE layout gives the editor and output maximum priority.
4. Competition score sheet: standings and solved-state data lead the first view.
5. Instrument Bench: local execution states organize the weekly work surface. (Assigned direction, selected by the user.)
6. Campus bulletin: weekly release information leads, with questions as a clear index.
7. Question index: topic and week relationships aid navigation without replacing the code workspace.

## Challenger evaluation

Scored on audience identification and product clarity after adapting each system to the app's real workflow.

- **Dark-first developer console — competitive.** It clearly communicates editing and execution, but says less about KIIT's weekly IoT Lab workflow. Retain stable panel regions and isolated destructive actions.
- **Star atlas — declined.** Its mapping metaphor obscures question progression. Retain a clear index that locates the active week and question.
- **Catalog sleeve — declined.** The coding task is more important than encoded artifact names. Retain a stable visible question ID.
- **Zoo map — declined.** The large organic map makes code and question details subordinate. Retain clear grouping and sequential wayfinding.
- **Data-sublime barcode field — declined.** High-density monochrome data weakens code readability and accessibility. Retain tabular alignment for scores and timings, with reduced motion.

## Quality references

The design roll supplied reference boards for the dark-first developer console, star atlas, catalog sleeve, zoo map, and data-sublime field. The web inspection tool could not open the supplied `.webp` files, so the direction uses their textual system descriptions as comparison criteria, not visual templates. The selected Instrument Bench is code-first and has no approved comp.
