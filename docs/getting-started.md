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

`setTheme`, `setMode` and `followSystemMode` read `document` or `window`, so call them in the
browser only (in `onMount`, an `$effect` or an event handler), never while rendering on the server.
They also load a theme's CSS on demand, so the first paint would still use the default theme.

To render a theme and mode from the first byte, set the attributes in `src/app.html` and import the
CSS statically in the root layout:

```html
<html lang="en" data-theme="outline" data-mode="dark"></html>
```

```ts
import 'brutal-diamond/themes/outline.css';
import 'brutal-diamond/modes/dark.css';
```

To let the user choose, store the choice in a cookie and set the attributes from it in
`transformPageChunk` in `src/hooks.server.ts`:

```ts
export const handle = async ({ event, resolve }) => {
	const theme = event.cookies.get('theme') ?? 'base';
	const mode = event.cookies.get('mode') ?? 'light';

	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('<html', `<html data-theme="${theme}" data-mode="${mode}"`)
	});
};
```

Validate cookie values with `isTheme` and `isMode` before using them, because they come from the
request. Then make the picker call `setTheme` and `setMode` and write the cookies, so both sides
agree.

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
