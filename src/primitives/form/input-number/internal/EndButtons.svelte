<script lang="ts">
	import { canStep } from '#lib/primitives/form/input-number/number';
	import { resolveMessages, type InputNumberMessages } from '#lib/utils/messages.svelte';

	let {
		width = $bindable(0),
		slider,
		open,
		panelId,
		locked,
		value,
		bounds,
		messages,
		onstep
	}: {
		/** Width taken at the end of the field. Bindable. */
		width?: number;
		/** Shows the button opening the slider instead of the stepper. */
		slider: boolean;
		/** Whether the slider is shown. */
		open: boolean;
		/** DOM id of the slider panel. */
		panelId: string;
		/** Prevents opening the slider. */
		locked: boolean;
		/** Current number. */
		value: number | null;
		/** Lowest and highest number accepted. */
		bounds: { min?: number; max?: number };
		/** Texts of the field. */
		messages?: Partial<InputNumberMessages>;
		/** Called to move the number one step. */
		onstep: (direction: 1 | -1) => void;
	} = $props();

	const text = $derived(
		resolveMessages<Pick<InputNumberMessages, 'increase' | 'decrease' | 'showSlider'>>(
			'inputNumber',
			{ increase: 'Increase', decrease: 'Decrease', showSlider: 'Show slider' },
			messages
		)
	);
	const canDecrease = $derived(!locked && canStep(value, -1, bounds));
	const canIncrease = $derived(!locked && canStep(value, 1, bounds));

	/** Stops a press on a button from taking the focus, and so the editing state, away from the field. */
	function keepFocus(event: MouseEvent): void {
		event.preventDefault();
	}
</script>

{#if slider}
	<span class="stepper" bind:offsetWidth={width}>
		<button
			type="button"
			class="step"
			aria-label={text.showSlider}
			aria-expanded={open}
			aria-controls={panelId}
			popovertarget={panelId}
			disabled={locked}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M4 8h16M4 16h16" />
				<path d="M9 5v6M15 13v6" />
			</svg>
		</button>
	</span>
{:else}
	<span class="stepper" bind:offsetWidth={width}>
		<button
			type="button"
			class="step"
			tabindex="-1"
			aria-label={text.increase}
			disabled={!canIncrease}
			onmousedown={keepFocus}
			onclick={() => onstep(1)}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
		</button>
		<button
			type="button"
			class="step"
			tabindex="-1"
			aria-label={text.decrease}
			disabled={!canDecrease}
			onmousedown={keepFocus}
			onclick={() => onstep(-1)}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
		</button>
	</span>
{/if}

<style>
	@layer bd.components {
		.stepper {
			position: absolute;
			inset-block: 0;
			inset-inline-end: 0;
			display: flex;
			flex-direction: column;
			width: calc(var(--input-number-stepper-width) + var(--border-width-thin) * 2);
			border: var(--border-thin);
			border-start-end-radius: var(--field-radius, var(--radius));
			border-end-end-radius: var(--field-radius, var(--radius));
		}

		.step {
			display: flex;
			flex: 1;
			align-items: center;
			justify-content: center;
			padding: 0;
			color: var(--color-on-surface);
			background: none;
			border: 0;
			cursor: pointer;
			transition:
				color var(--duration-press) ease,
				background-color var(--duration-press) ease;
		}

		.step:first-child {
			border-start-end-radius: inherit;
		}

		.step:last-child {
			border-end-end-radius: inherit;
		}

		.step:hover:not(:disabled) {
			color: var(--input-number-stepper-hover-fg);
			background-color: var(--input-number-stepper-hover-bg);
		}

		.step:active:not(:disabled) {
			background-color: var(--input-number-stepper-active-bg);
		}

		.step:disabled {
			color: var(--color-disabled);
			cursor: not-allowed;
		}

		.step > svg {
			width: var(--icon-size-md);
			height: var(--icon-size-md);
			fill: none;
			stroke: currentColor;
			stroke-width: 3.5;
			stroke-linecap: square;
			stroke-linejoin: miter;
		}
	}
</style>
