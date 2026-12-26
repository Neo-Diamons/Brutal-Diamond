<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';

	/** Direction of a separator line. */
	export type SeparatorOrientation = 'horizontal' | 'vertical';

	/**
	 * Props of `Separator`, a line that divides content. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { P, Separator } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <P>Profile</P>
	 * <Separator />
	 * <P>Settings</P>
	 *
	 * <div style="display: flex; gap: 1rem">
	 * 	<span>Docs</span>
	 * 	<Separator orientation="vertical" decorative />
	 * 	<span>Blog</span>
	 * </div>
	 * ```
	 */
	export type SeparatorProps = HTMLAttributes<HTMLDivElement> & {
		/**
		 * Direction of the line. A vertical separator stretches to the height of its flex or grid parent.
		 * Defaults to `'horizontal'`.
		 */
		orientation?: SeparatorOrientation;
		/** Hides the separator from assistive technology when it is only visual. Defaults to `false`. */
		decorative?: boolean;
	};
</script>

<script lang="ts">
	let {
		orientation = 'horizontal',
		decorative = false,
		class: className,
		...rest
	}: SeparatorProps = $props();
</script>

<div
	data-part="separator"
	class={['separator', orientation, className]}
	role={decorative ? 'none' : 'separator'}
	aria-orientation={decorative ? undefined : orientation}
	{...rest}
></div>

<style>
	@layer bd.components {
		.separator {
			flex-shrink: 0;
			border: 0;
			margin: var(--separator-margin);
		}

		.horizontal {
			width: 100%;
			border-block-start: var(--separator-border);
		}

		.vertical {
			align-self: stretch;
			min-height: 1em;
			border-inline-start: var(--separator-border);
		}
	}
</style>
