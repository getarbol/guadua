# Guadua's interface system

How every screen drawn with Guadua is drawn, and why: the faces and their sizes, how a number is written, what each
colour means, the sidebar, cards, forms, charts and motion. A new screen starts here: it picks from these tables and
adds nothing to them without a proof.

Guadua was born in Folium, Arbol's clinical workspace, and this study was made there, on its screens, for the people
who read them; the examples and the pictures are Folium's. [design.md](design.md) holds the principles a product
drawn with Guadua keeps. This file holds the rules every screen shares and the study behind them. `bun run check`
refuses, in Guadua's own source, a text size outside the scale (in a class, a declaration, the `font:` shorthand, a
`clamp()`'s bounds and an SVG's `fontSize`), a duration outside the four (in a class, a `transition`, an `animation`
or a `*-duration`) and `tabular-nums` (`scripts/check-ui-system.mjs`); a product runs the same check over its own source with `guadua-check src`, so the system
holds without anyone remembering it.

The pictures are in [`ui-system/`](ui-system/), captured from Folium with invented patients. Each is 1440 px wide at
scale 2, made so that two captures of the same screen are the same picture: the server answered inside the browser by
invented patients («Marta Lucía Gómez Restrepo», CC 12.345.678), every request off the machine refused, the clock fixed
on one day, and reduced motion so nothing is caught half drawn. `type.png`, `colour.png`, `icons.png` and
`trend-ranges.png` are sheets: parts of the running page beside specimens painted with its own faces and tokens. A
picture here is never a screenshot of production, so no real person can be in one. Draw them again, the same way, in the
change that alters what they show.

The rest of the system: [waiting.md](waiting.md) (which signal each wait gets), [forms.md](forms.md),
[state.md](state.md) (TanStack Router, Query and Form) and [address.md](address.md) (what lives in the URL).

