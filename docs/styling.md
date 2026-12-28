# Styling

Brutal Diamond is styled with CSS custom properties (design tokens). You restyle the library from
your own CSS: no build step, no `!important`, no fork.

## How the CSS is layered

`styles.css` declares four cascade layers, lowest priority first:

| Layer           | Content                                                           |
| --------------- | ----------------------------------------------------------------- |
| `bd.tokens`     | Every token, the theme and the colour mode                        |
| `bd.density`    | The compact spacing of `data-density`                             |
| `bd.base`       | Minimal resets (`box-sizing`, `body` font and colours, selection) |
| `bd.components` | The rules of the components, using tokens only                    |

Unlayered CSS always beats layered CSS, whatever its specificity or order. Everything you write
outside a layer overrides the library:

```css
:root {
	--bg-primary: #7c3aed;
}

.my-button {
	border-radius: 8px;
}
```

If your app uses its own layers (Tailwind, for example), declare the order once, with the library
first, so your layers win:

```css
@layer bd.tokens, bd.density, bd.base, bd.components, app;
```

Import `brutal-diamond/styles.css` before your own stylesheet.

## Change a token

A token set on `:root` restyles every component. Start with the ones that define the identity of
the app:

```css
:root {
	--bg-primary: #7c3aed; /* primary buttons, focus ring, selection */
	--bg-secondary: #0f172a;
	--bg-destructive: #dc2626;
	--color-on-accent: #ffffff; /* text on the three colours above */
	--font-family: 'Inter', system-ui, sans-serif;
	--shadow-offset: 4px; /* hard shadow of the brutalist themes */
}
```

| Family                                         | Controls                  | Examples                                       |
| ---------------------------------------------- | ------------------------- | ---------------------------------------------- |
| `--bg-*`                                       | Fills                     | `--bg-primary`, `--bg-main`, `--bg-canvas`     |
| `--color-*`                                    | Text and lines            | `--color-ink`, `--color-muted`, `--color-line` |
| `--border-*`, `--radius`                       | Borders and corners       | `--border-width-thin`, `--radius`              |
| `--shadow-*`                                   | Elevation and focus rings | `--shadow-offset`, `--shadow-flat`             |
| `--space-*`, `--gap-*`, `--padding-*`          | Spacing                   | `--space-unit`, `--gap-md`, `--padding-action` |
| `--font-*`, `--tracking-*`, `--text-transform` | Typography                | `--font-size-md`, `--tracking-wide`            |
| `--duration-*`, `--ease-*`                     | Motion                    | `--duration-overlay`, `--ease-pop`             |
| `--<component>-*`                              | One component             | `--button-primary-bg`, `--textarea-max-height` |

The full list, with defaults, is in `node_modules/brutal-diamond/dist/src/styles/tokens.css` (and the
theme and mode files in `theming/`). Prefer the global tokens: they keep every component consistent.
Reach for a component token only when one component must differ.

## Style one component

Component tokens are named `--<component>-<part>-<property>`. Set them on `:root` to change a
component everywhere:

```css
:root {
	--button-primary-bg: var(--bg-secondary);
	--button-min-height: 44px;
}
```

Every component accepts `class` and the native attributes of its element, so you can also target a
single instance:

```svelte
<Button class="cta">Subscribe</Button>

<style>
	:global(.cta) {
		--button-primary-bg: #16a34a;
		min-width: 12rem;
	}
</style>
```

Svelte scopes `<style>` to the component that declares it, so use `:global(...)` (or a
stylesheet) to reach the rule of a library component.

### Corners

`--radius` sets the corners of every component. To change one kind only, set its
`--<component>-radius` token, such as `--button-radius`. Text inputs and selects share
`--field-radius`. The full list is in
`src/styles/tokens.css`.

```css
:root {
	--button-radius: 999px;
}
```

### Text on accent colours

`--color-on-accent` is the text on the primary, secondary and destructive fills. `--color-on-primary`,
`--color-on-secondary` and `--color-on-destructive` override it for one of them.

## Target a part

Controls and surfaces carry a `data-part` attribute. It is a stable hook, while class names are
internal and can change. Inspect an element to find its value.

```css
[data-part='field'] {
	font-variant-numeric: tabular-nums;
}
```

## Scope a change to a subtree

Tokens inherit, so a token set on a wrapper applies to every component inside it:

```css
.marketing {
	--bg-primary: #db2777;
	--button-primary-bg: var(--bg-primary);
}
```

Some tokens are computed where they are defined, not where they are used: the spacing scale
(`--space-4` is `4 * --space-unit` evaluated on `:root`), the borders and the shadows. Changing
`--space-unit` or `--color-line` on a wrapper does **not** recompute them. Instead:

- set the token you want to change on `:root`; or
- on a wrapper, override the final token (`--space-4`, `--border-thin`); or
- put `data-theme` or `data-mode` on the wrapper, which recomputes the derived tokens for that
  subtree (see below).

## Themes and colour modes

Themes and colour modes (`data-theme`, `data-mode`) are set up as described in
[Theming](theming.md). Your unlayered overrides keep winning over any theme, so keep them on `:root`
and they apply to every theme:

```css
:root {
	--bg-primary: #7c3aed;
}
```

To change a token for one theme or mode only, scope it with the attribute:

```css
[data-theme='outline'] {
	--shadow-offset: 0px;
}

[data-mode='dark'] {
	--bg-main: #0b0b0c;
}
```

## Build your own theme

Copy a theme's `theming/themes/<name>/index.css` (and a file from `theming/modes/` for colours) from
`node_modules/brutal-diamond/dist/src/styles/` as a starting point: a theme is a set of
primitives (accent colours, `--shadow-offset`, font weights, tracking) plus the component tokens
that differ. Declare it with your own attribute value:

```css
[data-theme='mine'] {
	--bg-primary: #7c3aed;
	--shadow-offset: 3px;
	--font-weight-bold: 700;
	--button-primary-fg: var(--color-on-accent);
}
```

```html
<html data-theme="mine"></html>
```

Register it so that `setTheme`, `setAppearance` and `themeOptions` know it:

```ts
import { registerTheme } from 'brutal-diamond';

registerTheme('mine', {
	label: 'Mine',
	mode: 'light',
	load: () => import('./mine.css') // leave out when the CSS is already imported
});

declare module 'brutal-diamond' {
	interface CustomThemes {
		mine: true;
	}
}
```

## Motion

Animations respect `prefers-reduced-motion`: the `--duration-*` tokens drop to `0s` for users who
ask for it. Change a duration, don't remove the media query. Colours also follow
`prefers-contrast: more`, which raises `--color-muted` to `--color-ink`.

`Accordion` items and `Tabs` panels animate on their own. The library has no router, so page
transitions are up to your app. In SvelteKit, add a
[view transition](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) to the root
`+layout.svelte`, skipped where the browser lacks it or the user prefers reduced motion:

```svelte
<script lang="ts">
	import { onNavigate } from '$app/navigation';

	let { children } = $props();

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

{@render children()}
```

## Fonts

The library loads no font, so text falls back to the system one. Each theme has a
[recommended font](theming.md). To use another one, load it yourself and set `--font-family`.

## Accessibility when restyling

- Keep a 4.5:1 contrast between text and its fill; check `--color-on-accent` when you change an
  accent colour.
- Keep a visible focus indicator: restyle `--shadow-focus` rather than removing it.
- States are driven by ARIA attributes (`[aria-pressed='true']`, `[aria-disabled='true']`); select
  them in your CSS instead of adding classes.
