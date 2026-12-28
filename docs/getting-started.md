# Getting started

## Installation

```sh
npm install brutal-diamond
```

Requires `svelte@^5.56`. No font is included; the recommended one is Karla (see
[Fonts](styling.md#fonts)):

```sh
npm install @fontsource-variable/karla
```

## Usage

Import the base styles once, at your app root:

```ts
import 'brutal-diamond/styles.css';
import '@fontsource-variable/karla'; // recommended font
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

For another theme or the dark mode, import its CSS as well and name it on the root element, see
[Theming](theming.md):

```ts
import 'brutal-diamond/themes/neo-brutalism.css';
```

```html
<html data-theme="neo-brutalism"></html>
```

## Server rendering and SvelteKit

The components render on the server and need no browser-only setup. The CSS is plain CSS, so it is
part of the server-rendered page and nothing flashes unstyled.

### Styles and font

In SvelteKit, import the styles once in the root layout, `src/routes/+layout.svelte`:

```svelte
<script lang="ts">
	import 'brutal-diamond/styles.css';
	import '@fontsource-variable/karla'; // recommended font

	let { children } = $props();
</script>

{@render children()}
```

### Theme and mode without a flash

The page shows the right theme from the first paint when both are there before it: the CSS of the
theme, and the `data-theme` and `data-mode` attributes.

Import the CSS of the themes and modes the user can pick statically in the root layout, so that it is
linked in the `<head>`:

```ts
import 'brutal-diamond/themes/neo-brutalism.css';
import 'brutal-diamond/modes/dark.css';
```

#### Static and client-only apps

This covers static sites and `ssr = false`. Save the choice with `persistAppearance`, once, in the
script of the root layout:

```ts
import { browser } from '$app/env';
import { persistAppearance } from 'brutal-diamond';

if (browser) void persistAppearance({ fallback: { theme: 'neo-brutalism' } });
```

Don't move the call to `onMount`: a picker's `onMount` runs before the layout's, so `getAppearance`
would not know the saved choice yet. Without SvelteKit, call it before mounting the app.

On SvelteKit 2, import `browser` from `$app/environment` instead, here and below.

It restores the saved theme and mode, then saves every change made with `setAppearance`, `setTheme`
or `setMode`. Apply it before the first paint with this script, in the `<head>` of `src/app.html`:

```html
<script>
	try {
		const saved = JSON.parse(localStorage.getItem('bd-appearance'));
		if (saved) {
			const dark = saved.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches;
			document.documentElement.dataset.theme = saved.theme;
			document.documentElement.dataset.mode =
				saved.mode === 'system' ? (dark ? 'dark' : 'light') : saved.shown;
		}
	} catch {}
</script>
```

On a first visit, the script does nothing, so write the fallback on the `<html>` element of
`src/app.html` too:

```html
<html lang="en" data-theme="neo-brutalism"></html>
```

For a fallback theme that is dark by default, add `data-mode="dark"` there and `mode: null` to
`fallback`, so that the mode still follows the theme.

#### Server-rendered apps

With a server, store the choice in cookies, add two placeholders in `src/app.html`:

```html
<html lang="en" data-theme="%theme%" data-mode="%mode%"></html>
```

and fill them in `src/hooks.server.ts`:

```ts
import { getThemeMode, isMode, isTheme } from 'brutal-diamond';

export const handle = async ({ event, resolve }) => {
	const savedTheme = event.cookies.get('theme');
	const savedMode = event.cookies.get('mode');
	const theme = isTheme(savedTheme) ? savedTheme : 'base';
	const mode = isMode(savedMode) ? savedMode : getThemeMode(theme);

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme%', theme).replace('%mode%', mode)
	});
};
```

Pass the saved choice to the browser from `src/routes/+layout.server.ts`. `savedMode` is a mode,
`'system'`, or `null` when the user hasn't chosen one:

```ts
import { isMode, isTheme, type ModeChoice } from 'brutal-diamond';

export const load = ({ cookies }) => {
	const theme = cookies.get('theme');
	const mode = cookies.get('mode');
	const savedMode: ModeChoice = mode === 'system' || isMode(mode) ? mode : null;

	return {
		savedTheme: isTheme(theme) ? theme : undefined,
		savedMode
	};
};
```

Then restore it once with `setAppearance`, in the script of `src/routes/+layout.svelte` so that a
picker reads it when it mounts:

```svelte
<script lang="ts">
	import { untrack } from 'svelte';
	import { browser } from '$app/env';
	import { setAppearance } from 'brutal-diamond';

	let { data, children } = $props();

	if (browser) {
		untrack(() => void setAppearance({ theme: data.savedTheme, mode: data.savedMode }));
	}
</script>

{@render children()}
```

Then make the picker call `setAppearance` and write the cookies, so both sides agree.

### Browser-only behaviour

The dialog, popover, menu, select and toast components use the browser's `showModal` and
`showPopover` APIs. They call them from effects and event handlers, so server rendering is
unaffected, and they open only after hydration.

## Translate the built-in texts

Components ship in English. Call `setMessages` once to replace their texts across the app, or pass
`messages` to one component:

```svelte
<script lang="ts">
	import { InputNumber, Pagination, setMessages } from 'brutal-diamond';

	setMessages({
		pagination: { next: 'Page suivante', page: (page) => `Page ${page}` },
		spinner: { label: 'Chargement' }
	});
</script>

<Pagination pageCount={10} />
<InputNumber label="Quantité" messages={{ increase: 'Augmenter' }} />
```

The `messages` prop of a component wins over `setMessages`. Each call to `setMessages` replaces the previous one.

The texts are shared by the whole JavaScript process. On a server that renders several languages,
don't call `setMessages` per request: pass `messages` to each component instead.
