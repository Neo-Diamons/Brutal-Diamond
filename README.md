# Brutal Diamond

[Svelte 5](https://svelte.dev) component library built on design tokens, with a neo-brutalist theme and a clean base theme.

## Features

- **Svelte 5** components, individually exported and tree-shakeable
- **Design tokens** as CSS custom properties, scoped in CSS cascade layers (`bd.tokens`, `bd.base`, `bd.components`)
- **Themes and colour modes**: Base (default), Neo-Brutalism and Outline; light and dark
- **Accessible**: axe checks and WCAG contrast tests on the tokens
- **Typed**: every component exports its props and variant types

## Installation

```sh
npm install brutal-diamond
```

Requires `svelte@^5.29`. The default font, Karla, is an optional peer dependency:

```sh
npm install @fontsource-variable/karla
```

## Usage

Import the base styles once, at your app root:

```ts
import 'brutal-diamond/styles.css';
import 'brutal-diamond/font'; // optional: loads Karla
```

Then use the components:

```svelte
<script lang="ts">
	import { Button, Card, Input } from 'brutal-diamond';
</script>

<Card.Root>
	<Card.Content>
		<Input placeholder="Email" />
		<Button variant="primary">Subscribe</Button>
	</Card.Content>
</Card.Root>
```

## Components

| Group      | Components                                                                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions    | `Button` (`primary`, `secondary`, `outline`, `destructive`; or link)                                                                                                                |
| Form       | `Input`, `InputFile`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Select.Root`, `.Trigger`, `.Content`, `.Group`, `.Item`, `Combobox.Root`, `.Input`, `.Content`, `.Group`, `.Item` |
| Typography | `H1`, `H2`, `H3`, `P`, `Caption`, `Label`, `Link`                                                                                                                                   |
| Layout     | `Card.Root`, `.Header`, `.Content`, `.Media`, `.Footer`, `Separator`                                                                                                                |
| App shell  | `Shell.Root`, `.Main`, `Rail.Root`, `.Header`, `.Group`, `.Item`, `.Footer`, `Sidebar.Root`, `.Header`, `.Content`, `.Section`, `.Group`, `.Toggle`, `.Footer`                      |
| Lists      | `List.Root`, `List.Item`                                                                                                                                                            |
| Feedback   | `Badge`, `Notice`, `Toast`, `Toaster` + `toaster`                                                                                                                                   |
| Disclosure | `Accordion.Root`, `Accordion.Item`                                                                                                                                                  |
| Navigation | `Tabs.Root`, `.List`, `.Tab`, `.Panel`                                                                                                                                              |
| Overlays   | `Dialog`, `Confirmation`, `Popover`, `Tooltip`, `Menu.Root`, `.Trigger`, `.Content`, `.Group`, `.Item`                                                                              |

Browse them all, with live props, in Storybook (see [Development](#development)).

## Theming

Themes set the design (borders, shadows, type); modes set the colours. Both are applied with
`data-theme` and `data-mode` attributes on the root element.

Base and light are built into `styles.css`. Other themes and modes are separate files:

```ts
import 'brutal-diamond/themes/neo-brutalism.css';
import 'brutal-diamond/themes/outline.css';
import 'brutal-diamond/modes/dark.css';
```

```html
<html data-theme="outline" data-mode="dark"></html>
```

The library also exposes helpers that load the CSS on demand and set the attributes for you:

```ts
import {
	setTheme,
	setMode,
	followSystemMode,
	getTheme,
	getMode,
	themeOptions,
	modeOptions
} from 'brutal-diamond';

await setTheme('outline'); // loads the theme's CSS, then applies it
await setMode('dark');
await setMode(null); // back to the theme's own mode

const stop = followSystemMode(); // follow the OS light/dark preference, live
stop(); // e.g. before the user picks a mode with setMode
```

`THEMES`, `MODES`, `isTheme` and `isMode` are also exported, and `themeOptions` / `modeOptions`
are ready to feed a picker.

## Customising

Components read design tokens (CSS custom properties) and every rule lives in the `bd.components`
cascade layer, so plain CSS overrides them without `!important`.

Change a token to restyle every component, or scope it to a subtree:

```css
:root {
	--bg-primary: #2563eb;
	--shadow-offset: 6px;
}

.compact {
	--space-unit: 1px;
}
```

| Family                             | Examples                                       |
| ---------------------------------- | ---------------------------------------------- |
| `--bg-*`, `--color-*`              | `--bg-primary`, `--bg-main`, `--color-ink`     |
| `--border-*`, `--radius-*`         | `--border-thin`, `--radius-sharp`              |
| `--shadow-*`                       | `--shadow-offset`, `--shadow-flat`             |
| `--space-*`, `--font-*`            | `--space-4`, `--font-size-md`, `--font-family` |
| `--tracking-*`, `--text-transform` | `--tracking-wide`, `--text-transform: none`    |
| `--duration-*`, `--ease-*`         | `--duration-overlay`, `--ease-pop`             |
| Component tokens (`--<name>-*`)    | `--button-primary-bg`, `--textarea-max-height` |

Animations respect `prefers-reduced-motion`: the motion tokens drop to `0s` for users who ask for it.

Components also accept `class` and any native attribute of their element, so `<Button class="wide" />`
works with your own CSS.

## Development

Requires Node 24 and npm 11.

```sh
npm install
npm run storybook      # component explorer on http://localhost:6006
npm test               # vitest (browser tests, via Playwright)
npm run test:coverage  # with coverage
npm run check          # svelte-check
npm run lint           # prettier + eslint
npm run format         # prettier --write
npm run build          # package to dist/ and run publint
```

Contributions should follow [CONVENTIONS.md](CONVENTIONS.md).

## License

[MIT](LICENSE.md) © [Diamons](https://github.com/Neo-Diamons)
