<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	/**
	 * Props of `NavList.Group`, a bordered box of `NavList.Item`s with an optional title above and
	 * note below. Also accepts any `<div>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { NavList } from 'brutal-diamond';
	 * <\/script>
	 *
	 * <NavList.Root label="Settings">
	 * 	<NavList.Group title="Privacy" footer="Applies to this device only.">
	 * 		<NavList.Item href="/permissions">Permissions</NavList.Item>
	 * 	</NavList.Group>
	 * </NavList.Root>
	 * ```
	 */
	export type NavListGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		/** Title shown above the box, which also names the list of items. */
		title?: string;
		/** Note shown under the box, which also describes the list of items. */
		footer?: string;
		/** The `NavList.Item`s. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	let { title, footer, class: className, children, ...rest }: NavListGroupProps = $props();

	const id = $props.id();
	const titleId = `bd-nav-list-title-${id}`;
	const footerId = `bd-nav-list-footer-${id}`;
</script>

<div class={['group', className]} {...rest}>
	{#if title}
		<div id={titleId} class="title">{title}</div>
	{/if}
	<ul
		role="list"
		class="items"
		aria-labelledby={title ? titleId : undefined}
		aria-describedby={footer ? footerId : undefined}
	>
		{@render children?.()}
	</ul>
	{#if footer}
		<div id={footerId} class="footer">{footer}</div>
	{/if}
</div>

<style>
	@layer bd.components {
		.group {
			display: flex;
			flex-direction: column;
			min-width: 0;
			gap: var(--gap-sm);
		}

		.title {
			color: var(--color-ink);
			font: var(--font-label);
			letter-spacing: var(--tracking-wide);
			text-transform: var(--text-transform);
		}

		.items {
			display: flex;
			flex-direction: column;
			overflow: clip;
			margin: 0;
			padding: 0;
			list-style: none;

			background: var(--nav-list-bg);
			--color-ink: var(--color-on-surface);
			--color-muted: var(--color-on-surface-muted);
			color: var(--color-ink);

			border: var(--nav-list-border);
			border-radius: var(--nav-list-radius, var(--radius));
			box-shadow: var(--nav-list-shadow);
		}

		.items > :global(li + li) {
			border-block-start: var(--nav-list-divider);
		}

		.footer {
			color: var(--color-muted);
			font: var(--font-body);
			font-size: var(--font-size-xs);
		}
	}
</style>
