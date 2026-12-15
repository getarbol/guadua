# Arbol's product family: logos, icons and motion

Every product of Arbol is a part of the same tree. Each one has a mark drawn in one stroke weight (12 on a 100 box,
round ends; Arbol's woven rings 10.5), a hand-drawn lowercase word, a colour and two gestures: the one it draws itself
with when it arrives, and the one it repeats while it waits. `family.json` lists each product with its colours.

| Product | What it is                                             | Colour | Icon      | Text on white | Soft fill |
| ------- | ------------------------------------------------------ | ------ | --------- | ------------- | --------- |
| Arbol   | The brand and the platform                             | Tinta  | `#121210` | `#121210`     | `#f6f5f1` |
| Amate   | Writes the note of each consultation (formerly Folium) | Brote  | `#a3b55e` | `#626c3b`     | `#f2f5e8` |
| Caoba   | The schedule (formerly Agenda)                         | Hoja   | `#3d5c46` | `#3d5c46`     | `#e4e8e5` |
| Saman   | Talks with each patient (formerly Raíz)                | Tierra | `#5c4033` | `#5c4033`     | `#e8e4e2` |
| Ambar   | Governance                                             | Ambar  | `#e0a21a` | `#8a5d06`     | `#fcf1d6` |
| Manglar | Keeps what each source sends                           | Estero | `#2a6170` | `#2a6170`     | `#e1e9eb` |
| Guadua  | The interface                                          | Añil   | `#3d4a86` | `#3d4a86`     | `#e4e6ee` |
| Nido    | The account (formerly Account)                         | Mora   | `#6b4870` | `#6b4870`     | `#eae5eb` |

**Names are written exactly as in this table, with no accent: Ambar, never «Ámbar»; Saman, never «Samán».** It is the
product's name, not the Spanish word, in copy, code, documents and commit messages alike. Only the colour, written as a
colour (lowercase, in a sentence about a colour), keeps the word's accent.

## Files

For each product `<key>` (`arbol`, `amate`, `caoba`, `saman`, `ambar`, `manglar`, `guadua`, `nido`) and each tone
(`ink` on light backgrounds, `white` on dark ones):

| File                             | What                                                                  |
| -------------------------------- | --------------------------------------------------------------------- |
| `<key>-logo-<tone>.svg`          | The mark and the word.                                                |
| `<key>-logo-animated-<tone>.svg` | The logo drawing itself, holding and leaving, every 4.8 s.            |
| `<key>-mark-<tone>.svg`          | The mark alone, 16 px and up.                                         |
| `<key>-mark-loading-<tone>.svg`  | The mark's waiting gesture, for a loading screen.                     |
| `<key>-icon.svg`                 | The app icon: the mark on the product's colour, corners at 22 of 100. |

The animations are CSS inside each SVG: they play in an `<img>` and stop under `prefers-reduced-motion`, leaving the
finished drawing. From the package: `import nido from '@arbol-ai/guadua/brand/nido-mark-ink.svg'`. Online:
`https://guadua.getarbol.com/brand/<file>` and the page https://guadua.getarbol.com/brand/.

## Rules

- Names are written without accents: arbol, saman, ambar, like the company.
- Never redraw, recolour, stretch or rotate a mark, and never change its stroke.
- A product's colour lives in its icon and in small details; screens stay ink on paper. Colour always travels with the
  product's name.
- Amate and Ambar are light: their icons carry the mark in ink.

These files are Arbol's trademarks. The MIT licence of this package covers its code, not these logos: use them to
refer to Arbol's products, never for another product.
