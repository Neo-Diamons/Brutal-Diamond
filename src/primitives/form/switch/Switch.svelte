<script lang="ts" module>
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `Switch`, a labelled on/off toggle whose change applies right away. Also accepts any
	 * `<input>` attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Switch } from 'brutal-diamond';
	 *
	 * 	let notifications = $state(true);
	 * <\/script>
	 *
	 * <Switch label="Notifications" bind:checked={notifications} />
	 * ```
	 */
	export type SwitchProps = Omit<HTMLInputAttributes, 'type' | 'role'> & {
		/** Text shown next to the switch. */
		label?: string;
	};
</script>

<script lang="ts">
	import { Label } from '#lib/primitives/typography';

	let {
		label,
		id,
		required,
		checked = $bindable(),
		class: className,
		...rest
	}: SwitchProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
</script>

<div class="field">
	<input
		id={inputId}
		type="checkbox"
		role="switch"
		data-part="switch"
		class={['track', className]}
		bind:checked
		aria-checked={checked ?? false}
		{required}
		{...rest}
	/>
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
</div>

<style>
	@layer bd.components {
		.field {
			display: inline-flex;
			align-items: center;
			gap: var(--gap-sm);
			margin-bottom: var(--margin-field);
		}

		.field :global(label) {
			text-box: trim-both cap alphabetic;
			cursor: pointer;
		}

		.track {
			--bd-switch-thumb-size: calc(
				var(--switch-height, var(--checkbox-size)) - 2 * var(--border-width-md) - 2 *
					var(--switch-thumb-inset, var(--space-1))
			);

			appearance: none;
			position: relative;
			flex: none;
			width: var(--switch-width);
			height: var(--switch-height, var(--checkbox-size));
			margin: 0;

			color: var(--color-on-surface);
			background-color: var(--switch-bg, var(--bg-main));

			border: var(--switch-border, var(--border-md));
			border-radius: var(--switch-radius, var(--radius));
			box-shadow: var(--shadow-control);

			cursor: pointer;
			transition:
				transform var(--duration-press) ease,
				box-shadow var(--duration-press) ease,
				background-color var(--duration-state) ease;
		}

		.track::after {
			content: '';
			position: absolute;
			top: var(--switch-thumb-inset, var(--space-1));
			inset-inline-start: var(--switch-thumb-inset, var(--space-1));
			width: var(--bd-switch-thumb-size);
			height: var(--bd-switch-thumb-size);
			background-color: var(--switch-thumb-bg);
			border-radius: var(--switch-thumb-radius, 0);
			transition: inset-inline-start var(--duration-state) var(--ease-pop);
		}

		.track[aria-checked='true'] {
			color: var(--color-on-primary, var(--color-on-accent));
			background-color: var(--bg-primary);
		}

		.track[aria-checked='true']::after {
			inset-inline-start: calc(
				100% - var(--bd-switch-thumb-size) - var(--switch-thumb-inset, var(--space-1))
			);
		}

		.track:hover:not(:disabled) {
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-hover);
		}

		.track:focus-visible:not(:disabled, [aria-invalid='true']) {
			border-color: var(--color-border-focus, var(--color-line));
		}
		.track:focus-visible:not(:disabled) {
			outline: var(--outline-hidden);
			transform: translate(var(--offset-hover), var(--offset-hover));
			box-shadow: var(--shadow-focus);
		}

		.track:active:not(:disabled) {
			transform: translate(var(--offset-press-sm), var(--offset-press-sm));
			box-shadow: var(--shadow-pressed);
		}

		.track[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
		}

		.track[aria-invalid='true']:focus-visible:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.track:disabled {
			opacity: var(--disabled-opacity, 1);
			--switch-thumb-bg: currentColor;
			color: var(--switch-disabled-fg, var(--color-disabled));
			background-color: var(--switch-disabled-bg, var(--bg-disabled));
			border-color: var(--switch-disabled-border-color, var(--color-border-disabled));
			box-shadow: var(--shadow-none);
			cursor: not-allowed;
		}

		.track[aria-checked='true']:disabled {
			background-color: var(--switch-disabled-checked-bg, var(--bg-disabled));
		}
	}
</style>
