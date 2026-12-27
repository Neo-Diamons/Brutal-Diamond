<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLDetailsAttributes } from 'svelte/elements';

	/** Heading level of an item title. */
	export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

	/**
	 * Props of `Accordion.Item`, one collapsible section. Also accepts any `<details>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Accordion, Badge } from 'brutal-diamond';
	 *
	 * 	let open = $state(false);
	 * <\/script>
	 *
	 * <Accordion.Root>
	 * 	<Accordion.Item title="Payment" bind:open>
	 * 		{#snippet aside()}<Badge variant="destructive">FAILED</Badge>{/snippet}
	 * 		Card declined.
	 * 	</Accordion.Item>
	 * </Accordion.Root>
	 * ```
	 */
	export type AccordionItemProps = Omit<HTMLDetailsAttributes, 'open' | 'title'> & {
		/** Header, always visible. A string, or a snippet for rich content such as an icon. */
		title: string | Snippet;
		/** Whether the item is expanded. Bindable. Defaults to `false`. */
		open?: boolean;
		/** Renders the title as a heading of this level, so it shows up in the page outline. */
		level?: AccordionHeadingLevel;
		/** Prevents the item from opening or closing. Defaults to `false`. */
		disabled?: boolean;
		/** Extra content on the right of the header, such as a `Badge` with a status. */
		aside?: Snippet;
		/** Content revealed when the item is open. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { getAccordionContext } from './context';

	let {
		title,
		open = $bindable(false),
		level,
		disabled = false,
		aside,
		class: className,
		children,
		...rest
	}: AccordionItemProps = $props();

	const accordion = getAccordionContext();

	/** A disabled item keeps the state it had when disabled, whatever tries to toggle it. */
	let locked: boolean | undefined;

	$effect(() => {
		if (!disabled) {
			locked = undefined;
			return;
		}
		locked ??= untrack(() => open);
		if (open !== locked) open = locked;
	});
</script>

{#snippet label()}
	{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
{/snippet}

<details
	{...rest}
	data-part="accordion-item"
	class={['item', className]}
	name={accordion ? accordion.name : rest.name}
	bind:open
>
	<summary
		aria-disabled={disabled || undefined}
		tabindex={disabled ? -1 : undefined}
		onclick={(event) => disabled && event.preventDefault()}
	>
		{#if level}
			<svelte:element this={`h${level}`} class="title">{@render label()}</svelte:element>
		{:else}
			<span class="title">{@render label()}</span>
		{/if}
		{#if aside}<span class="aside">{@render aside()}</span>{/if}
		<span class="chevron" aria-hidden="true"></span>
	</summary>
	<div class="panel" inert={disabled || undefined}>
		{@render children?.()}
	</div>
</details>

<style>
	@layer bd.components {
		.item {
			background-color: var(--accordion-bg, var(--bg-main));
			color: var(--color-on-surface);
			border: var(--accordion-border);
			border-block-end: var(--accordion-border-block-end, var(--accordion-border));
			border-radius: var(--accordion-radius, var(--radius));
			box-shadow: var(--accordion-shadow);
			interpolate-size: allow-keywords;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		@supports (interpolate-size: allow-keywords) {
			@media (prefers-reduced-motion: no-preference) {
				.item::details-content {
					block-size: 0;
					overflow: clip;
					transition:
						block-size var(--accordion-duration) ease,
						content-visibility var(--accordion-duration) allow-discrete;
				}

				.item[open]::details-content {
					block-size: auto;
				}
			}
		}

		summary {
			display: flex;
			align-items: center;
			gap: var(--gap-sm);
			padding: var(--accordion-summary-padding, var(--padding-action));
			font: var(--font-action);
			cursor: pointer;
			list-style: none;
			transition: background-color var(--duration-state) ease;
		}

		summary::-webkit-details-marker {
			display: none;
		}

		summary:focus-visible {
			outline: var(--outline-hidden);
		}

		.item:not(:has(> summary[aria-disabled='true'])) > summary:hover {
			background-color: var(--accordion-hover-bg);
		}

		.item:not(:has(> summary[aria-disabled='true'])) > summary:hover .title {
			text-decoration: var(--accordion-hover-decoration, none);
		}

		.item:not(:has(> summary[aria-disabled='true'])):has(> summary:hover) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--accordion-hover-shadow, var(--shadow-hover));
		}

		.item:not(:has(> summary[aria-disabled='true'])):has(> summary:focus-visible) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.item:not(:has(> summary[aria-disabled='true'])):has(> summary:active) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--accordion-pressed-shadow, var(--shadow-pressed));
		}

		.item:has(> summary[aria-disabled='true']) {
			opacity: var(--disabled-opacity, 1);
			background-color: var(--accordion-disabled-bg, var(--bg-disabled));
			color: var(--color-disabled);
			border-color: var(--accordion-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
		}

		.item > summary[aria-disabled='true'] {
			cursor: not-allowed;
		}

		.title {
			flex: 1;
			margin: 0;
			font: inherit;
		}

		.aside {
			display: flex;
			align-items: center;
			gap: var(--gap-xs);
			block-size: var(--accordion-aside-height);
		}

		.chevron {
			width: var(--accordion-chevron-size);
			height: var(--accordion-chevron-size);
			margin-inline: calc(var(--accordion-chevron-size) * 0.21);
			/* stylelint-disable-next-line property-disallowed-list -- rotated corner, must not flip in rtl */
			border-right: var(--border-md);
			border-bottom: var(--border-md);
			border-color: var(--accordion-chevron-color, var(--color-line));
			transform: rotate(45deg);
			transition: transform var(--duration-state) var(--ease-pop);
		}

		.item[open] > summary .chevron {
			transform: rotate(-135deg);
		}

		.panel {
			padding: var(--accordion-panel-padding, var(--padding-item));
			border-top: var(--accordion-panel-border, var(--accordion-border));
		}
	}
</style>