Where this file names a piece of Guadua, it is in this repository: the recipes in `src/components/recipes.ts`, the
icons in `src/components/icon/`, the stylesheets in `src/theme.css` and `src/brand.css`. Where it names a screen or a
file of Folium (the sidebar, the trend, Arbi's answers), that piece lives in Folium and is described here as the
example the rule was measured on.

## Who reads the screen

A doctor, during a consultation. Their attention is on the patient; the screen gets glances. They read it for eight
or ten hours, often past forty-five, when the eye no longer focuses well at arm's length. The patient sometimes reads
it too. Three things follow, and every rule below comes from one of them:

1. **Size before style.** Studies of reading on screens find that the size of the letters changes how fast and how
   well people read, and the typeface, among well-made ones, does not: Chatrangsan and Petrie (2019) measured it with
   younger and older adults, and Beier and others (2021) found that wider letters and more space between them help a
   weak eye while the family did not change reading speed. Older readers choose larger sizes when asked (Hou and
   others, 2022). So Folium keeps its letters and makes them larger and fewer.
2. **A number is read, not recognised.** A wrong word is noticed; a wrong digit is not. A number must look the same
   wherever it appears, never be confused with a letter, and always carry its unit.
3. **The screen is still.** Nothing moves unless the person did something, or something they wait for arrived.

## Type

![The four faces, the scale, a number before and after, and a title's digits](ui-system/type.png)

### Four faces, four jobs

| Face                   | Token       | Job                                                                |
| ---------------------- | ----------- | ------------------------------------------------------------------ |
| Newsreader, weight 300 | `--serif`   | Titles: a page, a card, a dialog, an empty state.                  |
| Schibsted Grotesk      | `--sans`    | Everything a person reads or presses.                              |
| Funnel Display         | `--figures` | Every number in text and in data.                                  |
| Martian Mono           | `--mono`    | Codes a person copies letter by letter: CIE-10, ATC, LOINC, a key. |

They are Arbol's open faces (getarbol.com/design.md), served from this origin. Folium does not use Arbol Serif
(Faire Octave), which is licensed for getarbol.com alone.

### One face for a number

Before this system a number changed face with its place: a document number in Martian Mono, a phone in Schibsted
Grotesk, a blood pressure in Funnel Display Light. On a patient's page and the patients list, the digits painted
came from three faces; the same «7» had three shapes.

Now every digit in text and data is Funnel Display, and nobody has to ask for it. `src/theme.css` declares a
face, `Arbol Digits`, that is Funnel Display limited to the ten digits (`unicode-range: U+30-39`), and puts it first
in `--sans`. The browser takes digits from it and every other sign from the face behind it. getarbol.com does the
same for its serif. Three details make the two faces sit as one:

- `size-adjust: 104.6%`. A Funnel digit is 0.695 em tall and a Schibsted one 0.727 em; at the same size the digits
  looked a step smaller than the words beside them.
- `ascent-override`, `descent-override` and `line-gap-override` copy Schibsted's metrics, so a line with a number is
  exactly as tall as one without (19 px at 15 px, measured both ways).
- The weight follows the text: Funnel Display is variable from 300 to 800, so a number in a medium label is medium.

Its file is 18 kB and `index.html` preloads it with the sans and the serif, so a number never appears in the sans'
own digits first and then changes width.

Funnel's digits are all the same width (0.575 em), so columns line up with no `tabular-nums`. Do not add it: on
Schibsted Grotesk that feature also widens the comma, the full stop, the colon and the percent sign, and «7,4 %»
comes apart as «7 , 4 %».

Why Funnel Display and not Schibsted's own digits: Schibsted's are proportional, its «1» is half as wide as its «0»,
and a column of them wanders. Why not Martian Mono: it is 20 % wider and 15 % taller than the text around it, so a
document number weighed more than the patient's name. Monospace is for what a person compares sign by sign.

**A serif title keeps the serif's own digits.** The same face was tried first in `--serif` and left out: beside
Newsreader's light strokes a Funnel digit reads as bold, and «Consulta del 4 dic 2026» became a title with two
voices (the picture above shows both). A title is read as a phrase; a number that is data is never set in the
serif.

### How a number is written

| What              | Written                        | Why                                                                |
| ----------------- | ------------------------------ | ------------------------------------------------------------------ |
| Document          | «CC 12.345.678» (`DocumentId`) | Groups of three; the type small and muted, the number in ink.      |
| Decimal           | «7,4»                          | Spanish (Colombia): comma for decimals, point for thousands.       |
| Value and unit    | «148/92 mmHg», «7,4 %»         | Never a number without its unit; a space between them.             |
| Date              | «4 dic», «4 dic 2025»          | The month in letters, so day and month are never swapped.          |
| Hour              | «09:58»                        | Twenty-four hours; no «a. m.» to misread.                          |
| A change          | «+7», «−0,5»                   | Always its sign, with a true minus (U+2212), never a colour alone. |
| A code            | `I10X`, `C09CA01` in mono      | «I» and «1», «O» and «0» must not be confused.                     |
| A headline figure | `figures`                      | The slash, the comma and the sign in Funnel Display too.           |

The medicine-display guidelines of Australia's ACSQHC and the United Kingdom's NPSA, and the NHS service manual, ask
for the same things: a space before the unit, the month in letters, no trailing zero, a leading zero before a
decimal. `figures` (`theme.css`) is weight 400; add `font-light` only at 28 px or more, where a light stroke is still
two device pixels wide. Light figures at 13 px in the faint grey were the hardest text on the page.

### The scale

Eleven sizes. Six for text, five for titles.

| Size  | Role        | Used for                                                                              |
| ----- | ----------- | ------------------------------------------------------------------------------------- |
| 12 px | Mark        | An eyebrow, a pill, a tag, a key hint, an axis label, a count. Never a sentence.      |
| 13 px | Support     | A field's label and its message, a date, a table's head, who and when.                |
| 14 px | Compact     | A table's cells, the second line of a row, a small button, a tab.                     |
| 15 px | Body        | Fields, buttons, the first line of a row, the sidebar, a menu, a card's text.         |
| 16 px | Reading     | What is read first or at length: Arbi's answer, a transcript, a lead; a large button. |
| 18 px | Emphasis    | A bar's or a panel's name; a saved record read on its own page.                       |
| 22 px | Card title  | A card or a section; a figure in a card or a cell.                                    |
| 28 px | Panel title | A dialog, a sheet or a panel; a page title on a phone.                                |
| 36 px | Page title  | A page on a phone or inside a panel; the title of a record.                           |
| 44 px | Page title  | A page on a desk.                                                                     |
| 54 px | Greeting    | «Buenas tardes, …» on the page that starts a consultation, and nowhere else.          |

Nothing a person reads is under 12 px. A letter inside a shape smaller than 20 px (the initials in an
organization's square, the count on a folded tab) is part of the drawing and takes the size the shape allows; the
check lists those four places. A heading inside written text (a note, Arbi's answer) is sized against the text
around it, 1.6 and 1.3 times, because that text is shown at 15 or at 16 px and the heading must keep its step.

A field is 16 px on a touch screen whatever the table says: under that, iOS zooms into it.

Before, Folium had 36 sizes, ten of them between 11 and 16 px, half a pixel apart. Half a pixel is not a step
anyone sees: it is two people choosing by eye. Every half step went up to the next whole one, never down. On the
patients list and a patient's page, with the same invented patients, the characters painted under 14 px went from
37.6 % to 27.1 %, those under 12 px from 3.1 % to none, and the sizes on those two pages from fifteen to seven.

**Larger text is the browser's zoom.** Folium is laid out to take it: at 110 % and at 125 % a patient's page keeps
its two columns and nothing is cut (seen at 1152 px, the width a 1440 px screen has at 125 %). A setting of Folium's
own that enlarges the page was tried and left out; see "The study".

### Weight, spacing and line

- **400** for text, **500** for what leads a row or names a thing (a field's label too), **300** for serif titles
  and for figures of 28 px or more. **600** only inside written text (a bold word or a heading in Arbi's answer or
  in the editor), where bold must stand out from medium.
- Letter spacing is zero, with two exceptions: serif titles tighten (−0.02 em, −0.03 em from 36 px) and an eyebrow in
  capitals opens (0.14 em at 12 px).
- Line height: 1.05 to 1.2 for titles, 1.4 for rows, 1.5 to 1.6 for what is read at length.
- Sentence case everywhere. Capitals only for an eyebrow.

## Colour

![The palette, what each colour means and its contrast](ui-system/colour.png)

Ink on white paper, one gold accent, amber for what waits and coral for what is critical. The values live in
`src/brand.css`, the file Folium and the SumiMedical dashboard drew from; `src/theme.css` gives them to Tailwind.

| Token       | Value     | Means                                           | Contrast on white | Use                                        |
| ----------- | --------- | ----------------------------------------------- | ----------------- | ------------------------------------------ |
| `ink`       | `#121210` | The text, the sidebar, the one main button      | 18.8              | Anything                                   |
| `ink-2`     | `#3b3a36` | Text that follows a title                       | 11.4              | Anything                                   |
| `muted`     | `#5f5e59` | What supports: a label, a date, a unit          | 6.5               | Text of any size                           |
| `faint`     | `#75746e` | What can be missed: a placeholder, a row number | 4.7               | On white only; on paper it falls to 4.3    |
| `paper`     | `#f6f5f1` | A card Folium wrote; a row under the pointer    |                   | Surfaces                                   |
| `hairline`  | `#e8e6e0` | The edge of a card, the line between rows       |                   | Lines, never text                          |
| `bloom`     | `#f4b938` | Arbol: where you are, what Arbi is doing        | 1.8               | A dot or a ring; on ink it reaches 10.6    |
| `amber-ink` | `#8a5d06` | Pending: «Por revisar», «Por confirmar»         | 5.1 on its soft   | With its word, on `amber-soft`; its dot    |
| `coral-ink` | `#c8391b` | Critical: an allergy, what cannot be undone     | 4.5 on its soft   | With its word, on `coral-soft` or on white |
| `coral`     | `#f0512b` | The dot of an allergy                           | 3.5               | A mark of 7 px or more, never text         |

- **Colour always travels with a word.** One man in twelve does not tell red from green, and a clinic's screen is
  often dim. A coral pill says «Penicilina»; an amber line says «Por revisar».
- **Gold is never text and never data.** On white it has a contrast of 1.8. It marks Arbol itself: the page you are
  on in the sidebar, Arbi at work, a ring around what a first step explains. A patient's measure is the patient's
  fact, so its marks are ink.
- **No green.** Folium does not say a value is good. Nothing here knows the target for this patient, and a green
  number would be a clinical opinion nobody signed. One exception, because there the target is signed: the band an
  agreement allows (a contract's 90 % to 110 %) is a pale green wash behind a chart (`chart-band`). It is the band,
  never a mark, a figure or a word, and its range is always written beside it.
- **No colour for direction.** A pressure that rises is bad and a haemoglobin that rises may be good. A change is
  written with its sign.
- Text is at least 4.5 to 1 against its ground and a mark that carries meaning at least 3 to 1 (WCAG 1.4.3 and
  1.4.11).

### Dark

Dark is the same palette turned over, not a second design: a warm near-black for the paper and ivory for the ink.
A product turns it on with `data-theme="dark"` on `<html>` (`applyTheme`, `useTheme`), from the person's choice or,
when they made none, their device's; brand.css never applies it on its own, so a product shows it only once it has
looked at its screens in it. Print stays light.

| Token        | Light     | Dark       | Dark contrast: page · raised · paper | Why                                                           |
| ------------ | --------- | ---------- | ------------------------------------ | ------------------------------------------------------------- |
| `ink`        | `#121210` | `#f3f1eb`  | 16.3 · 15.4 · 13.9                   | Ivory, not white: pure white on near-black glares             |
| `ink-2`      | `#3b3a36` | `#d9d6cd`  | 12.7 · 12.0 · 10.8                   |                                                               |
| `muted`      | `#5f5e59` | `#a8a59c`  | 7.5 · 7.1 · 6.4                      |                                                               |
| `faint`      | `#75746e` | `#918e85`  | 5.6 · 5.3 · 4.8                      | Holds 4.5 on paper too, which light does not                  |
| `white`      | `#ffffff` | `#141412`  | page                                 | Warm near-black, the ink's own hue; never `#000`              |
| `raised`     | `#ffffff` | `#1b1a17`  | dialogs, menus, popovers             | One step of light: in dark a shadow does not show             |
| `paper`      | `#f6f5f1` | `#24231f`  | a card Folium wrote, a hover         | One step more                                                 |
| `hairline`   | `#e8e6e0` | `#2a2925`  |                                      |                                                               |
| `line`       | ink 9 %   | ivory 10 % |                                      |                                                               |
| `bloom`      | `#f4b938` | `#f4b938`  | 10.4 · 9.8 · 8.9                     | Unchanged; it shines more in dark, so it is used no more      |
| `amber-ink`  | `#8a5d06` | `#dba36a`  | 6.9 on its soft (`#2d2412`)          | Muted, not light: ΔE 33 from `bloom` (13 at `#f2c35c`)        |
| `coral-ink`  | `#c8391b` | `#ff8f73`  | 7.3 on its soft (`#33190f`)          |                                                               |
| `amber-text` | `#5c4207` | `#ecd3a6`  | 10.5 on its soft (light 8.4)         | A pending notice's sentence; the light brown read 1.6 in dark |
| `coral-text` | `#7a2412` | `#ffc9bb`  | 11.1 on its soft (light 8.7)         | A critical notice's sentence, the same                        |
| `shell`      | `#121210` | `#0d0d0b`  |                                      | The sidebar: a step below the page, so it still frames it     |
| `block`      | `#121210` | `#2a2925`  |                                      | A toast, a tooltip, the bulk bar: dark in both modes          |
| `backdrop`   | ink 36 %  | black 62 % |                                      | Behind a dialog; ink 36 % barely dims a dark page             |

- **Roles, not colours.** `ink` is the text and the one main button, so in dark the button turns ivory with dark
  words, and stays the one solid block on the screen. What must stay dark in both modes is not ink: the sidebar is
  `shell` and what floats in ink is `block`, each with the `on-shell` utility, inside which white stays white.
- **`white` is the ground a thing sits on.** A dialog, a menu and a popover say `raised` (the utility, or `.ui-dialog`),
  which sets their own `white`, so a card, a field or a sticky header inside them takes their ground without knowing
  where it is. `snow` is the white that never changes: under someone else's logo, a photograph, a printed page.
- **Depth comes from light.** Each level is a step lighter (page, raised, paper), and what floats carries a 1 px ring
  of ivory at 6 to 7 % with a black shadow (`--lift`, `--lift-dialog`).
- `dark:` in a class follows `data-theme`, never the device alone. A component reaches for it only where a role
  cannot say it (a switch's thumb, a backdrop with its own strength).

## Icons

![An icon beside words at each text size, and alone at each of its six sizes](ui-system/icons.png)

One drawing for every icon (`src/components/icon/icons.ts`, Lucide's): a line of 1.6 on a square of 24, in the colour
of the text around it. `Icon` (`src/components/icon/icon.tsx`) draws it and one rule sizes it (`.ui-icon`,
`src/theme.css`), so what an icon asks for is what is painted.

- **Beside words an icon asks for nothing.** It takes the text size of the element it sits in and two pixels more:
  15 px beside 13 px words, 16 beside 14, 17 beside 15, 18 beside 16. Its drawing leaves a margin inside its square,
  so at the words' own size it would read smaller than them. A button, a chip, a menu's row, a tab, a label and a
  line of a list are all this case: a new one needs no number, and a row that changes its text changes its icon with
  it. Say a row's text size on the row, never only on a span inside it, or the icon follows the page's 15 px.
- **Alone an icon says its size**, one of six, by the control it is in: about half of it.

| `size` | Where                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| 12     | A mark that fills a shape of 16 to 20 px: the tick of a 16 px box, the × on a thumbnail's corner.          |
| 14     | A control of 24 to 28 px: an answer's actions, the × of a row. The tick of an 18 px checkbox.              |
| 16     | A control of 32 px: the editor's tools, a row's «…», the × of a search.                                    |
| 18     | A control of 36 to 40 px (`iconButton`): a page's «…», a dialog's ×, Arbi's composer. The sidebar's icons. |
| 20     | A control of 44 to 48 px: the circle of an empty state.                                                    |
| 22     | Where the icon is the picture: a card with nothing in it yet, a file with no preview.                      |

- The sidebar's icons say 18 px although a word follows them: folded, each stands alone in its 40 px control, and an
  icon must not change size as the sidebar folds.
- `button()` holds the same sum for whatever is drawn in it (an icon, Arbi's face, the leaf that writes), so an icon
  in a button never says a size.
- TypeScript refuses a seventh number (`IconSize`). An icon takes no size from a class of its own.
- Its line thins with it: 1.2 px at 18 px, 0.9 px at 14 px. A small icon is a quiet one; what must be read at 12 px
  is a tick or a ×, never a drawing with detail.
- Alone, it names itself: `aria-label` on its control, and a tip under the pointer ("Tips").

## Surfaces

### The page

White, with the sidebar in ink at its left. One title in the serif, at most one main button in ink (`button({ tone:
'ink' })`), and the rest in outline or text. Flat: a shadow only for what floats over the page (a dialog, a menu,
a tip).

### The sidebar

![The sidebar open and folded](ui-system/sidebar.png)

Guadua's `Sidebar` in `AppShell` (`src/components/shell/`). 252 px open, 76 px folded to a rail; a person folds it, a page
never does.

Three numbers draw it: an 18 px margin, a 40 px row and an 18 px icon. Everything else follows from them, so nothing
in the menu is placed by eye:

| What                                                       | Where                              | Why                                                                                                                                                                                              |
| ---------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every icon, the product's mark folded, the account's photo | centred 38 px from the left        | margin + row / 2: one axis, open or folded                                                                                                                                                       |
| Every word, the account's name included                    | starts 59 px from the left         | the axis + half the icon + a 12 px gap: one edge                                                                                                                                                 |
| The panel button, the gold dot, the account's arrows       | centred 38 px from the right       | the left axis mirrored                                                                                                                                                                           |
| A row, a folded row                                        | 40 px tall; 40 px wide in the rail | the rail is row + 2 × margin, so a folded row is a circle around its icon, as round as the panel button                                                                                          |
| Between rows / between groups                              | 0 / 20 px                          | rows touch, so a hovered row and the page's pill read as one column; space only separates the search, the places and the foot                                                                    |
| The top row                                                | 40 px, 12 px from the top          | its middle is 32 px, the middle of a page's 64 px bar beside it (the assistant's conversation and history); with «Fuentes y pasos» open, the conversation and the panel shrink together to 48 px |
| Every corner                                               | round (a pill)                     | rows, the search, the panel button and the account: one family                                                                                                                                   |

The key hint at the search's end sits 11 px from it, as far as the icon from its start: its width is the platform's
(«⌘K», «Ctrl+K»), and the wider one would not fit centred on the right axis.

- Ink ground. Labels are 15 px in white at 74 % (10.4 to 1); icons in white at 56 % (6.4 to 1), so the word leads
  and the icon follows.
- The page you are on: a pill of white at 13 %, its label in medium white, and a gold dot. The pill slides to the
  new page in 250 ms. That dot is the one gold mark on most screens.
- Search sits first, with its key hint at 12 px. Settings and the account sit at the foot.
- Folded, each icon keeps a label a pointer or a keyboard brings out, and the gold dot moves to the icon's corner.
- A new module is one entry in the product's navigation: an icon from Guadua's set and a word. No counts, no badges
  and no second level: what needs attention is said on the page it belongs to.

A product of few places, which a person enters to leave for another one (Nido), has a header over the page instead:
`AppShell`'s `header`. 60 px and sticky on a phone; on a computer it scrolls away, and a page's own bars hold at the top.

#### How it folds

Folding is the one movement a person makes many times a day, so it was studied frame by frame (the transitions
paused and stepped every 25 ms in the browser). What broke before, and the rule that replaced it:

| Seen at the first frames                                                         | Why                                                                                                              | The rule                                                                                                                    |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Opening, «Nueva consulta» wrapped onto two lines and «Buscar» was cut to «Busca» | The words were drawn at once while the column was still 76 px wide                                               | A word never wraps and never ends in «…»: it fades, and only once there is room                                             |
| Folding, the icons jumped to the centre, then slid left as the column closed     | An open row padded its icon 12 px in; a folded one centred it                                                    | Every icon sits 38 px from the left edge, open or folded: the centre of the rail                                            |
| Opening, the page's white drew over the menu                                     | The ink behind the column jumped to 252 px at once; the column and the page's edge each ran their own transition | One animated length, `--side`, read by the column, the page's edge and the ink: they stand at the same pixel on every frame |
| The words appeared with no fade at all                                           | The tips of the rail mounted and unmounted their bubble, which drew every place anew                             | The bubble stays mounted and is only disabled while open: the places are the same elements in both states                   |

So the column's edge is the only thing that moves (250 ms, the brand's ease). Each row is drawn at the open menu's
geometry and the column clips it; a row's ground (the sliding pill, the search's line) is as wide as the column and
narrows with it. Folding, the words leave first (100 ms) and the column follows; opening, the column leads and the
words arrive after 100 ms, in 150 ms. The panel button stands at the row's right end, centred 38 px from the
column's right edge, which is the rail's centre once the column is 76 px, so it slides there with the edge; the
product's mark appears in it after the logo has gone. The gold dot moves from the end of the row to the icon's corner in the same 250 ms. With reduced motion the
column snaps and nothing fades. The page beside it never scrolls sideways: whatever reaches past it (a glow, a scaled
card) is clipped by the shell (`overflow-x: clip`, which keeps `sticky` working).

### Cards, lists and tables

- A card is `card` (`src/components/recipes.ts`): white, 18 px corners, a hairline inside its edge, its title at 22 px in the
  serif. A card the product wrote itself (a summary, a draft) is `paperCard`: paper, no hairline. Never a card inside a card.
- A list is rows divided by hairlines. A row's first line is 15 px medium, its second 13 or 14 px muted. Under the
  pointer the whole row turns to paper and its lines hide (`rowHover`).
- A table's head is 13 px muted, its cells 14 px, numbers at the right or in their own column.
- A count beside a title is a figure on `paper-2`; a state is a pill with its word (`pendingPill`, `criticalPill`,
  `tag`).

### Dialogs and sheets

A dialog has a serif title at 28 px, its body, and its answers at the foot, the main one in ink at the right. On a
phone it rises from the bottom edge as a sheet. A question before something that cannot be undone has no X and is
answered in coral ([design.md](design.md), "Questions").

### Menus

One menu for every «…», every list of actions and the account's: `menuSurface`, `menuItem` and `menuSeparator`
(`src/components/recipes.ts`) over ui-sdk's `Menu`. A menu says its width where it is used and nothing else.

- **The surface** is white, with 16 px corners, 6 px around its rows and the shadow of what floats, as a select's
  list is. It grows from where it was opened in 150 ms and leaves in 100.
- **A row** is as tall as a control: 40 px with a pointer and 44 px under a finger, with 10 px corners and 15 px
  text, on paper under the pointer or the keyboard. Its icon comes first, in the row's own colour, then its words; a
  mark at its end says what choosing it does: a check for the one chosen, a faint arrow for a row that leaves the
  page.
- **What takes something away** is the last row, in coral ink, icon and words. A hairline (`menuSeparator`) parts
  two groups.
- A row that cannot be chosen now stays in its place, at 45 %.

### Tips

One tip for every screen (`src/components/tip/tip.tsx`, its look in `src/components/tip/tooltip-styles.ts`): ink, white 14 px medium on one
line, 10 px corners and the shadow of what floats. It names what an icon does (`Tip`), explains a word in a sentence
(`Hint`, `Explain`) or says the value of a chart's mark.

- **A value first, what qualifies it after.** In «139 mmHg · 18 jun» the value is white and its day is white at
  70 %, regular (`tooltipAside`, 9 to 1 on ink): the eye lands on the number.
- **Neighbours share one tip** (`useTipGroup`): it slides from one icon or one measure to the next instead of closing
  and opening again.
- **It is help, never the only place something lives.** A finger has no pointer to rest: an icon's name is also read
  by a screen reader, and a value is also written on the page.
- It arrives in 150 ms and leaves in 100.

## Forms

![A form in a dialog, with a field refused](ui-system/forms.png)

Every form is TanStack Form through `@arbol-ai/guadua/form` (`src/form/form.tsx`). What the system fixes:

- A label is 13 px medium in `ink-2`, above its field, in a form or out of one (`fieldLabel`). «opcional» follows it
  in muted, regular.
- A form's field is the brand's pill (`ui-input`, `ui-select`): 40 px tall with a pointer and 44 px under a finger,
  15 px text (16 px on a touch screen), a one-pixel line that turns to ink and doubles with the focus. No coloured
  glow: the line is the focus.
- A search box or a picker outside a form is `field` (`src/components/recipes.ts`): 44 px, the same 15 px and the same line.
- A text area takes the height of what is written (`field-sizing: content`), from a least height to a most, and only
  then scrolls: 15 px with a line height of 1.5.
- A placeholder is an example in `faint`, never an instruction.
- A field's message is 13 px medium, in coral ink, under the field, on a line the field always keeps, so nothing
  jumps when it appears. It names what is wrong in a few words. The field's line turns coral with it.
- A number field is not monospace. Its digits are already the same width.
- What the API refused is said once, at 14 px in a coral-soft block above the buttons (`FormProblem`).

## Charts

A chart in Folium answers one question a doctor already has. Most of them are «is it going up or down, and since
when?».

### The trend of a measure

![The trend over one measure, a day, a month, a year and several years](ui-system/trend-ranges.png)

Folium's `src/features/chart/trend.tsx`, on a patient's summary and in their «Medidas» tab. Beside it, the latest value as a
figure with its unit, when it was taken, and how much it changed since the measure before.

- **The line** is ink-2, 1.5 px, straight from point to point. A curve would draw values nobody measured.
- **Every measure is a dot**, and the latest one is larger and ink. A reader sees how many measures there are and
  which is today's.
- **Time runs across.** A point's place is its date, not its turn: two measures a week apart sit close, and two a
  year apart sit far. Evenly spaced points made a slow change and a sudden one look alike.
- **The scale is said.** A hairline at the highest and at the lowest value, each with its number at the right. A
  line without a scale shows a shape and hides a size: 130 to 152 mmHg and 130 to 132 drew the same picture.
- **A blood pressure is two lines** on one scale, systolic above diastolic, from the highest systolic to the lowest
  diastolic.
- **The period is written under it**, as short as it can be without losing what matters:

  | The measures span  | Written               | Why                                                     |
  | ------------------ | --------------------- | ------------------------------------------------------- |
  | One measure        | No picture            | One point is not a trend; its date is beside the value. |
  | One day            | «09:10 – 16:35»       | The hours are what differ.                              |
  | One month          | «3 – 18 dic»          | The month is said once.                                 |
  | Months of one year | «14 ago – 4 dic»      | Days still matter over weeks.                           |
  | An earlier year    | «14 ago – 4 dic 2025» | This year is not written; any other is.                 |
  | More than one year | «ago 2025 – dic 2026» | Over years the day is noise.                            |

- **The change** is the latest value less the one before, with its sign and the date it is counted from: «−0,5 desde
  el 14 sept», «+7/+4 desde el 14 sept», «Sin cambio desde el 18 jun»; between two measures of one day, «−41 desde
  las 09:10». It has no colour and no arrow (see "Colour").
- **The pointer names a measure.** Over the plot, the measure nearest the pointer grows inside a white ring that
  lifts it off the line, a hairline marks its day and Folium's tip stands over it with the value and, quieter, when:
  «139/88 mmHg · 18 jun», the hour instead of the day when the measures are of one day. Nobody has to hit a 3 px
  dot: the whole plot answers, and the tip slides from one measure to the next. Under a finger it shows while the
  finger is down. It is help, never the only place a value lives: the «Medidas» tab lists the earlier values with
  their dates, which is also how a keyboard reaches them.

  ![The pointer over a trend names the nearest measure](ui-system/trend-pointer.png)

- **Nothing moves.** A chart that grows on arrival asks to be watched; a doctor wants to read it.
- **No target band.** Folium draws a normal range only where a template defines one for that measure, and none does
  today.
- A screen reader hears the measure, its values from the oldest to the latest, and the period.

### Arbi's charts

`ChatChart` and `ChatCharts` (recharts), when Arbi answers with figures. The same rules at a larger size: ticks at 12
px muted, a dotted hairline grid across only, no axis lines, the line in ink over its flat wash, the bars in quiet
ink with the latest in ink and each figure over its bar, and no animation. A `breakdown` is a row per name with
its figure and a bar (`BreakdownList`), for names too long to stand under a bar. Several charts of one answer stand two
abreast where the answer is wide enough, one under another on a phone.

Under the pointer the value is said in the same tip and the same words as the trend («139 mmHg · 18 jun»). The tip
stands at the top of the plot, beside the pointer's column, so it never covers the marks it names. A line's point
grows inside a white ring over a hairline; a bar turns ink-2 on a band of paper, with no outline around it. The
latest keeps its ink under the pointer: it is already the mark that stands out.

### The thread map

![A team's threads at rest, and with one name picked](ui-system/thread-map.png)

`ThreadMap`, for «who reaches what, and through what?» when there are a dozen of each: the teams of an organization,
the applications they open and the systems those use. A table of crosses holds the same facts and nobody reads it.

- **Names in columns, never in a cloud.** A name keeps its place whatever is picked, so a person finds it again. The
  order of the columns is the order of the sentence: the team opens the application, the application uses the system.
- **At rest the web is as quiet as the line between two rows** (`line-2`). It shows that things are joined and roughly
  how much goes through each thread, by its width; which is joined to which is read by picking. This is the one mark
  with meaning under 3 to 1: forty threads in a darker ink cover the names, and each link is also said in words.
- **Picking answers.** The picked name's threads turn ink, 1.4 px, the rest fade, and each linked name says what the
  link means («Solo consulta») where its detail was. Nothing moves: one opacity and one colour, in 150 ms.
- **Threads leave a name 5 px apart**, in the order of where they go, so two of them never cross at the name and the
  eye can follow one.
- **A dashed thread is an exception**: something given outside the usual way. Its words say so too.
- **Fifteen names a column at most.** Three hundred people are a dozen teams; a person is looked for, not drawn.
- **Under 640 px of its own width it is a list**, one column at a time, with the same links in words.

### Drawn charts

Hand-drawn SVG charts for a board that compares what happened with what was agreed, born in Ambar's PGP board and
kept here so every product draws them alike (`src/components/charts/`). They share one scale (`niceScale`,
`plotScale`), one way to measure their room (`useMeasuredWidth`), one keyboard (`steppedIndex`: a chart is one stop,
the arrows walk it, Home and End go to its ends, and a screen reader hears each step's words through a live line),
and Guadua's tip (`useTipGroup`).

| Component        | Answers                                             | Draws                                                                                                                                    |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `PeriodBars`     | How each period went against what was expected      | A bar per period, the expected value as an ink rule with a white halo, the band, the periods to come hatched after a gold rule for today |
| `CumulativeLine` | Where the running total stands against its target   | The total as a line, the target dashed in ink, the band as a wedge that widens with it, the last figure at its end                       |
| `BandBullets`    | Which lines are inside the agreed band              | A dot per line on one track, the band, 100 % dashed, and each line's state in words                                                      |
| `RankBars`       | Which items weigh most                              | Ordered bars with their figure at the end; a muted bar is outside what is measured                                                       |
| `DivergingBars`  | How much each group differs from a reference        | Bars left for less and right for more around one line; the groups the reading is about in ink, the rest quiet                            |
| `MirrorBars`     | How two series share one set of groups              | Two series mirrored around their names on one scale, each figure at its bar's end                                                        |
| `TrendTiles`     | How many subjects moved over the same periods       | A tile per subject: its change written large and a small bar per period, the latest in ink                                               |
| `TimelineBar`    | Which months a span covers and which are being read | The months with data in ink, the ones being read outlined, today as a gold rule                                                          |
| `ChartLegend`    | What each shape means                               | A small copy of each mark beside its word                                                                                                |

- **Shapes, then words.** A rule, a dashed target, the band, a hatch and a dot are told apart by shape; `ChartLegend`
  names them where the data cannot carry the name. A state is never only a colour: a line of `BandBullets` out of its band
  writes «Bajo el piso» or «Sobre el techo» beside its figure, and one with too little data says so in its place.
- **Today is gold.** The rule for today and the hatch of what is still to come say where the reading stops; gold
  marks a moment, never a value.
- **A product sets its tone, not its colours.** A board puts `data-chart-tone="green"` on its container rather than
  overriding the tokens, so Ambar and Manglar draw alike; the band and the states keep their meaning in every tone.
- **An answer asks for them by kind.** `ChatChart` draws `rank`, `periods`, `cumulative`, `band`, `diverging`,
  `mirror` and `tiles` with these components, from the same points an answer gives a bar or a line (`label`,
  `value`, `versus`, with `projected` and `highlight` where they apply, the chart's `band` and a small multiple's
  `groups`), under the legend of their shapes; the report lists them in its table and its CSV like any other.

### Chart colour

Charts are ink on white, as Arbol's brand says (getarbol.com/design.md, «Documents and reports»): hairline grids,
labels on the data instead of a legend, one series in gold only when it is what Arbol did and coral only for what is
critical. A product's own colour lives in its icon; its data takes a chart tone, never the product's colour itself.

| Token                 | Is                   | Contrast on white · dark page | Use                                                                         |
| --------------------- | -------------------- | ----------------------------- | --------------------------------------------------------------------------- |
| `chart-primary`       | `ink`                | 18.8 · 16.3                   | The line, the latest bar, a breakdown's bar                                 |
| `chart-primary-quiet` | ink 46 % on the page | 3.4 · 3.6                     | The other bars                                                              |
| `chart-primary-soft`  | ink 4 %              |                               | The wash under a line, a bar's track                                        |
| `chart-secondary`     | `faint`, dashed      | 4.7 · 5.6                     | What a line is compared with                                                |
| `chart-band`          | green 16 %           | a wash, under the marks       | The range a signed agreement allows                                         |
| `chart-band-edge`     | `#a9cf62`            |                               | The edge of the band's swatch in a legend                                   |
| `chart-status-within` | `ink`                | 18.8 · 16.3                   | A line inside its band, with «Dentro de la banda»                           |
| `chart-status-under`  | `amber-ink`          | 5.8 · 8.3                     | Under its band, with its word                                               |
| `chart-status-over`   | `coral`              | 3.5 · 6.1                     | Over its band, with its word                                                |
| `chart-status-small`  | `stone-300`          | 1.8 · 2.0, on purpose         | Too little to compare: says there is nothing to read, and its word says why |

A chart's `tone` («arbol» or «critical», `data-chart-tone`) turns the three primaries gold (`bloom-deep`, `bloom`) or
coral (`coral-ink`, `coral`, `coral-soft`). The `green` tone draws a data product's series in teal (`#0e9ab4`, 3.3 on
white and 5.5 on the dark page) with its comparison in green (`#5e9410`, 3.7 · 5.0): Ambar's board and Manglar's
answers wear it, by the owner's decision of 15 December 2026, beside the agreed band's green. Set on a board's or a
conversation's container, it reaches every chart inside; a chart's own `arbol` or `critical` still wins. Every series
of the chart wears it, so it never says good or bad, and the figures stay ink. Gold under 3 to 1 is allowed here only because every figure is written
on the chart: the colour says whose work it is, the words say the value.

- **Soft, not loud.** Bars with round tops, a dotted hairline grid, a flat wash under a line (never a gradient), the
  comparison dashed. Nothing animates.
- **Each bar says its figure over it**, 12 px, the latest in ink and the rest muted; a breakdown writes it at the
  row's end; a line names itself at its end.

### Reports

An answer's charts open as a report over the whole screen (`ChatReport`, from the «Abrir informe» button under
them), as an artifact opens beside a conversation: the page is `paper`, each chart a white card drawn by its
hairline, its title at 18 px, the figure that sums it up at 28 px (the total of what adds up, the latest point of
a line) with its change in words beside it, the plot taller (320 px), and a table of every point under it: the
figure, what it is compared with, the gap and the change, signed with a true minus and never coloured, and a
breakdown's share of the whole. A percentage or a reading never shows a total. The report saves its figures as one
tidy CSV (a line per point, with its chart) and prints, or saves as a PDF, alone: the print sheet leaves the page,
the bar and the buttons off the paper and keeps each chart whole on its page.

### Diagrams

An answer draws a process, a flow or a sequence as a diagram: `AnswerText` turns every ```mermaid block into
`ChatDiagram`. It wears the same ink as a chart: white boxes edged by a hairline (`stone-300`), words in `ink` at
13–14 px in the interface face, arrows in `ink-2`, no fill colour, no gradient, no shadow. Mermaid runs in its
strict mode (no script, no HTML labels, no link that runs code) and loads with the first diagram, so a page without
one never downloads it. A diagram keeps its drawn size and scrolls sideways where the column is narrower: shrunk
to fit a phone, its words fall below 12 px. While an answer is still being written its diagram is a skeleton; text
Mermaid cannot read stays visible as its text, with one quiet line that says so.

### Any new chart

1. Write the question it answers in one sentence. If a number answers it, show the number.
2. One ink. The latest or the chosen mark is `chart-primary`, the rest quiet; what it is compared with is
   `chart-secondary`, dashed, with its name written at its end, never a legend to match by colour. Gold only for
   what Arbol did, coral only for what is critical.
3. Label directly: the value on the mark or at the end of the line, the unit in the title or beside the figure.
   What the pointer asks about a mark is answered in Folium's tip (`tooltipLook`, `src/components/tip/tooltip-styles.ts`): the
   value, its unit and, quieter, when (`tooltipAside`), on one line. A chart never draws a tip of its own.
4. Start a bar at zero. A line may start where the values do, and then it says its scale.
5. Text in a chart follows the scale: 12 px for ticks and labels, never smaller.
6. A mark that carries meaning has a contrast of 3 to 1 or more.
7. No pie, no second axis, no gradient, no three dimensions, no animation, no shadow under a mark.

Datawrapper's guide to type in charts, the New South Wales and London data-design guides and Butterick's "Grids of
numbers" say the same with more examples.

## Motion

Four durations and one curve (`--ease`, `cubic-bezier(0.22, 1, 0.36, 1)`: fast at first, long to settle).

| Duration | Name  | For                                                                              |
| -------- | ----- | -------------------------------------------------------------------------------- |
| 100 ms   | Press | What answers the finger: a button sinking, a row under the pointer.              |
| 150 ms   | Quick | A colour, a line or an opacity that changes; anything leaving.                   |
| 250 ms   | Move  | Something that changes place or size: a tab's line, a dialog or a page arriving. |
| 400 ms   | Enter | A large surface: a sheet rising on a phone, a panel opening beside the page.     |

- Under 100 ms a change reads as instant, and over 400 ms an interface feels slow (Nielsen Norman Group, "Executing
  UX animations"). Carbon and Material 3 name their steps the same way.
- **Leaving is one step shorter than arriving.** A dialog arrives in 250 ms and leaves in 150; a page leaves in 100
  and the next arrives in 250.
- **Only what the person did moves.** A page does not animate when a search changes its list.
- `prefers-reduced-motion` stops every movement; what was animated arrives in place.
- In a class, a duration is one of `duration-100`, `duration-150`, `duration-250` and `duration-400`, and a
  transition with no duration class takes Tailwind's 150 ms; in `theme.css`, the same four numbers.

A **scene** has its own clock: a drawing that writes itself or a loop that says «working». They are few, and this
is the list: a product's logo drawing itself, waiting and drawing again under the pointer (`ui-logo` in
`brand.css`, with each product's rhythm); the icons of a consultation's page; Arbi's dots, orbit and shimmer, and a
skeleton's band of light; the sheets of a consultation changing places; on the page that starts a consultation, the
greeting rising, the glow that breathes and the ring around its button; the bars of an answer read aloud; an empty
state's drawing floating; a problem's tree drawing itself (`problem-draw` in `theme.css`); the leaf on a button that creates something; the bar of a page that loads; and the undo
toast's time. A new scene needs a recording as its proof and its name here. The check passes a loop (`infinite`)
and what a product names in `guaduaCheck.scenes` (a file, or `file:animation`).

Before, Folium had about thirty durations between 90 ms and 1.8 s, chosen one at a time.

## What Guadua does not use

- A text size, a duration or a colour outside these tables.
- Monospace for a number, a date or a document. A light figure under 28 px. Funnel's digits in a serif title.
- `tabular-nums`.
- Gold as text, as data or as a fill. Green, but the wash of an agreed band. Colour without a word.
- A shadow on a card, a gradient, a box inside a box.
- A menu with a row or a surface of its own.
- Capitals for a sentence or a button. Centred text longer than two lines.
- An icon alone for an action, unless a label appears with the pointer and for a screen reader.
- A size on an icon beside words, or a size outside its six on one that stands alone.
- A legend to match by colour, a pie, a second axis, a chart that animates.
- A badge with a count in the sidebar. A spinner where a skeleton fits.
- A third-party font file. Arbol Serif, and the Saans files the other workspaces carry (see "The study").

## Adding something

1. Find the nearest thing that exists: a card, a row, a field, the trend. Use it.
2. Pick the size from the scale by its role, the colour by its meaning, the duration by its name, an icon's size
   by its control.
3. If nothing fits, the proposal is a new row in one of these tables with its reason, a picture of the proof beside
   the current screen, and this file changed in the same pull request ([design.md](design.md), "Before you change how
   it looks").
4. Run `bun run check`. Draw the pictures again if the change shows in them, and look at the new screen at the
   browser's 125 % zoom.

## The study

Made in December 2026, from the code, the running application and published research.

**What was measured.** Every text size, weight, tracking and duration in `src/` by counting classes; then the real
pages, in a browser, by the characters painted at each size and face. Findings: 36 text sizes; numbers in three
faces on one page; 37.6 % of the characters on the two busiest pages under 14 px; about thirty durations;
`tabular-nums` breaking decimals; gold on the latest point of every trend; a field's label in two looks; nine
menus drawn from six rows (36, 40 and 44 px tall, 14 and 15 px text) on two radii, one of them asking for two
heights at once; 248 icons, two in three asking for one of twelve sizes from 11 to 22 px, and every one outside a
button painted at 18 px, because the brand's sheet sets an icon's size after the icon does.

**What was compared.** Seven systems on the same clinical screen, then two on the running application: this one,
which keeps Folium's faces, and a single family (Saans) for everything. A measure of how alike the confusable pairs
are (1 and l, 0 and O, 5 and S, 8 and B, 2 and Z) put both within a few hundredths of each other and of Inter and
Geist: between well-made families the difference is taste. The size, the weight and one shape for every digit are
what changed the screen, and they do not need a new family.

**What was left out, and why.**

- _The single family._ It is what Agenda, Account, Meristemo and Identity carry as «Arbol Sans». The files in those
  repositories are the foundry's trial fonts. Folium does not copy them; whether Arbol holds the licence is a
  question for the CTO before any workspace ships them.
- _Funnel's digits in serif titles._ Drawn at 22 and 36 px beside the serif's own: they read as bold ("One face for
  a number").
- _A «texto cómodo» setting that enlarges the page by a tenth._ The one way to enlarge every size at once is `zoom`
  on the page, and under it a height taken from the screen is a tenth taller than the screen: a page of 900 px
  scrolled to 990. More than fifty places in Folium take a height from the screen, the brand's dialogs among them.
  The browser's own zoom has no such fault, a person's browser remembers it for Folium, and the layout holds under
  it.
- _A normal range behind a trend, and green or red for a change._ Nothing in Folium knows this patient's target
  ("Colour").
- _An icon's line at one weight whatever its size._ `vector-effect: non-scaling-stroke` would keep the line at one
  width at every size, and it was not proven in Safari. The line thins with the icon, as the brand draws it
  ("Icons").

**Sources.**

- Chatrangsan and Petrie (2019), _The effect of typeface and font size on reading text on a tablet computer for
  older and younger people_.
- Beier and others (2021), on letter width and spacing for readers with low vision.
- Hou and others (2022), [review of font size for older readers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.931646/full).
- ACSQHC, [National guidelines for on-screen display of medicines information](https://www.safetyandquality.gov.au/sites/default/files/resources/attachments/National-guidelines-for-on-screen-display-of-medicines-information.pdf);
  NPSA, [Design for patient safety](https://www.intmedsafe.net/wp-content/uploads/2014/01/NPSA_OnScreenDisplayOfMedicinesInformation_Feb2010.pdf).
- NHS service manual, [Numbers, measurements, dates and time](https://service-manual.nhs.uk/content/numbers-measurements-dates-time).
- Patient Safety (2023), [Informing visual display design of electronic health records](https://patientsafetyj.com/article/77769-informing-visual-display-design-of-electronic-health-records-a-human-factors-cross-industry-perspective).
- Datawrapper, [Which fonts to use for your charts and tables](https://www.datawrapper.de/blog/fonts-for-data-visualization);
  Butterick, [Grids of numbers](https://practicaltypography.com/grids-of-numbers.html);
  Google Fonts, [Understanding numerals](https://fonts.google.com/knowledge/introducing_type/understanding_numerals).
- New South Wales, [Charts and graphs](https://designsystem.nsw.gov.au/methods/charts-and-graphs.html);
  Greater London Authority, [Data design guidelines](https://data.london.gov.uk/download/e6wyz/00556d0a-9a1f-414f-8f04-ce050133ee96/Intelligence-Data-Styleguide_v2_0.pdf).
- Nielsen Norman Group, [Executing UX animations: duration and motion characteristics](https://www.nngroup.com/articles/animation-duration/);
  IBM Carbon, [Motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview);
  Material 3, [Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs).
- W3C, [Non-text contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html).
- How others drew one family for a product: [Airbnb Cereal](https://karrisaarinen.com/posts/developing-airbnb-cereal/),
  [IBM Plex](https://www.ibm.com/plex/concept/).

## The pictures

| Picture                                            | Shows                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| [`type.png`](ui-system/type.png)                   | The faces, the sizes, a number before and after, a title's digits. |
| [`colour.png`](ui-system/colour.png)               | Each colour, its meaning and its contrast.                         |
| [`icons.png`](ui-system/icons.png)                 | An icon beside words at each size, and alone at each of its six.   |
| [`sidebar.png`](ui-system/sidebar.png)             | The sidebar open and folded.                                       |
| [`patients.png`](ui-system/patients.png)           | A list: rows, documents, dates.                                    |
| [`chart.png`](ui-system/chart.png)                 | A patient's summary: cards, pills, the measures.                   |
| [`measures.png`](ui-system/measures.png)           | The «Medidas» tab: a table with figures and trends.                |
| [`trend-ranges.png`](ui-system/trend-ranges.png)   | The trend over one measure, a day, a month, a year, several years. |
| [`trend-pointer.png`](ui-system/trend-pointer.png) | The pointer over a trend: the nearest measure, named.              |
| [`thread-map.png`](ui-system/thread-map.png)       | Threads between names at rest, and with one name picked.           |
| [`forms.png`](ui-system/forms.png)                 | A form in a dialog, with a field refused.                          |
| [`consultation.png`](ui-system/consultation.png)   | A consultation's page: the note at reading size, Arbi beside it.   |

Every patient in them is invented.
