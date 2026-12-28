# Theming

A theme sets the design (borders, shadows, type) and a mode sets the colours. Each is a
`data-theme` or `data-mode` attribute on the root element, plus a CSS file.

Base and light are built into `styles.css`. Every other theme and mode is a separate file, and your
app only ships the ones it imports.

## Use one theme

Import its CSS after the base styles:

```ts
import 'brutal-diamond/styles.css';
import 'brutal-diamond/themes/neo-brutalism.css';
```

and name it on the root element:

```html
<html data-theme="neo-brutalism"></html>
```

That is all: no JavaScript is involved.

| Theme           | Import                                    | Designed for | Font  |
| --------------- | ----------------------------------------- | ------------ | ----- |
| `base`          | built in                                  | light        | Karla |
| `neo-brutalism` | `brutal-diamond/themes/neo-brutalism.css` | light        | Karla |
| `modern`        | `brutal-diamond/themes/modern.css`        | dark         | Geist |
| `outline`       | `brutal-diamond/themes/outline.css`       | dark         | Karla |

Themes don't load fonts: import `@fontsource-variable/karla` or `@fontsource-variable/geist` at your
app root.

## Dark mode

Import the dark colours and set `data-mode`:

```ts
import 'brutal-diamond/modes/dark.css';
```

```html
<html data-theme="outline" data-mode="dark"></html>
```

In HTML, a theme designed for dark needs `data-mode="dark"` written too. `setTheme` adds it for you.

## Switch at runtime

Import the CSS of every theme and mode the user can pick, then switch with the helpers:

```ts
import 'brutal-diamond/themes/outline.css';
import 'brutal-diamond/modes/dark.css';
```

```ts
import { setAppearance, getAppearance } from 'brutal-diamond';

await setAppearance({ theme: 'outline', mode: 'dark' }); // both in one change
await setAppearance({ mode: 'system' }); // follow the OS light/dark preference, live
await setAppearance({ mode: null }); // back to the theme's own mode

getAppearance(); // { theme: 'outline', mode: null }, to show the choice in a picker
```

`setTheme` and `setMode` change one of the two, and `getTheme` and `getMode` read what is on screen.
The helpers only set the attributes: a theme whose CSS isn't imported looks like `base`.

If users can pick any theme, import all of them and the dark mode at once:

```ts
import 'brutal-diamond/themes/builtin.css';
```

## Build a picker

`themeOptions` lists every theme of the library, so keep the ones you import:

```ts
import { themeOptions, modeOptions } from 'brutal-diamond';

const themes = themeOptions.filter(({ value }) => ['base', 'outline'].includes(value));
```

Add `'system'` and `null` to the mode picker yourself if you offer them. `THEMES`, `MODES`,
`isTheme`, `isMode` and `getThemeMode(theme)`, the mode a theme is designed for, are also exported.

## Load a theme on demand

To fetch a theme's CSS only when the user picks it, give it a loader before the first `setTheme`:

```ts
import { registerTheme } from 'brutal-diamond';

registerTheme('outline', {
	label: 'Outline',
	mode: 'dark',
	load: () => import('brutal-diamond/themes/outline.css')
});
```

The dark mode is under 1 KB, so import it statically. For your own themes, see
[Build your own theme](styling.md#build-your-own-theme).

## Remember the choice

`persistAppearance()` saves the choice and restores it on the next visit, see
[Theme and mode without a flash](getting-started.md#theme-and-mode-without-a-flash).

## Density

`data-density="compact"` tightens paddings and gaps in every theme. It is built into `styles.css`,
and works on the whole page or on one region:

```html
<section data-density="compact"></section>
```

`setDensity('compact')` and `getDensity()` do the same from code, with an optional element as last
argument. The default, `comfortable`, is the theme's own spacing: set it on a region inside a
compact one to opt that region out. Overlays rendered inside the region follow it.
