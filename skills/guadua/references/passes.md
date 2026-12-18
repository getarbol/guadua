# Review passes

A pass is one way of looking at a screen, named so it can be asked for. The «Review a screen» list in `SKILL.md`
covers everything at once; a pass goes deep on one concern. Each rule here points at a rule Guadua already has
(`docs/ui-system.md`, `docs/design.md`, `docs/waiting.md`, `docs/errors.md`, `docs/forms.md`, `docs/address.md`): a
pass applies the system and adds nothing to it.

## How to run a pass

1. Picture the screens first: `npx guadua-shots` (or `--only=<screen>`) writes `.guadua/shots/`, one picture per
   screen, state and variant (`<screen>-<state>-desk.png`, `-desk-dark.png`, `-phone.png`), and `report.json` with
   what it measured.
2. Give a **fresh agent** the pictures, `report.json`, this file and the names of the passes to run. Not your
   explanation of the change: the reviewer sees what a person sees.
3. The reviewer reports **findings ranked**, worst first. Each finding names:
   - the picture (`patients-empty-phone.png`),
   - what is wrong, in one sentence, where in the picture,
   - the Guadua rule it breaks (the file and section, a component or a recipe),
   - the fix, when it is plain («use `EmptyState`», «drop the description»).
4. Fix, picture again, and run the same passes on the new pictures until they find nothing.

Which passes fit:

| Change                                  | Passes                                    |
| --------------------------------------- | ----------------------------------------- |
| A new list, table or record page        | harden, polish, adapt                     |
| A new form or dialog                    | harden, clarify, adapt                    |
| Copy only                               | clarify                                   |
| A screen that feels busy or loud        | calm, polish                              |
| Any change to a screen                  | adapt, on the `-phone` pictures           |

## polish (pulir)

**When.** A screen is built and works; before calling it done.

**Look at.** The `-desk` pictures at full size, then `-desk-dark`. Follow the left edges and the baselines with the
eye.

- Columns start on one line; a page's title, its tabs, its toolbar and its first row share the left edge.
- A row's parts share a baseline; a description sits right under its title, never stretched to a neighbour's height.
- **One surface.** A card is `card` (a hairline inside its edge) or `paperCard`; a list is rows divided by hairlines;
  never a card inside a card, never two tinted boxes stacked, never rounded boxes stacked inside a dialog
  (`docs/ui-system.md`, "Cards, lists and tables"; `SKILL.md`, "Mistakes products made").
- A shadow only for what floats: a dialog, a menu, a tip.
- Only a row's ends are rounded, never one cell; radii come from the recipes (`field`, `menuItem`, `card`).
- An icon beside words says no size; alone it says one of 12, 14, 16, 18, 20, 22, by its control
  (`docs/ui-system.md`, "Icons").
- Text is one of the eleven sizes, in its role: a table's head 13 px muted, cells 14 px, a row's first line 15 px
  medium; titles in the serif (`docs/ui-system.md`, "The scale").
- A number is in `--figures`, never mono, never `tabular-nums`, with its unit.
- Dark shows the same room: nothing turns pure white or `#000`, `text-white` on `bg-ink`, never `text-snow`.

**Done.** Every edge lines up with something, one surface per region, and no value outside the tables.

## harden (endurecer)

**When.** A screen reads data, takes input or can fail: every list, record and form.

**Look at.** Every state picture of the screen. If `guadua.shots.mjs` lacks one of the states below, that is the
first finding.

- **Empty.** `EmptyState`: says what is missing and offers the action. Never a blank region.
- **Loading.** A page over 500 ms shows a `Skeleton` in its own final shape (`ListSkeleton`, `DetailSkeleton`); a new
  search, filter or page of a list keeps its rows dimmed (`RefreshingList`, `RefreshBar`), never blanks them; an
  action spins inside its own button (`Button` `loading`) and the button keeps its size (`docs/waiting.md`).
- **A failed read.** `ProblemState` where the thing would have been (`full` for the page); never an empty list, never
  a toast for a read; «Intentar de nuevo» first (`docs/errors.md`, "Where it shows").
- **A failed write.** Said beside the button that sent it (`FormProblem`) or in the dialog, which stays open
  (`Modal` `busy`); an optimistic action goes back and says so in place.
- **No permission.** `forbidden`: the page is not theirs to open and who can grant it; an action the person cannot
  take is not offered.
- **Long text.** A long name, a long email, a long organization: it wraps or ends where the layout chose, never cut
  mid-word by its box, never pushing a button off the row. `report.json` lists text cut by its box.
