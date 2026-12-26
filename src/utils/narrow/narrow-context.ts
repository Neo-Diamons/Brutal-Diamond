import { getContext, setContext } from 'svelte';

/** Context key under which `Card.Root`, `Tabs.Root`, `Table.Root` and `Shell.Root` share whether they are narrow. */
export const NARROW = Symbol.for('bd-narrow');

/** Whether the closest narrow-aware container is narrow. */
export type Narrow = {
	/** `true` while the container is narrower than its breakpoint token. Reactive. */
	readonly current: boolean;
};

/**
 * Shares whether the calling container is narrow with everything rendered inside it.
 *
 * @param read - Returns the current state; read each time `getNarrow` users ask for it.
 */
export function provideNarrow(read: () => boolean): void {
	setContext<Narrow>(NARROW, {
		get current() {
			return read();
		}
	});
}

/**
 * Reads whether the closest `Card.Root`, `Tabs.Root`, `Table.Root` or `Shell.Root` around the
 * calling component is narrower than its breakpoint, for content too deep for the `narrow` argument
 * of its `children` snippet. Call it while the component initialises. Outside any of them,
 * `current` is `false`.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import { getNarrow } from 'brutal-diamond';
 *
 * 	let { value }: { value: number } = $props();
 * 	const narrow = getNarrow();
 * <\/script>
 *
 * <span>{narrow.current ? `${value}%` : `${value}% complete`}</span>
 * ```
 *
 * @returns An object whose `current` follows the closest container.
 */
export function getNarrow(): Narrow {
	return getContext<Narrow | undefined>(NARROW) ?? { current: false };
}
