<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/** Visual style of a keyboard hint. */
	export type KbdVariant = 'key' | 'plain';

	/**
	 * Props of `Kbd`, a keyboard key or shortcut. Also accepts any `<kbd>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Kbd } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <p>Press <Kbd>⌘</Kbd> + <Kbd>K</Kbd> to search.</p>
	 * <p>Save with <Kbd variant="plain">Ctrl+S</Kbd>.</p>
	 * ```
	 */
	export type KbdProps = HTMLAttributes<HTMLElement> & {
		/** `'key'` draws a key cap, `'plain'` only sets the text. Defaults to `'key'`. */
		variant?: KbdVariant;
		/** The key or shortcut, such as `⌘K` or `Ctrl+S`. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { variant = 'key', class: className, children, ...rest }: KbdProps = $props();
</script>

<kbd {...rest} data-part="kbd" class={['kbd', variant, className]}>{@render children?.()}</kbd>

<style>
	@layer bd.components {
		.kbd {
			display: inline-block;
			font: var(--font-caption);
			text-transform: none;
			white-space: nowrap;
		}

		.key {
			display: inline-grid;
			place-items: center;
			box-sizing: border-box;
			block-size: 1.6em;
			min-inline-size: 1.6em;
			padding-inline: var(--space-1);
			font: var(--font-weight-bold) 0.8em / 1 var(--font-family);
			vertical-align: baseline;
			background-color: var(--kbd-bg);
			color: var(--kbd-fg);
			border: var(--kbd-border);
			border-radius: var(--kbd-radius, var(--radius));
			box-shadow: var(--kbd-shadow);
		}
	}
</style>
