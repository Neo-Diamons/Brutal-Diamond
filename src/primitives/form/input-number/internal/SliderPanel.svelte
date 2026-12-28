<script lang="ts">
	import { resolveMessages, type InputNumberMessages } from '#lib/utils/i18n/messages.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	import { Slider } from '#lib/primitives/form/slider';
	import { floating } from '#lib/utils/overlay/floating.svelte';

	let {
		open = $bindable(false),
		id,
		anchor,
		anchorName,
		label,
		messages,
		invalid,
		min,
		max,
		step,
		value,
		onpick
	}: {
		/** Whether the panel is shown. Bindable. */
		open?: boolean;
		/** DOM id of the panel. */
		id: string;
		/** Element the panel is placed against. */
		anchor: () => HTMLElement | null;
		/** CSS anchor name of that element. */
		anchorName: string;
		/** Label of the number field. */
		label?: string;
		/** Texts of the field. */
		messages?: Partial<InputNumberMessages>;
		/** Marks the slider as invalid. */
		invalid: HTMLInputAttributes['aria-invalid'];
		/** Lowest value of the slider. */
		min?: number;
		/** Highest value of the slider. */
		max?: number;
		/** Step of the slider. */
		step: HTMLInputAttributes['step'];
		/** Current number. */
		value?: number;
		/** Called with the number picked while the slider moves. */
		onpick: (picked: number) => void;
	} = $props();

	const text = $derived(
		resolveMessages<Pick<InputNumberMessages, 'sliderPanel' | 'sliderValue'>>(
			'inputNumber',
			{
				sliderPanel: (field) => (field ? `${field} slider` : 'Slider'),
				sliderValue: (field) => (field ? `${field} value` : 'Value')
			},
			messages
		)
	);
</script>

<div
	{@attach floating({
		open: () => open,
		anchor,
		onchange: (isOpen) => (open = isOpen)
	})}
	{id}
	class="panel"
	style:position-anchor={anchorName}
	popover="auto"
	role="dialog"
	aria-label={text.sliderPanel(label)}
>
	<Slider
		aria-label={text.sliderValue(label)}
		aria-invalid={invalid}
		{min}
		{max}
		{step}
		{value}
		oninput={(event: Event & { currentTarget: HTMLInputElement }) =>
			onpick(Number(event.currentTarget.value))}
	/>
</div>

<style>
	@layer bd.components {
		.panel {
			inset: auto;
			position-area: bottom;
			position-try-fallbacks: flip-block;
			width: anchor-size(width);
			margin: 0;
			margin-block: calc(var(--gap-xs) + var(--shadow-offset) * 2);
			padding: var(--padding-control);
			--margin-field: 0;
			background-color: var(--bg-main);
			color: var(--color-on-surface);
			border: var(--border-thin);
			border-radius: var(--radius);
			box-shadow: var(--shadow-flat);
			transform-origin: top center;
			--bd-panel-scale-x: 1;
			--bd-panel-scale-y: 0.94;
		}

		.panel:popover-open {
			transition:
				opacity var(--duration-overlay) ease,
				transform var(--duration-overlay) var(--ease-pop);

			@starting-style {
				opacity: 0;
				transform: scale(var(--bd-panel-scale-x), var(--bd-panel-scale-y));
			}
		}
	}
</style>
