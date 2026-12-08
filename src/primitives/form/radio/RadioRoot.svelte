<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLFieldsetAttributes } from 'svelte/elements';

	/**
	 * Props of `Radio.Root`, a labelled group of exclusive choices. Also accepts any `<fieldset>`
	 * attribute.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { Radio } from 'brutal-diamond';
	 *
	 * 	let plan = $state('free');
	 * <\/script>
	 *
	 * <Radio.Root label="Plan" name="plan" required bind:value={plan}>
	 * 	<Radio.Item value="free" label="Free" />
	 * 	<Radio.Item value="pro" label="Pro" />
	 * 	<Radio.Item value="team" label="Team" disabled />
	 * </Radio.Root>
	 * ```
	 */
	export type RadioRootProps = Omit<HTMLFieldsetAttributes, 'children' | 'onchange'> & {
		/** Caption of the group, announced before each option. */
		label?: string;
		/** Name under which the value is submitted with a form. Generated when omitted. */
		name?: string;
		/** Value of the selected item. Bindable. */
		value?: string;
		/** Marks the group and its label as required. Defaults to `false`. */
		required?: boolean;
		/** Prevents choosing any item. Defaults to `false`. */
		disabled?: boolean;
		/** Called after the user selects a different item. */
		onchange?: (value: string) => void;
		/** The `Radio.Item` parts of the group. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { setContext } from 'svelte';
	import { RADIO, type RadioContext } from './context';

	let {
		label,
		name,
		value = $bindable(),
		required = false,
		disabled = false,
		onchange,
		class: className,
		children,
		...rest
	}: RadioRootProps = $props();

	const generatedName = $props.id();

	setContext<RadioContext>(RADIO, {
		get value() {
			return value;
		},
		get name() {
			return name?.trim() || generatedName;
		},
		get disabled() {
			return disabled;
		},
		get required() {
			return required;
		},
		select(next) {
			if (next === value) return;
			value = next;
			onchange?.(next);
		}
	});
</script>

<fieldset class={['group', className]} {disabled} {...rest}>
	{#if label}
		<legend>
			{#if required}
				<span class="required" aria-hidden="true">*</span>
			{/if}
			{label}
		</legend>
	{/if}
	{@render children?.()}
</fieldset>

<style>
	@layer bd.components {
		.group {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--gap-sm);
			min-width: 0;
			margin: 0;
			padding: 0;
			border: 0;
		}

		legend {
			padding: 0;
			margin-bottom: var(--gap-xs);
			font: var(--font-label);
			letter-spacing: var(--tracking-wide);
			text-transform: var(--text-transform);
			color: var(--color-ink);
		}

		.required {
			color: var(--color-required);
			font-size: 1.5em;
			line-height: 0;
			vertical-align: middle;
		}
	}
</style>
