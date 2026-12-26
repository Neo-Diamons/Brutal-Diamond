<script lang="ts" module>
	import type { InputMessages } from '#lib/utils/i18n/messages.svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Input`, a labelled text field. Also accepts any `<input>` attribute, `disabled`
	 * included.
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
	 * <Input label="Password" type="password" revealable autocomplete="current-password" />
	 * ```
	 */
	export type InputProps = HTMLInputAttributes & {
		/** Text of the label shown above the input. */
		label?: string;
		/** Icon shown inside the field, before the text. Hidden from assistive technology. */
		icon?: Snippet;
		/** Adds a button at the end of the field that shows or hides the text. Only used with `type="password"`. Defaults to `false`. */
		revealable?: boolean;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<InputMessages>;
	};
</script>

<script lang="ts">
	import { resolveMessages } from '#lib/utils/i18n/messages.svelte';
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		icon,
		revealable = false,
		messages,
		id,
		type,
		disabled,
		required,
		value = $bindable(),
		class: className,
		...rest
	}: InputProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
	const hasToggle = $derived(revealable && type === 'password');
	const text = $derived(
		resolveMessages<InputMessages>('input', { showPassword: 'Show password' }, messages)
	);
	let revealed = $state(false);
	const attributes = $derived(
		type === undefined ? rest : { ...rest, type: hasToggle && revealed ? 'text' : type }
	);
</script>

{#snippet field()}
	<input
		id={inputId}
		data-part="field"
		class={['input', icon && 'with-icon', hasToggle && 'with-toggle', className]}
		bind:value
		{required}
		{disabled}
		{...attributes}
	/>
{/snippet}

<div class="field-group">
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
	{#if icon || hasToggle}
		<div class="control">
			{@render field()}
			{#if icon}
				<span class="icon" aria-hidden="true">{@render icon()}</span>
			{/if}
			{#if hasToggle}
				<button
					type="button"
					class="toggle"
					aria-label={text.showPassword}
					aria-pressed={revealed}
					{disabled}
					onclick={() => (revealed = !revealed)}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
						<circle cx="12" cy="12" r="3" />
						{#if revealed}
							<path d="M4 4l16 16" />
						{/if}
					</svg>
				</button>
			{/if}
		</div>
	{:else}
		{@render field()}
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
		.control:has(.input:focus:not(:disabled)),
		.control:has(.toggle:hover:not(:disabled)) {
			transform: translate(var(--offset-hover), var(--offset-hover));
		}

		.control:has(.toggle:hover:not(:disabled)) .input:not(:focus) {
			box-shadow: var(--shadow-hover);
		}

		.icon {
			position: absolute;
			inset-block: 0 var(--margin-field);
			inset-inline-start: calc(var(--input-icon-inset) + var(--border-width-thin));
			display: flex;
			align-items: center;
			font: var(--font-field);
			color: var(--color-on-surface-muted);
			pointer-events: none;
		}

		.icon > :global(svg) {
			width: var(--icon-size-md);
			height: var(--icon-size-md);
		}

		.toggle {
			position: absolute;
			inset-block: 0 var(--margin-field);
			inset-inline-end: calc(var(--input-icon-inset) + var(--border-width-thin));
			display: flex;
			align-items: center;
			padding: 0;
			font: var(--font-field);
			color: var(--color-on-surface-muted);
			background: none;
			border: 0;
			border-radius: var(--radius);
			outline: var(--outline-hidden);
			cursor: pointer;
		}

		.toggle:hover:not(:disabled),
		.toggle[aria-pressed='true']:not(:disabled) {
			color: var(--color-on-surface);
		}

		.toggle:focus-visible {
			box-shadow: var(--shadow-focus);
		}

		.toggle:disabled {
			color: var(--color-disabled);
			cursor: not-allowed;
		}

		.toggle > svg {
			width: var(--icon-size-md);
			height: var(--icon-size-md);
			fill: none;
			stroke: currentcolor;
			stroke-width: 2;
			stroke-linecap: round;
			stroke-linejoin: round;
		}

		.input.with-icon:hover:not(:disabled),
		.input.with-icon:focus:not(:disabled),
		.input.with-toggle:hover:not(:disabled),
		.input.with-toggle:focus:not(:disabled) {
			transform: none;
		}

		.input.with-icon {
			padding-inline-start: calc(var(--input-icon-inset) + var(--icon-size-md) + var(--gap-sm));
		}

		.input.with-toggle {
			padding-inline-end: calc(var(--input-icon-inset) + var(--icon-size-md) + var(--gap-sm));
		}

		.input {
			width: 100%;
			margin-bottom: var(--margin-field);
			padding: var(--padding-control);

			font: var(--font-field);

			color: var(--color-ink);
			background-color: var(--field-bg, var(--bg-main));
			--color-ink: var(--color-on-surface);
			--color-ink-inverse: var(--color-on-surface-inverse);
			--color-muted: var(--color-on-surface-muted);

			border: var(--field-border, var(--border-thin));
			border-radius: var(--field-radius, var(--radius));
			box-shadow: var(--field-shadow, var(--shadow-flat));

			outline: var(--outline-hidden);
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease;
		}

		.input:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.input:focus:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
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
			opacity: var(--disabled-opacity, 1);
			background-color: var(--field-disabled-bg, var(--bg-disabled));
			color: var(--field-disabled-fg, var(--color-disabled));
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.input::placeholder {
			color: var(--color-muted);
			font-weight: var(--font-weight-regular);
		}
	}
</style>