- **0 rows and 500 rows.** The list holds both: `MoreRows` or `ListPager` past a page, the count beside the title,
  the toolbar in place.
- **Nothing jumps.** A field keeps the line for its message (`docs/forms.md`, "Nothing moves"); a notice that the
  page shows from its first frame is there with the page.
- No console error and no failed call in `report.json`.

**Done.** Every state has a picture and each one tells the person what is, with the step that helps.

## clarify (aclarar)

**When.** Any change that adds or changes words: a title, a button, a field, an empty state, an error.

**Look at.** The words in every picture, read aloud once, then deleted one by one where the screen already says them.

- Copy says what is, never what to do. No description that repeats a title, no subtitle that names the page, no hint
  that explains a field or how the system works (`docs/forms.md`, "Copy"; `SKILL.md`, "Mistakes products made").
- An example goes in the placeholder; «opcional» beside the label.
- A field's message names what is wrong in a few words, without a full stop: «Falta el número», «Correo no válido».
- An error's title is the fact, its sentence what it means for the person; never blame, never «Oops», never a status
  number as a title (`docs/errors.md`, "The kinds").
- Spanish (Colombia), sentence case, formal. Capitals only for an eyebrow.
- No narrative and no first person: «Invitación enviada», not «¡Listo! Ya enviamos tu invitación». This is a tool for
  work read for hours, not a story.
- The same value is never said twice (a name that is the email, above the email).
- An action's word is the verb that happens («Guardar», «Eliminar»); it does not turn into «Guardando…».
- A dialog's description, when it has one, is a fact the person needs (whose record, whether it can be undone).

**Done.** Nothing left to delete: every word is a fact the screen needs.

## adapt (adaptar)

**When.** Every change to a screen. Run it on the `-phone` pictures (390 px, touch).

**Look at.** Each `-phone` picture, top to bottom, as a thumb would reach it.

- Nothing wider than the window: no sideways scroll (`report.json` lists a page wider than the phone).
- Tap targets are at least 40 px; a field and a menu row are 44 px under a finger; a field's text is 16 px, so iOS
  does not zoom (`docs/ui-system.md`, "Forms", "Menus").
- A dialog rises from the bottom as a sheet: `Modal` does it on a narrow screen. Never a desk dialog squeezed to fit.
- A page's main action is reachable: `PhoneActionBar` at the foot when the page has one.
- No action that only a pointer finds: nothing appears only on hover; a tip is help, never the only place something
  lives (`docs/ui-system.md`, "Tips").
- Tabs, chips and filters that overflow scroll and show a cue at the cut edge (as `FilterPopover`'s rows fade on a
  phone); never cut a word clean at the window's edge as if the row ended there.
- A page title on a phone is 28 or 36 px, not the desk's 44 (`docs/ui-system.md`, "The scale").
- Keyboard: Tab walks fields in reading order, then the actions; focus is visible and not clipped by its container;
  a form's dialog opens on its first field on a computer and waits for a tap on a phone (`docs/forms.md`,
  "The keyboard").
- Every control alone has a name (`aria-label`, `Tip`); `report.json` lists controls without one.

**Done.** The screen can be used with one thumb and with a keyboard alone, and nothing leaves the window.

## calm (calmar)

**When.** A screen that works but feels loud, crowded or like a dashboard; and before any change that adds colour,
an icon or a pill.

**Look at.** The `-desk` and `-desk-dark` pictures from a step back. Count what pulls the eye.

- One primary action per view, in ink (`button({ tone: 'ink' })`); the rest in outline or text.
- One accent: gold marks Arbol only (where you are, Arbi at work), never text, data or a fill. No green. No colour for
  a value that rose or fell: write its sign (`docs/ui-system.md`, "Colour").
- Colour only for meaning, always with its word: amber for what waits, coral for what is critical or cannot be undone.
- A pill only for a state (`pendingPill`, `criticalPill`, `tag`), never for a plain fact; a plain fact is a calm
  sentence (`text-ink-2`), `Notice` only for a state that needs a tone.
- No badge with a count in the sidebar; no icon that repeats its word; no tooltip on a button that already says it.
- Borders: hairlines between rows, one inside a card's edge, nothing else. Shadows only on what floats.
- Motion only for what the person did, at 100, 150, 250 or 400 ms; nothing that loops unless it is a scene the
  system lists (`docs/ui-system.md`, "Motion").
- Fewer words: run clarify on what is left.

**Done.** The page reads as a quiet document: one thing leads, and every colour, line and mark says something.
