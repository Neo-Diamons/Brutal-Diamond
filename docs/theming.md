# Theming

Themes set the design (borders, shadows, type); modes set the colours. Both are applied with
`data-theme` and `data-mode` attributes on the root element.

Base and light are built into `styles.css`. Other themes and modes are separate files:

```ts
import 'brutal-diamond/themes/modern.css';
import 'brutal-diamond/themes/neo-brutalism.css';
import 'brutal-diamond/themes/outline.css';
import 'brutal-diamond/modes/dark.css';
```

Themes don't load fonts. Install the recommended one and import it at your app root:

| Theme                              | Font  | Import                       |
| ---------------------------------- | ----- | ---------------------------- |
| `base`, `neo-brutalism`, `outline` | Karla | `@fontsource-variable/karla` |
| `modern`                           | Geist | `@fontsource-variable/geist` |

```html
<html data-theme="outline" data-mode="dark"></html>
```

## Density

`data-density="compact"` tightens paddings and gaps in every theme. It is built into `styles.css`,
and works on the whole page or on one region:

```html
<section data-density="compact"></section>
```

`setDensity('compact')` and `getDensity()` do the same from code, with an optional element as last
argument. The default, `comfortable`, is the theme's own spacing: set it on a region inside a
compact one to opt that region out. Overlays rendered inside the region follow it.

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
