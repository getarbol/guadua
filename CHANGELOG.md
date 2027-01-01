# Changelog

Every change users of `@arbol-ai/guadua` can see. A version gets its dated section here when it is published.

## Unreleased

- The package's description, documentation, examples and agent skill call Amate by its current name, and the README
  links to its address, https://amate.getarbol.com. No export, class or default changes.

- A failure says its cause. Where a hook only said that something failed (a recording, a dictation, an attachment, a
  question, a change of the history), the browser's console now has the step and the error's class, status and code,
  never its message. An assistant's refused document keeps the server's own code instead of `SERVICE_UNAVAILABLE`.
- `ProblemState` shows its `reference` on every kind, not only on `server` and `offline`.
- `problemKindOf` no longer calls `offline` a failure that a server answered, nor any failure where there is no browser.

## 0.8.41 (2026-12-31)

- `@arbol-ai/guadua/chat/assistant`, a new entry: a product's whole assistant from its address. `createAssistant` says
  where it answers and who asks; `AssistantProvider` gives it the product's words, face and router; `AssistantPage` is
  its page and `AssistantChat` the same chat beside a board, a draft or a visit being recorded; `isConversationId` reads
  an address. Amate, Ámbar and Manglar each kept their own copy of this: the first question that starts and names a
  conversation, its versions, the history and its changes, the person's permission and their access kept fresh while it
  works. It needs `@tanstack/react-query` ^5.108, a new optional peer.

- With only its address, the assistant's page also shows the reminders due and tells the assistant's own changes in
  words (a reminder says what and when, «Llamar al laboratorio · Cada lunes y miércoles, 8:00 a. m.»). With `documents`,
  the address where the product keeps them and its `pdfWorker`, a question carries PDFs and photographs, drawn and opened
  over the conversation.

- `AssistantPanel`: the assistant beside any page, with the title of its conversation, a new one, the history and the way
  to its own page, in the product's docked panel or in a `ChatDrawer` (`bare`). `createAssistantDock` remembers it in
  this browser, open or closed, with its conversation and its width, for the button, the pages and the panel to share.
  `ChatPanel` is its bar alone.

- Under the history, what the assistant keeps: the documents it made, what it remembers of the person and of their
  organization (`NotesDialog`, new), each one downloaded, deleted or forgotten, and the person's permission. `consent:
  'offered'` leaves that permission there for an assistant that works without it, and `true` still asks first. It is
  called a permission everywhere: «Dar permiso a Arbi», «Quitar permiso a Arbi».

- A question's documents can be kept by the assistant itself: `documents` without `address`. It takes spreadsheets, text
  and audio too, up to 20 MB.

- `about` shows the record on screen over the field («En pantalla · Marta Gómez») and tells it with each question until
  the person takes it off. `draftKey` keeps a question half written through a reload, for this visit.

- `@` mentions from a server: `onQuery` says what is being looked for and `loading` that it is on its way; `kinds` heads
  each kind of record, and `face` draws what stands for one.

- An answer's links to the product's own pages, and to the documents the assistant made (`arbi://documents/…`): `linkOf`
  says where an address that is no page of the web leads, with a preview of the record when it is rested on. A picture in
  an answer is a link to it instead of nothing: it still never loads on its own.

- A change in Arbol's products, a case for support and its updates are told in words before they are approved, the first
  with what the assistant's server says it changes, the operations it goes through and, with `organization`, where.

- A question that does not reach the assistant stays with «Intentar de nuevo», which sends it as it was, also when it is
  not the first. A conversation that was deleted from another device is said to be gone and gives way to a new one,
  instead of failing at every question.

- An answer's table is copied as the cells of a spreadsheet or saved as a CSV file, and a diagram is saved as a picture.
  What a spreadsheet would run as a formula leaves as text, in a report's CSV too: an answer repeats what others wrote.

- The options of a question the assistant asks say what each one means, and a sign-in opens a secure address only.

- What an assistant does in every product is a step told in words, whatever the product: «Escribió el informe», «Leyó el
  documento», «Calculó las cifras», «Hizo el cambio en Árbol». A product words only its own operations.

- `Guest` and `@arbol-ai/guadua/guest.css`: a piece of Guadua, such as the assistant's chat, inside a product drawn with
  another library. Its whole look, already built and kept to that piece: no Tailwind to configure and no class that
  collides. What the product puts inside it, such as its menu's button, goes in a `Host` and looks as it does outside.
  Samán and Caoba draw Arbi this way.

- `ArbiFace`: Arbi's face, which each product drew on its own, and the one an `AssistantProvider` shows unless told
  another. With `alive` and `@arbol-ai/guadua/arbi-face.css` it breathes and looks around while the pointer rests on what
  holds it.

- `welcome.more`: what a product says first, under the suggestions, such as what waits for the person. `welcome.text`
  takes more than plain words, such as the day's figures. `ChatLayout` and `AssistantPage` take a `lead`, first in their
  header, for a product whose frame draws none on that page.

- `Toaster`: with several on the page, one says each toast.

- `readStep` says only what a step did («Revisó la consulta»): Guadua adds what tells it from the others on its line, the
  record it read before the words it searched with, and how many it found. `lists` in `ReadingOptions` names the fields in
  which a product's lists come, and `askedWith` reads the words a call searched with.

- `greeting` in `@arbol-ai/guadua/format`: «Buenos días, Ana», by the hour of the time zone.

- A button that lifts under the pointer no longer flickers when the pointer rests a pixel below it.

- A diagram whose drawing code does not load shows its text. It held its room for ever, and so did every one after it.

- `ChatThread`: the way to the latest message no longer shows under the first question of a conversation, whose answer is
  already in view, and the view follows that answer down as it does the next ones.

- `AnswerText` and `ChatDiagram` take their words from `ChatProvider`, as every other block, so they follow its language:
  `labels`, `AnswerTextLabels` and `ChatDiagramLabels` are gone. So are `amatePaths`, `foliumPaths` and `arbiPaths`,
  because every assistant answers under its own channel (`evePaths`), and the sentences of the refusals of the one that
  did not (`chatErrorText`).

- `createChatResources` also reaches the assistant's voice (`voice`, `transcribe`, `speak`), the person's permission
  (`consent`, `startConsent`, `endConsent`), their access (`renewAccess`) and what it remembers (`notes`,
  `forgetNote`). A reminder keeps what else its server says of it, such as the record it is about, for the product's
  links.

- The words of the chat, the approvals and the dictation are the ones Amate and Ámbar already said over Guadua's:
  «Razonando», «Arbi puede cometer errores. Verifica sus respuestas.», «Arbi requiere aprobación»… Each product kept the
  same list of them; now neither needs one. `APPROVAL_ENGLISH`, `DICTATION_ENGLISH`, `DICTATION_SPANISH`,
  `REFUSALS_ENGLISH`, `REFUSALS_SPANISH`, `THUMB_ENGLISH` and `THUMB_SPANISH` say those of the approvals, the dictation
  and the documents in both languages, as `CHAT_ENGLISH` does.

