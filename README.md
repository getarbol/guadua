# Guadua

[![npm](https://img.shields.io/npm/v/@arbol-ai/guadua)](https://www.npmjs.com/package/@arbol-ai/guadua)

Arbol's calm, legible interface: the React components and CSS [Folium](https://folium.getarbol.com) is drawn with,
on [ui-sdk](https://ui-sdk.dev) and [Tailwind CSS v4](https://tailwindcss.com), with the rules and the reasons
behind every size, colour, face and duration. Open source under the MIT license.

**Documentation: https://guadua.getarbol.com**

It was made for a doctor who reads the screen in glances, for eight or ten hours, often past forty-five. So:

- **Eleven sizes and four faces.** Newsreader for titles, Schibsted Grotesk for text, Funnel Display for every
  number, Martian Mono only for codes; no letter under 12 px.
- **A number looks the same everywhere** and always carries its unit: «148/92 mmHg», «7,4 %», «+7».
- **Colour always travels with a word.** Ink on white paper, one gold accent for Arbol itself, amber for what
  waits, coral for what is critical. No green, no colour for direction.
- **Calm.** Hairlines instead of boxes, four durations, and nothing moves unless the person did something.
- **Accessible by construction.** Keyboard, focus, screen readers and touch come from ui-sdk.

## Install

```bash
bun add @arbol-ai/guadua @ui-sdk/react@0.1.0-beta.20 @ui-sdk/core@0.1.0-beta.20
```

Peers: React 19, ui-sdk (the exact version Guadua is built on) and Tailwind CSS 4.1+. Optional:
`@tanstack/react-form` 1 for `@arbol-ai/guadua/form`.

```css
@layer ui-sdk;
@import 'tailwindcss';
@import '@arbol-ai/guadua/theme.css';
```

```tsx
import { Button, button, card, cardTitle, ConfirmDialog, Icon } from '@arbol-ai/guadua';

<Button className={button({ tone: 'ink' })}>
  <Icon name="plus" />
  Nuevo paciente
</Button>;
```

## Entries

| Entry                             | What                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| `@arbol-ai/guadua`                | The components, the recipes (`button()`, `card`, `field`, `menuItem`…), the icons and the hooks. |
| `@arbol-ai/guadua/form`           | TanStack Form with Guadua's fields.                                                              |
| `@arbol-ai/guadua/chat`           | The pieces of a conversation with an assistant.                                                  |
| `@arbol-ai/guadua/chat/assistant` | A product's whole assistant from its address: its page, its panel and its chat.                  |
| `@arbol-ai/guadua/theme.css`      | The faces, the tokens as Tailwind's theme, brand.css and the motion.                             |
| `@arbol-ai/guadua/brand.css`      | Arbol's tokens and `ui-*` classes as plain CSS.                                                  |
| `@arbol-ai/guadua/guest.css`      | The whole look inside a page drawn otherwise, only within `Guest`.                               |

The [package map](https://guadua.getarbol.com/start/package-map/) has every entry.

## The system

- [docs/ui-system.md](docs/ui-system.md): who reads the screen and every rule that follows, with the study behind
  each one and reference pictures.
- [docs/design.md](docs/design.md): the principles, and how a change to the look is proposed.
- [docs/waiting.md](docs/waiting.md), [docs/forms.md](docs/forms.md), [docs/state.md](docs/state.md) and
  [docs/address.md](docs/address.md): waiting, forms, and state with TanStack Router, Query and Form.

`scripts/check-ui-system.mjs` refuses a text size or duration outside the system. A product runs the same check over
its own source: `bunx guadua-check src`, with what it skips, its drawn letters and its scenes in its package.json (`guaduaCheck`).

## For agents

Installing the package links its `guadua` skill into the project (`.agents/skills/guadua`, `.claude/skills/guadua`).
Start at [For agents](https://guadua.getarbol.com/for-agents/) and the
[package map](https://guadua.getarbol.com/start/package-map/). The site serves
[llms.txt](https://guadua.getarbol.com/llms.txt), Markdown for every page and a read-only MCP server at
`https://guadua.getarbol.com/mcp`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## License

MIT. The icon drawings are [Lucide](https://lucide.dev)'s (ISC); the faces are under the SIL Open Font License.
