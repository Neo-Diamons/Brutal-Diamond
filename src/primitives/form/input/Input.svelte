<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Input`, a labelled text field. Also accepts any `<input>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Input } from 'brutal-diamond';
	 *
	 * 	let email = $state('');
	 * <\/script>
	 *
	 * <Input label="Email" type="email" placeholder="you@example.com" required bind:value={email} />
	 * <Input type="search" aria-label="Search" placeholder="Search">
	 * 	{#snippet icon()}
	 * 		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /></svg>
	 * 	{/snippet}
	 * </Input>
	 * ```
	 */
	export type InputProps = HTMLInputAttributes & {
		/** Text of the label shown above the input. */
		label?: string;
		/** Icon shown inside the field, before the text. Hidden from assistive technology. */
		icon?: Snippet;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		icon,
		id,
		required,
		value = $bindable(),
		class: className,
		...rest
	}: InputProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
</script>

<div class="field-group">
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
	{#if icon}
		<div class="control">
			<input
				id={inputId}
				class={['input', 'with-icon', className]}
				bind:value
				{required}
				{...rest}
			/>
			<span class="icon" aria-hidden="true">{@render icon()}</span>
		</div>
	{:else}
		<input id={inputId} class={['input', className]} bind:value {required} {...rest} />
	{/if}
</div>

<style>
	@layer bd.components {
		.field-group {
			display: flex;
			flex-direction: column;
			width: 100%;
			gap: var(--gap-xs);
		}

		.control {
			position: relative;
			display: flex;
			transition: transform var(--duration-press) ease;
		}

		.control:has(.input:hover:not(:disabled)),
		.control:has(.input:focus:not(:disabled)) {
			transform: translate(var(--offset-hover), var(--offset-hover));
		}

		.icon {
			position: absolute;
			inset-block: 0 var(--margin-field);
			inset-inline-start: var(--space-8);
			display: flex;
			align-items: center;
			color: var(--color-muted);
			pointer-events: none;
		}

		.icon > :global(svg) {
			width: var(--icon-size-md);
			height: var(--icon-size-md);
		}

		.input.with-icon:hover:not(:disabled),
		.input.with-icon:focus:not(:disabled) {
			transform: none;
		}

		.input.with-icon {
			padding-inline-start: calc(var(--space-8) + 1.25em + var(--gap-xs));
		}

		.input {
			width: 100%;
			margin-bottom: var(--margin-field);
			padding: var(--padding-control);

			font: var(--font-field);

			color: var(--color-ink);
			background-color: var(--bg-main);
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);

			border: var(--border-thin);
			border-radius: var(--radius);
			box-shadow: var(--shadow-flat);

			outline: var(--outline-hidden);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.input:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.input:focus:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.input[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.input[aria-invalid='true']:focus:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.input:disabled {
			background-color: var(--bg-disabled);
			color: var(--color-disabled);
			border-color: var(--color-border-disabled);
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.input::placeholder {
			color: var(--color-muted);
			font-weight: var(--font-weight-regular);
		}
	}
</style>