- `readStep` may return undefined for a step the product has no words for, and Guadua reads it from its kind: «Buscó en
  internet · dosis de metformina». Those words say what the assistant did («Revisó los datos», «Consultó a un
  especialista») instead of naming it («Datos revisados», «Consulta a especialista»), as every product already said.

- `ChatReminders`: the links of a reminder that do not fit in its line go on to the next one instead of being cut.

- `eveStepKind`: an operation that saves or fills something is a write, and what the assistant keeps of its own (its
  reminders, its notes, the person's templates) is no longer a read of the product.

## 0.8.40 (2026-12-26)

- `MarkdownEditor`: the Markdown it gives reads as it was typed. It wrote `&lt;`, `&amp;` and a backslash before
  every `*`, `_` or `[`, so «SatO2 < 90 %» reached a copy, an export or another reader as «SatO2 &lt; 90 %». An escape
  stays only where the text would read otherwise without it. A blank line no longer arrives as `&nbsp;`, nor an
  address as a link to itself.

- `MarkdownEditor`: a text with a table, a line that starts with four spaces, a word in backticks or an item with
  `[ ]` keeps them as they were written. The editor has no format for them and dropped them, so the next word typed
  saved the text without them.

- `MarkdownEditor`: on a page whose Content-Security-Policy refuses inline styles, a line break inside a paragraph
  shows, and the space after a link or a bold word is an ordinary one (it was saved as one that never breaks). The
  rules Tiptap injected are in `theme.css`, so the browser no longer reports a refused style.

- `useAudioRecorder`: a microphone slower than 16 kHz, such as a Bluetooth headset at 8 kHz, is heard at its own speed.
  Its live PCM ran at twice the speed.

- `ConversationList`: a conversation whose title is still being written is a link with a name for a screen reader.

- `MarkdownEditor`: «5 * 3 = 15 * 2» stays as typed instead of losing its asterisks to italics: a mark has no space
  just inside its signs. A sentence without the space after its period («dolor.No») is no longer made a link.

## 0.8.39 (2026-12-23)

- `dayHeading` and the headings of `groupByDay`: a day outside the current year says its year, «Jueves 5 de junio de
  2025» (`Thursday June 5, 2025`), as `listDay` already did. In a list that goes back years, June 5 of 2025 and of
  2026 read the same. «Hoy», «Ayer» and the days of this year read as before, and `longDay` still never says the year.

- `GroupedRows`: on a phone, a heading too long for its line («Miércoles 24 de septiembre de 2025 · 12 eventos») moves
  its count to a second line instead of running into the card's edge.

## 0.8.38 (2026-12-19)

- `SegmentedChoice` and `SegmentedControlItem`: under a finger (`pointer: coarse`) each option is 40 px tall, the
  phone's smallest target; with a mouse it stays 32 px.

- `TableCell` on a phone: a label that wraps to two lines makes its row taller instead of running into the
  next row's label («Cambio en 12 meses» over «Fuente»).

- `ChatChart` line: the scale's marks are evenly spaced on a round step (1, 2 or 5 times a power of ten) from a
  little under the lowest value to a little over the highest. A cohort's size read 16.050, 15.480, 14.680.

- `RankBars`: on a wide chart the names' column grows to two fifths of it (was a third), so a long service name
  reads whole in an expanded chart.

- `Tabs`: on a line wider than the screen, the chosen tab scrolls whole into view, also when the page opens on
  its last tab; only the line scrolls. A phone showed «Archi» for «Archivos».

- `Notice` in dark: the sentence of a pending or critical notice is pale (`amber-text`, `coral-text`) instead of the
  light brown, which read at 1.6:1 on its dark fill. Light is unchanged.

- `say()` with an action: the action («Deshacer») is white and underlined instead of gold. Gold is never text
  (docs/ui-system.md, «Colour»); its contrast on ink was the only thing telling it from the words beside it.

- `ReorderItem`: while a pointer drags an item, a dashed outline stays where it will land. The others made room, but
  on a grid of cards of different widths the room did not say which place the card would take.

- Chat charts and `chartPercent`: Spanish writes a percent with a space that never breaks («99 %»), as the products
  write every other figure; Colombia's locale data wrote «99%». The band's words by default are «Dentro de la banda»,
  «Bajo el piso» and «Sobre el techo», the floor and the ceiling a band is read against, instead of «En banda», «Bajo
  la banda» and «Sobre la banda».

- `AnswerText`: a figure and its percent sign stay on one line. A model writes «64 %» with a plain space, and a
  narrow column left «%» alone at the start of the next line; code is written as it came.

- `BandBullets`: on a narrow card a row's state («Bajo el piso», «Sobre el techo») stays whole beside its name, and a
  long name gives way with an ellipsis. Before, the name and the state shared one truncated line, so a long activity
  read «… · Bajo …» and lost the word its colour travels with.

- Chat charts: a ranking writes its unit beside each value («64 %»), as every number carries its unit, and its caption
  no longer ends in « · %». Before, the bars read «64» under a caption that said the unit once.

- Chat (eve): the text parts of one answer are separate paragraphs. What Arbi said before it asked for approval and
  what it said once answered were joined into one run-on sentence («…frente a la banda.Listo: …»).

- Dark theme: `amber-ink` is `#dba36a`, a muted amber, instead of `#f2c35c`. The lighter ink sat 13 ΔE from `bloom`, so
  a chart's «under» and a pending word read as Arbol's gold; it keeps 6.9 on its soft ground and 8.3 on the page.

- `RankBars` and `BandBullets` give the names' column a third of a wide chart (never less than before), so a long name reads whole in a large card or a dialog; the band's scale starts where that column ends.

- `Badge`: the `pending` dot is drawn in its word's ink (`amber-ink`) instead of `amber`. The amber is a product's
  gold (Ambar's mark), so a pending pill read as «Arbol» beside a chart that marks what is under its band in
  `amber-ink`; on its soft ground the dot also rose from 1.9 to 5.1.
- `Table`: a sticky first column draws its edge only once the table has scrolled sideways under it, so a table that
  fits has no line down its first column; the spacer under the head no longer wears that edge, which drew a 6 px
  tick at its right end. Browsers without scroll-driven animations draw the edge as before.
- `Drawer`: `dim={false}` leaves the page under it clear on a computer, for a panel whose choices change the page
  beside it (a board's filters), so each choice is seen landing; a click on the page still closes it, and a phone's
  sheet dims as before.
- `SegmentedChoice` and its parts: on a touch screen each option is reached from 5 px above and below its pill, a
  42 px target, without the track growing.
- `AppShell`: the strip behind the folded or open rail is the rail's colour (`--shell`) in the dark theme too. It was
  `--ink`, which turns light there, so a page longer than the screen showed a light band under the rail.
- `ChatLayout`, `StepsPanel`: as «Fuentes y pasos» opens beside the conversation, the panel's bar shrinks with the
  conversation's, from 64 px to 48 px at the same pace (new `compact`), so their two hairlines are one line on every
  frame and once both settle. Before, the conversation's bar shrank to 48 px beside a panel bar that stayed 56 px,
  and the lines never met.
- `ChatLayout`: «Fuentes y pasos» draws a list with checks (`list-checks`) instead of `panel-right`, which read as
  the history's own `panel-left` turned around, beside the title.
- `ChatThread`: «Fuentes y pasos» draws the hairline at its left edge only beside the conversation (1024 px and up).
  Over it, on a phone or in a narrow column, the panel covers the whole column and the line stood against nothing.
- `Sidebar`: drawn from three numbers (an 18 px margin, a 40 px row, an 18 px icon), docs/ui-system.md, "The
  sidebar". Folded, a row is a 40 px circle around its icon, as round as the panel button, instead of a 52 px pill
  beside a 40 px button. The gold dot and the panel button stand on one axis 38 px from the right edge, mirroring the
  icons (the dot was 8 px further out). Rows touch (they stood 2 px apart) and 20 px separate the search, the places
  and the foot. The top row stands 12 px from the top (22 px before), so its middle meets the middle of a page's 64 px
  bar beside it.
- `AccountMenu`: in the sidebar, the photo is 28 px (34 px before), so the name starts where every word of the menu
  starts (it stood 6 px further in); the arrows stand on the right axis with the gold dot, and the trigger is a pill
  like every row of the menu.
- `ConversationList`: «Nueva conversación» stands 12 px from the top (20 px before), so its middle meets the middle of
  the conversation's bar and of the sidebar's top row.
- `Sidebar`: the search's key hint («⌘K», «Ctrl+K») no longer shows on a touch screen, which has no keys to press.
- `PeriodBars`: with `statusWords`, a realized month under its band's floor or over its ceiling carries a dot of its
  standing over its bar (amber ink under, coral over) and its words in the tip. A chat's `periods` chart passes them and
  names each dot drawn in its legend, so a month above the band no longer reads as one within it.
- `ChatComposer`: one line of the question is 36 px, the height of its buttons, so the paper clip, the microphone and
  «Enviar» stand centred on it. The line was 39 px and the buttons, held at its bottom, stood 1.6 px low.
- `StepsPanel`: the thread that joins the steps ends at the last step's mark. Drawn once under the list, it ran past
  that mark whenever the last step carried a second line («5 filas»).

## 0.8.37 (2026-12-15)

- `AccessPicker`: in a dialog, the rows of a group no longer show above its heading as they scroll by. The dialog's
  body holds a sticky heading below its own top padding, and that band let the rows through. `InviteDialog` under
  1024 px, whose roles scroll in the dialog's body, had it too.

## 0.8.36 (2026-12-15)

- A line of tabs wider than its frame fades at the edge that hides more tabs, following the scroll, so a cut name
  reads as more to see. Every tab that fits, and each end of the scroll, shows no fade; the hairline stays whole.

## 0.8.35 (2026-12-15)

- A skeleton has its own ground (`--skel`). In the dark it stands a step above the page, where `stone-100` was
  so close to it that what was on its way barely showed.

## 0.8.34 (2026-12-15)

- `Table` takes `loading` (a number of rows): its own rows and cells with a line in each, under its head, instead
  of `SkeletonRows` in cells that lacked the table's room.
- `Stat` takes `loading`: its name stays and a line holds the figure's room at the figure's height.
- `BreakdownList`'s `loading` draws its rows as they will stand, named from `items` when it has them, with the
  bar's empty track, instead of three tall blocks that looked like nothing it shows.

## 0.8.33 (2026-12-15)

- `Table`'s rows rise into place one after another as they arrive (`rows-rise`), as every list's do; `rise={false}`
  keeps them still.
- A skeleton's shine follows the theme (`--skel-shine`): in the dark it no longer sweeps near-white across the page.

## 0.8.32 (2026-12-15)

- `logoWaitPhase(periodMs)`: a waiting `ui-logo` that takes over from another (the sign-in's opening screen, then the
  first page's) goes on where that one was instead of starting over; the wait loop now reads `--wait-phase` as its
  delay.

## 0.8.31 (2026-12-15)

- `BackToTop`: the way back to the start of a long list, as in a document. A round ink button at the lower right
  shows once the page has scrolled a screen and a half; pressed, the page glides back to the list's start (it jumps
  with reduced motion) and the focus goes there. Opt-in.
- `Table` grows as it scrolls with `more` (`shown`, `total` or `hasMore`, `onReach`: the next page is asked for as the
  end comes into view) and takes `backToTop` (off by default; `true` or `{ label, screens }`).

## 0.8.30 (2026-12-15)

- `tableHeadRow()` and `Table`'s `stickyHead` (`'top'` or `'under-toolbar'`): a list's head that stays in sight while
  the page scrolls. Its cells are white with the paper pill drawn under the words, so rows passing beneath never show
  through the pill's rounded ends, and it holds at the top unless a sticky `ListToolbar` is above it.

## 0.8.29 (2026-12-15)

- `Table` orders its rows from a head: a column with `sortKey` in `head` becomes a button with `aria-sort` on its
  `th`, and the product holds the order (`sort: { key, direction }`) and sorts its rows on `onSortChange`. The
  button's name comes from `labels.sortBy` (Spanish by default: «Atenciones, ordenar de mayor a menor»).
  `stickyFirstColumn` lets a wide report scroll sideways in its own frame on a computer with its first column in
  place. `TableSort` and `TableLabels` are exported.
- `guadua-check` also reads the `font:` shorthand, each px bound of a `clamp()` that sets a size, an SVG or JSX
  `fontSize`/`font-size`, and the durations of `transition`, `animation` and any `*-duration` in ms or s (a loop and
  a delay pass). A product names its scenes in `guaduaCheck.scenes`, a file or `file:animation`. It reads `.js`,
  `.jsx` and `.svg` files too.
- `brand.css` no longer sets `tabular-nums` (on `ui-seg__count`, `ui-table`, `ui-stat__value`, `ui-breakdown__count`,
  `ui-tray__item small` and `ui-subnav__count`), and `ui-num`, which only set it, is gone: Funnel's digits are
  already one width.

## 0.8.28 (2026-12-15)

- Drawn charts, from Ambar's PGP board, for any board that compares what happened with what was agreed:
  `PeriodBars`, `CumulativeLine`, `BandBullets`, `RankBars`, `DivergingBars`, `MirrorBars`, `TrendTiles`,
  `TimelineBar` and `ChartLegend`, with their shared scale and keyboard (`niceScale`, `plotScale`, `steppedIndex`,
  `useMeasuredWidth`, `chartNumber`, `chartPercent`). Each is one keyboard stop the arrows walk, with Guadua's tip
  and a live line for a screen reader. Tailwind gets `chart-band` (the one green: the band a signed agreement
  allows, a wash and never a mark), `chart-band-edge` and the states `chart-status-within`, `-under`, `-over` and
  `-small`.
- `ChatChart` draws Ambar's comparisons when an answer asks for them by kind: `rank`, `periods` (against what was
  expected, with the agreed `band` and the periods to come `projected`), `cumulative` (against a target), `band`,
  `diverging` (with `highlight`), `mirror` and `tiles` (`groups`), each under the legend of its shapes and in the
  report's table and CSV. They need no recharts. `eveTurnOf` reads them from a presentation.
- `ChatDiagram` draws under a page policy that allows only its own styles (`style-src 'self'`): Mermaid's rules leave
  the SVG and reach the page as a constructed stylesheet, scoped to the diagram, instead of showing black boxes.
- A report prints in its container's chart tone; its table drops «Diferencia» on a phone so it no longer scrolls
  sideways there, lists a projected period with its word and leaves it out of the total.
- `arbol` and `critical` set `chart-secondary` too, so a comparison inside a green board stays grey.
- `DivergingBars` writes a difference to one decimal (−2,4 %); `BandBullets` keeps its words over the 100 % rule.
- `ui-state` titles and text are on the scale: 22 px, 18 px when compact, and 14 px.
- `MirrorBars` takes a `quiet` row (both bars grey, its figures left to the tip) and a row's `tip`, which makes the row
  a keyboard stop, as the other charts' rows are.
- `Table` lines a column of figures up on the right on a computer: `{ title, align: 'end' }` in `head` and
  `align="end"` on its cells. `TableHead` is exported.
- A field's one column may shrink, so an input or a select keeps to a narrow field instead of spilling over its
  neighbour (it did only inside `form-grid`).
- The `green` chart tone (`data-chart-tone="green"` or a chart's `tone: 'green'`) draws a data product's series in
  teal with its comparison in green, as Ambar's board and Manglar's answers do.
- Charts follow the brand (getarbol.com/design.md): ink on white, softer (round bars, a dotted grid, a flat wash
  under a line, the comparison dashed) and each bar's figure written over it. A chart's `tone` draws in gold what
  Arbol did (`arbol`) or in coral what is critical (`critical`). Tailwind gets `chart-primary`,
  `chart-primary-quiet`, `chart-primary-soft` and `chart-secondary`.
- `ChatChart` draws a `breakdown` (a row per name with its figure, through `BreakdownList`) and a line that compares:
  each point's `versus` as a dashed secondary line, with both `names` written at the lines' ends and in the tip.
  Figures are written in the chat's locale, and a skeleton of the plot's size holds its place while recharts loads.
- `ChatCharts` draws an answer's several charts, two abreast where the answer is wide enough. `ChatTurn.charts`
  carries them, and `eveTurnOf` reads a presentation's `charts` or `plots` and merges an answer's presentation calls.
- `ChatReport` opens an answer's charts as a report over the whole screen: each chart larger, the figure that sums it
  up, and a table that compares every point (the gap and the change, never coloured, and a breakdown's share). It
  saves the figures as a CSV and prints, or saves as a PDF, alone. `ChatChartsReport` is what an answer now draws: its
  charts with «Abrir informe» and «CSV» under them. `ChatChart` takes `tall` and `bare`; an odd last chart of several
  stands across both columns. New words in `ChatLabels` (`openReport`, `report`, `reportCsv`…) and the `maximize-2` icon.
- On a phone the assistant's face heads its answer instead of standing beside it, so the words take the whole width.
- `ChatDiagram` draws Mermaid text in the brand's ink, in light and dark, in Mermaid's strict mode; `AnswerText` draws
  every ```mermaid block with it (a skeleton while the answer streams, the text itself when it cannot be drawn). It
  keeps its drawn size and scrolls sideways on a phone. `mermaid` is a new optional peer, loaded with the first diagram.
- `BreakdownList`'s bars are `chart-primary` on its soft track, so a chart's tone reaches them.

## 0.8.27 (2026-12-15)

- `ProblemState` shows `reference` only for `server` and `offline`: a code under «Sin acceso» or «No se encontró» only
  confused.

## 0.8.26 (2026-12-15)

- `ProblemState` says less: a title of two or three words and one short line («Sin acceso» · «Pide acceso a un
  administrador.»). Its words are exported as `PROBLEM_LABELS_ES` and `PROBLEM_LABELS_EN`, so a product read in English
  passes the English set instead of writing its own.

## 0.8.25 (2026-12-15)

- The sidebar's home link is a `ui-logo-host`, so a product's `ui-logo` draws again under the pointer there.

## 0.8.24 (2026-12-15)

- `ui-logo`: a product's logo draws itself on arrival, draws a stroke again under the pointer of its host
  (`ui-logo-host`) and loops while it waits, from data attributes on its strokes and the product's own rhythm in custom
  properties. Products no longer keep their own copy of these keyframes.
- `ui-reveal-late`: a loading screen stays hidden for its first 300 ms, so a fast load never flashes it.

## 0.8.23 (2026-12-15)

- `Table` keeps a small gap under its head, so a row on paper under the pointer no longer touches the head's paper,
  and that row's ends round like the head's.

## 0.8.22 (2026-12-15)

- Text and serif titles look as they did before 0.8.21 on every screen: the regular titles and the system's own
  smoothing on screens of ordinary density are gone.

## 0.8.21 (2026-12-14)

- On a screen of ordinary density (1×, most external monitors) serif titles are regular instead of light, and text
  keeps the system's own smoothing instead of the thinner grayscale one, so nothing reads blurred there.

## 0.8.20 (2026-12-14)

- `AccessGroup` takes a `title`: what `AccessPicker` and `InviteDialog` show in place of the group's name, such as
  the product's drawn word from its logo. `name` still serves the search and screen readers.
- The skill's review has named passes (`skills/guadua/references/passes.md`): polish, harden, clarify, adapt and
  calm, each with the pictures to look at, the Guadua rules it checks and what done means. «Review a screen» says
  which passes fit a change and how the reviewer ranks its findings.

## 0.8.19 (2026-12-14)

- `guadua-ui-gate --edit`: a hook after each edit. It reads the lines the edit added to that file and answers at once
  when one leaves Guadua, so an agent fixes it while it writes instead of at the end. Both modes now also refuse a text
  size or duration outside the system.

## 0.8.18 (2026-12-14)

- On a touch screen a `Modal` (a sheet from the bottom on a phone) closed in the instant it opened: the tap that
  opened it ended on the sheet and read as a swipe down. A swipe or a press outside in the first half second is now
  that tap, and the sheet stays.
- `guadua-shots` pictures finished animations, so a drawing that is still arriving never looks broken.

## 0.8.17 (2026-12-14)

- `guadua-shots`: pictures the screens a product lists in `guadua.shots.mjs` in each state, at desk and phone width,
  light and dark, with invented data, and measures text cut by its box, a page wider than the phone, sizes and
  durations outside the system, controls without a name, failed calls and console errors.
- `guadua-ui-gate`: a Stop hook for coding agents. A change to a screen cannot be called done without fresh pictures
  and without lines that leave Guadua (another UI library, a bare native control, a browser dialog).
- The skill's «Look before done» says how a product sets both up, the instructions its agents read, and the list a
  screen is reviewed against.
- Transitions and animations in `brand.css` use only the system's durations (100, 150, 250, 400 ms); 200, 220, 260,
  300, 320, 340, 350 and 700 ms had slipped in.

## 0.8.16 (2026-12-14)

- The tour draws its ring as a layer of its own around the target, 6 px outside it, and follows it while the page
  moves: an outline on a table head cell was clipped and sat off its column.
- `AccessPicker`: a group's heading no longer paints over the last row of the group above; that row's description
  and its hover were cut.

## 0.8.15 (2026-12-14)

- `Modal` plays its way out before calling `onClose`, so a dialog closed by no longer rendering it (the usual way)
  leaves instead of vanishing; `DialogActions`' «Cancelar» inside a `Modal` does the same. New `useDialogLeave` for a
  dialog composed from the parts and `useCloseModal` for a button of a product's own inside a `Modal`.
- A drawer slides in from its edge and its backdrop fades in and out; before it appeared in one frame.
- `[data-tour]` no longer rounds the element it marks: a tour target inside a table head kept a round corner.
- The skill says where the system lives in the installed package, which piece answers which need, how dialogs move,
  and the mistakes products made.

- The words components say on their own now read plain and formal: short nominal statuses («Pendiente de
  aprobación», «Sin conversaciones», «Procesando…», «Cargando la página…»), errors as «No se pudo X. Inténtalo de
  nuevo.», and no first person, reassurance or «en un momento» (`ProblemState`, `CHAT_SPANISH` and `CHAT_ENGLISH`,
  `CHAT_ERRORS_SPANISH`, `FileViewerDialog`, `Button`, `InviteDialog`, `ApprovalCard`, `Tour`, `useDictation` and
  others). Props and behaviour are unchanged.

## 0.8.14 (2026-12-14)

- Merge remote-tracking branch 'origin/main' into claude/keen-fermat-85qejt
- Give Section a quiet description and TourButton a quiet icon

## 0.8.13 (2026-12-14)

- Let HeaderNav say what each place holds on a pause

## 0.8.12 (2026-12-14)

- `ActionMenu`'s «…» names itself on a pause, through `Tip`, as `SectionMenu` already did.

- `Tour` and `useTour`: a screen's first steps, as Amate's template editor has them. A bubble in ink beside each part
  marked `data-tour`, one after the other, the part ringed in bloom; a part not on screen is skipped. It opens by
  itself once in each browser, on a computer, and `start` opens it again from a «Cómo funciona».
  `TourButton` is that button, and `Tabs` and `SearchField` take `tour` for their `data-tour`.
- The site wears Guadua's own brand: its logo (the crossed canes and «guadua») in the header, the drawer and the social
  cards, drawing itself on the first page of a visit (still under reduced motion), and its icon on Añil as the favicon.
- The agent skill lists Arbol's product family (logos, colours, waiting words and files in `brand/`), so an agent
  draws a product's logo from the kit instead of inventing one.

## 0.8.11 (2026-12-14)

- `AccessPicker`: the search field stays above the first group's heading, whose band no longer covers its edge.

## 0.8.10 (2026-12-14)

- `InviteDialog`'s `known` takes `invited: true` for an invitation whose end the product does not know: «Invitación
  pendiente».

## 0.8.9 (2026-12-14)

- `InviteDialog` is wide: the roles on one side under each application's mark, and the people on the other. Each
  address becomes a row that says what sending does to it (invited, already a member, invitation waiting, not an
  address); about three show and the rest scroll inside. `known` lists the organization's members and waiting
  invitations; `members="add"` gives a member written again the roles chosen besides theirs, `"skip"` leaves them.
  `onSubmit` receives `{ emails, members, access }`, and `labels.submit` takes the count: «Agregar 2 personas».
- `Modal` and `FormDialog` take `size="wide"`: two columns that scroll on their own, up to 1080 px.

## 0.8.8 (2026-12-14)

- `AccessPicker` and `InviteDialog` take `oneEach`: at most one of each group, such as one role per application.
- A group's heading in `AccessPicker` covers the rows that scroll under it.

## 0.8.7 (2026-12-14)

- Dialogs and drawers have no rule under their head any more: the title sits on the same white as what follows it.
  The rule above the foot stays, since the body scrolls under it.
- `AccessPicker`: roles or permissions to give, under the application each opens, each row its control with what it
  is for under it; past eight a search, and a group takes all or none of its own. Several at once, or one with
  `multiple={false}`.
- `InviteDialog` (`@arbol-ai/guadua/form`): people into an organization, their addresses as many as are pasted and
  the roles they start with. `onSubmit` answers with the addresses it could not invite, which stay written.
  `emailsIn` reads addresses as they are pasted.
- `useAudioRecorder` no longer resolves its PCM worklet URL at module load, so SSR (the docs Worker included) can
  import it without `TypeError: Invalid URL string`. The default URL is built only when recording starts.
- Docs site: the header carries four tabs — Home, Components, Blocks and Chat — like docs.getarbol.com. Each catalog
  tab scopes its sidebar to that folder; Home keeps the idea, Start, Foundations, Brand, Patterns, For agents,
  Internals and the Changelog. Home lists the guide pages in card grids; Components, Blocks and Chat overviews do the
  same. Each live example on a component, block or chat page is under **Preview** and **Code** tabs.
- The `guadua` agent skill covers install (npm/yarn/pnpm/bun), project setup, optional peers, linking the skill, and
  when to use the docs header versus the sidebar.

## 0.8.6 (2026-12-14)

- `ProblemState full` draws Arbol's tree instead of the rings: the trunk and branches draw themselves, the leaves open
  one after another (ink, with an amber bloom), and one leaf tells what happened: a coral leaf falls for a failure,
  hangs flickering offline; the leaves rest pale for a session and for no access; only a dotted trace for what does
  not exist. `ProblemMark` is the tree alone.
- Its steps come in two levels so three never compete: the one that helps alone, large and in ink, and under it the
  ways out (back, sign out) as quiet words with their icon, divided by a hairline. On a phone the first spans a
  thumb's reach and the others stay on one line.

## 0.8.5 (2026-12-14)

- `ProblemState full` is drawn anew, the same in every product: Arbol's woven rings arrive one after another and the
  fourth tells what happened (open in coral for a failure, coral dots offline, open in grey for a session, a hairline
  for no access, a trace for what does not exist), then the words, the steps and the reference rise. Centred where
  the page would be; on a phone the steps stack. `ProblemMark` is the mark alone.
- `ProblemState` takes `onSignOut`, a quiet last step for a page that keeps failing, and `labels.signOut`.
- `EmptyState` no longer takes `page` (0.8.4): a whole page that failed is `ProblemState full`.
- docs/errors.md: the kinds, what each says and offers, where a failure shows, and how TanStack Router and Query own it.

## 0.8.4 (2026-12-14)

- `EmptyState` takes `page`: a whole page that could not load or has nothing yet, centred in the free space with no
  ground, its mark larger in a circle that floats while a soft halo breathes around it; both hold still under reduced motion.
- `HeaderNav`: a product's places in its own header, in a row beside its mark, with a paper pill that slides to the
  place you open and the gold dot under it.
- A preference's row keeps its name whole and lets its value give way in a narrow menu. `MenuPreferences` names the
  device's choice «Sistema».

## 0.8.3 (2026-12-14)

- Dark mode. `data-theme="dark"` on `<html>` turns the palette over: a warm near-black, ivory ink, depth from light,
  gold unchanged; print stays light (docs/ui-system.md, «Dark»). It is never applied on its own: `applyTheme()` in
  the entry before the first render, and `useTheme()` for the person's choice (light, dark or the device's), kept in
  `localStorage`.
- New roles, the same in light: `raised` (dialogs, menus, popovers and the `raised` utility, which their `bg-white`
  inside follows), `snow` (white that never changes), `shell` (the sidebar), `block` (a toast, a tooltip, the bulk
  bar) with the `on-shell` utility, and `backdrop`. `bg-white` now names the ground a thing sits on. A `dark:` variant
  follows `data-theme`.
- `AccountMenu` takes `preferences`: a row with its current value that opens its options beside it (language, light
  or dark), so a menu stays one row long with ten languages. `MenuPreference` draws one in any menu.
- `MenuPreferences`: the language and light or dark rows together, for any account menu. Light or dark needs
  nothing from the product.
- `moon` icon.
- The drawer's backdrop under the sidebar in a phone uses `backdrop` in dark.

## 0.8.2 (2026-12-13)

- Documentation site: Vite+ 1.10 toolchain, Nimbus 0.20.2 (latest) with starter/registry sync (shortcuts, switch,
  copy-prompt, link-card, code-group, accordion, file-tree), `getPublishedLlmsUrl` / `getPageLanguage` in the layout,
  fuller authoring lint rules, Content Signals in `robots.txt`, and cleaner agent Markdown (no `{#id}` markers). New
  overview pages for Start and Patterns, plus For agents → Discovery and Internals → Changelog. Optional Nimbus
  extras: Mermaid diagrams (speculation-rules layout, not ClientRouter), dated `/changelog/` with RSS, and textlint
  prose lint beside `nimbus-docs lint`.

## 0.8.1 (2026-12-13)

- `AppShell` takes `header`: a product of few places draws its own header over the page instead of the sidebar, on a
  computer and on a phone, and keeps the rest of the frame (the skip link, the loading line, the page transitions, the
  toaster, the locale). `sidebar` and `title` are optional with it.
- `Section` takes `layout="beside"`: a chapter of a page, its name and action at the left on a computer and plain rows
  at the right. `SessionList` and `LanguageSetting` take the same `layout`.

## 0.8.0 (2026-12-13)

Arbol's product family, in the package and on the site.

- **`@arbol-ai/guadua/brand/*`**: every product's logo, mark and icon as SVG (arbol, amate, caoba, saman, ambar,
  manglar, guadua, nido), in ink and white, plus each logo drawing itself (`<key>-logo-animated-<tone>.svg`) and each
  mark's waiting gesture (`<key>-mark-loading-<tone>.svg`). The animations are CSS inside the file and stop under
  reduced motion. `brand/family.json` lists each product with its colours: icon, text on white and soft fill.
- **Brand** on the site: [the family](https://guadua.getarbol.com/brand/), [logos and
  icons](https://guadua.getarbol.com/brand/logos/) and [logo motion](https://guadua.getarbol.com/brand/motion/), also
  in `llms.txt`.

## 0.7.1 (2026-12-12)

- Keep the language and session panels within narrow settings pages. Long device names wrap and the bulk action can move below the heading.

## 0.7.0 (2026-12-12)

- `SessionList` displays signed-in devices and confirms a single or bulk sign-out. It keeps the current device and shows failed requests in the dialog.
- `LanguageSetting` draws the language section with localized labels and a controlled selection.

## 0.6.0 (2026-12-12)

- `ThreadMap`: who reaches what, and through what, as names in columns joined by fine threads. Pointing at a name
  leaves bright only what it is linked to and says what each link means; a press keeps it (`selected`,
  `onSelectedChange`), Escape lets it go. `single` draws one record's own threads, its names links. Under 640 px of its
  own width it is a list with the same links in words.
- `Combobox` and `ChipCombobox` narrow their list as the person types: every option stayed in view, and Enter after
  typing could choose one that did not match.

## 0.5.0 (2026-12-12)

- Arbi's chat in `@arbol-ai/guadua/chat`, so every product draws the same assistant: `ChatThread`, `ChatQuestion`,
  `ChatAnswer` with `VersionSwitch`, `ChatComposer`, `ChatWelcome`, `ChatLiveBar`, `ChatWorking`/`ChatSkeleton`,
  `ChatFollowUps`, `ChatChart`, `StepsPanel`, `ConversationList`, `ChatReminders`, `DocumentsDialog`,
  `ChatFileViewer`, `ChatLayout`, and `ChatDrawer` with `ChatButton`. Words in Spanish (`CHAT_SPANISH`) and English
  (`CHAT_ENGLISH`); settings shared through `ChatProvider`. `describeApprovals` turns an agent's pending tool calls
  into approval cards with the product's names and values.
- `@arbol-ai/guadua/chat/eve`: `useEveChat`, `eveTurnOf` and `createChatResources` (presets `amatePaths`, `arbiPaths` and
  `evePaths(channel)` for any product's channel) connect the chat to an eve agent and its conversations, branches, reminders and documents. `eve` and
  `recharts` are optional peers; `ChatChart` loads recharts the first time an answer has a chart.
- `Page`: the frame every page sits in, with the standard gutter and a `list`, `read`, `form` or `full` width;
  `pageBleed` and `pageGutter` let a sticky bar reach the screen's edges.
- `PageHeading` takes `description`, secondary `actions`, a `back` link through the product's router (`renderLink`),
  `countLabel` and `countCap` («1.000+»); its `phoneAction` goes into the shell's phone bar with no portal of the
  product's own. New parts: `PageTitle`, `PageCount`, `PageActions`, `PageDescription`; and `PhoneAction`, the shell's
  phone-bar slot.
- `ListPage`, `ListToolbar`, `ListStates` and `useCursorPager`: a list page whole, with its 68 px sticky toolbar and gold
  refresh line, one rule for problem, no match, empty or rows, and cursor paging turned into `ListPager` props.
- `GroupedRows`: a list cut into named groups inside one card, such as a day's consultations.
- `ProblemState` and `problemKindOf`: why a page or list could not be shown (not found, no access, offline, session
  ended, server), with the one step that helps, as a block or the whole page.
- `PhoneActionBar`: the main action fixed at the foot of a phone's screen, with its fade and safe-area inset, keeping
  its own room at the end of the page.
- `Section` writes its count in the shell's locale.
- `RecordHeader` and `RecordPage`: a record's page from data. The head gives the name with its state, a quiet line
  under it and its facts (an empty one is a quiet «+ Agregar»), one main action and the product's others;
  `compactOnScroll` keeps the way back, the actions and the name in a sticky bar. `RecordPage` holds the sections on a
  sticky tab line and an aside beside them from 1280 px. Parts: `Facts`, `Fact`, `AddFact`, `StickyRecordBar`.
- `SettingRow`, `SettingToggle`, `SettingsPage` and `SaveBar` (`FormSaveBar` in `/form`): settings as rows in a
  `settingsPanel`, sections as links on a sticky tab line, and a foot that floats while something is unsaved, saving or
  refused.
- `FormDialog` and `FormSheet` (in `/form`) and `DialogActions`: a `useAppForm` form in a dialog or a sheet from the
  right, with the refusal once, «Cancelar» and the send button at its foot, and an optional `secondary` action at the
  far side; nothing closes it while the write runs.
- `PropertyList` and `Property`: a record's labels and values as one `<dl>`, `stacked`, `inline` or `row`; an empty
  value says «Sin definir», never a dash.
- `Stat`, `StatGrid` and `BreakdownList`: figures with their unit, a `Sparkline` trend and a change written with its
  sign, never coloured; a whole split into parts as meters in one ink.
- Documentation site: Blocks and Chat are sections of their own beside Components, each block and piece of the chat
  with a generated page; whole screens (app shell, list, record, settings, form in a dialog, problem states, document,
  chat) are under Blocks → Screens, assembled from the real blocks; `/chat/eve/` documents the eve glue. Every page
  follows Kumo's order (Installation, Usage, Examples, API reference with item-type tables, Accessibility) with
  "View source" and "Copy page" in its header; `ComponentDocs` takes `accessibility`. Old addresses redirect.
- The folded sidebar's places light up as a 52 px pill centred in the rail on hover, as the current one does: a
  place no longer keeps its open width and spills its ground past the rail's edge.

## 0.4.0 (2026-12-12)

Everything Folium still drew itself, now in Guadua, and Guadua as a true wrapper of ui-sdk.

**Two levels for every ui-sdk family.** A ready-made component for the usual case and its styled parts (`XRoot`,
`XTrigger`, `XContent`…), which take every ui-sdk prop and add the caller's `className` last, so a product reaches
everything ui-sdk does without leaving Guadua's look: dialog and alert dialog (`Modal`'s parts, `confirm`), menu
(`ActionMenu`'s), select (`Choice`'s), tooltip (`Tip`'s), tabs, switch and segmented control. `styledPart`,
`composeClassName` and `joinClasses` build a new one the same way.

- New wrappers with their parts: `Popover`, `HoverCard`, `Drawer`, `Collapsible`, `Accordion`, `Split` and the
  `Resizable*` parts with `useSplit(storageKey)` (a side panel remembered in this browser, `ui-split-glide`),
  `Combobox`, `Autocomplete`, `ChipCombobox` (the chip picker, client or server filtered, accent-insensitive with
  `foldForSearch`), `DateField`, `TimeField` and a standalone `Checkbox`. `useAppForm` gains `DateInputField` and
  `TimeInputField`.
- From Folium: `Sparkline` (a measure's trend), `FilterPopover`, `BulkBar`, `MoreRows`, `Section`, `Avatar` /
  `PersonInitial`, `TopBar`, `BrowserTab` with `useTabTitle`, `useTabMark` and `useDocumentTitle`,
  `UnsavedChangesDialog`, `DataInspector` with its reading helpers, `FileViewerDialog`, `PageDropZone`,
  `WorkingIndicator` / `Orbit`, `LevelMeter` / `SpeakingBars`, `AgoTime`, and the hooks `useNarrowerThan`,
  `useOnline`, `useFloatingWindow` / `canFloat` and `useMovingHost` / `HostSlot`.
- Bare parts for what a screen draws itself, each ui-sdk's own with every prop: `InlineInput` (words written in
  place), `TextAreaRoot` and `InlineTextArea` (a text area whose keyboard the screen handles), `FieldRoot` and the
  field's label, description and error, `FileDropzone`, `InlineDateInput` / `InlineTimeInput` (no pill),
  `DrawerPanel` (a side sheet that stays one on a phone), and `Toggle` with its `toggleChip` recipe.
- `useShortcut`, `useShortcutHint` and `formatShortcut` re-exported; `reorderMessageEn` beside `reorderMessageEs`;
  and a new entry, `@arbol-ai/guadua/agent`, with ui-sdk's agent bridge (`createAgent`, `agentTools`,
  `registerTools`), so a product never imports ui-sdk itself.
- `say(text, { action, duration })`: a toast with a way back («Deshacer») and its time running out; it returns a
  dismiss function.
- `EmptyState` `plain`; `Skeleton` `className`; `SkeletonRows` `as="li"`, `detail` and per-row `widths`; `initialsOf`
  skips titles such as «Dr.» or «Dra.».
- New entries, each with its own optional peers:
  - `@arbol-ai/guadua/format`: dates, times, numbers, counts, sizes and relative time (`agoText`, `groupByDay`,
    `groupByAge`, `clock`, `durationOf`…), every one with its locale and time zone as options (default `es-CO`,
    `America/Bogota`).
  - `@arbol-ai/guadua/chat`: `AnswerText` (streamed Markdown with citations), `ApprovalCard` / `ApprovalDock`,
    `useAttachments` with `AttachmentCards` and `DocumentThumb`, `LiveCaptions`. Peers `react-markdown` 10 and
    `remark-gfm` 4.
  - `@arbol-ai/guadua/audio`: `useAudioRecorder` (microphone and tab audio, live PCM; its worklet at
    `@arbol-ai/guadua/audio/pcm-capture.worklet.js`), `useDictation`, `useSpeech` / `createSpeech`.
  - `@arbol-ai/guadua/pdf`: `drawPages`, `drawFirstPage`, `pdfPageRenderer`. Peer `pdfjs-dist` 6.
- The sidebar folds without drawing itself again: the column's edge is the only thing that moves (`--side`, an
  animated length the column, the page's edge and the ink behind them share), every icon stays 38 px from the left,
  words fade instead of wrapping or ending in «…», and the account at the foot does the same. The page never scrolls
  sideways (`overflow-x: clip` in `AppShell`). docs/ui-system.md, "How it folds", has the frames and the reasons.
  `Tip` and `TipGroupBubble` take `disabled`; `NavLinkProps` takes `aria-hidden` and `tabIndex`.
- A text area is a box with the field's line and focus and a small card's radius (`ui-textarea`), not a pill whose
  curve clipped its lines; `TextArea` and `TextAreaField` share it.
- brand.css and theme.css add `ui-shimmer`, `ui-orbit`, `ui-enter`, `ui-drop-veil`, `ui-hero-rise`,
  `ui-glow-breathe`, `ui-cta-ring`, `ui-app-in`, `[data-tour]`, `md-lines`, `md-fill`, `animate-voice-bar` and
  `animate-toast-time`.
- Documentation site, rebuilt: Overview, Start, Foundations (the system, one page per subject), Components (one flat
  A–Z list, each page with its props table read from the types and the ui-sdk part it wraps), Blocks (whole screens),
  Patterns, For agents and Internals. Every old address redirects to its new page.

## 0.3.1 (2026-12-10)

- `AccountMenu`: a person's photo or an organization's logo that fails to load shows the initials again. The tile
  stayed empty, because ui-sdk never started the delay the initials waited for.
- `Tabs`: a label made of parts («Historia» and a «clínica» that hides on a narrow bar) reads as one, without the
  tab's gap between its words.

## 0.3.0 (2026-12-10)

What Folium still drew itself when it moved onto Guadua.

- `AppShell` `focused="menu"`: a page wants the screen and the phone's bar hides, but the menu stays as the person set
  it. The phone bar's action leaves no gap when the product gives an empty one.
- `AppShell` `locale` (default `es-CO`), which `PageHeading`'s count, `Tabs`' counts and `SectionMenu` write numbers
  in; `labels.loading` is now what `ListSkeleton`, `DetailSkeleton` and `DocumentSkeleton` say unless given a
  `label`. `useShellSettings` reads both.
- `@arbol-ai/guadua/form` exports `fieldContext`, `formContext`, `useFieldContext`, `useFormContext`, `guaduaFields`,
  `guaduaFormParts`, `FieldTitle`, `FieldNote` and `useFieldError`, so a product adds a field of its own to the same
  form (docs/forms.md, "A field of the product's own").
- `theme.css` draws `Modal variant="alert"` and `ConfirmDialog`: one quiet block, 440 px wide, with no rule and no X.
- `AccountMenu` `organizationsLabel` names the list of organizations for a screen reader.
- `Tabs`: `size="lg"` (16 px), a `count` per tab, a `label` that can be an element, `stickyTop` for a line held under
  a header of the page's own, `listClassName` and `panelClassName` to place it, and `tone="ghost"` for pills inside a
  paper card.
- `MenuAction.icon` takes an element (a product's own mark). `SectionMenu`: the way through a long document, its
  sections numbered, a gold dot on each that waits for the person and their count on the button.
- `TextArea` `variant="plain"`: no box, one line that grows, for text written inside a cell; `lang` and `spellCheck`.
- `FilePicker` reports a pick it refuses whole (it was lost before), `layout="bare"` drops the zone so the product
  places `FilePickerTrigger` itself, and the trigger takes the product's own element.
- `guadua-check` reads `guaduaCheck.ignore` and `guaduaCheck.drawnLetters` from the product's package.json.

## 0.2.0 (2026-12-10)

- `ReorderList`, `ReorderItem` and `ReorderHandle`: a list a person puts in order by dragging, or from the keyboard on
  a handle (Space, the arrows, Space; Escape puts it back), on ui-sdk's `createReorder`. The new order arrives once an
  item is dropped, the others make room while it moves, a screen reader hears each step in Spanish
  (`reorderMessageEs`), and it runs down a column, along a line or in a grid. An item without a handle is dragged by
  its face, and a press that does not move still reaches its button.

## 0.1.0 (2026-12-09)

The first version: the interface Folium is drawn with, as its own package.

- Components on ui-sdk 0.1.0-beta.20: `Button`, `Badge`, `EmptyState`, `Notice`, `Skeleton`, `SkeletonRows`,
  `Spinner`, `Modal`, `ConfirmDialog`, `useAsk`, `Choice`, `Switch`, `SegmentedChoice`, `SearchField` with
  `useSearchText`, `ListPager`, `Tip`, `Hint`, `Explain`, `useTipGroup`, `say` and `Toaster`, `RefreshBar`,
  `DocumentId` and `Icon` with Lucide's drawings.
- The shell of a signed-in product: `AppShell`, `Sidebar` (folds to a rail, links through the product's router),
  `AccountMenu`, `CommandPalette` (⌘K), `PhoneHeader`, `PageHeading`, and the page outlines `ListSkeleton`,
  `DetailSkeleton` and `DocumentSkeleton`.
- `Table` (a block per row on a phone), `Tabs` (line and pill), `ActionMenu`, `TextArea` and `FilePicker`.
- `@arbol-ai/guadua/markdown`: the Markdown editor (Tiptap, an optional peer), loaded when the page is quiet.
- Recipes for any element: `button()`, `iconButton`, `chip`, `card`, `paperCard`, `field`, the menu, tab and pill
  classes.
- `@arbol-ai/guadua/form`: TanStack Form with `TextField`, `SelectField`, `CheckboxField`, `TextAreaField`, `SubmitButton`,
  `SavedNote` and `FormProblem`.
- `theme.css` (Tailwind CSS v4) and `brand.css` (plain CSS): Árbol's tokens, the four open faces and the scale.
- The interface system (`docs/ui-system.md`), its design principles (`docs/design.md`), and the rules for waiting,
  forms, state with TanStack Router, Query and Form, and the address, with the check that keeps a screen on them
  (`guadua-check`).
