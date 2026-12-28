<script lang="ts" module>
	import type { InputNumberMessages } from '#lib/utils/i18n/messages.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	/**
	 * Props of `InputNumber`, a labelled number field that only accepts digits, formats them for its
	 * locale and can show a symbol at its end. Also accepts any `<input>` attribute except `type`.
	 *
	 * @example
	 * ```svelte
	 * <script lang="ts">
	 * 	import { InputNumber } from 'brutal-diamond';
	 *
	 * 	let price = $state<number | null>(1234.5);
	 * <\/script>
	 *
	 * <InputNumber label="Price" suffix="€" min={0} step={0.01} bind:value={price} />
	 * <InputNumber label="Weight" suffix="kg" min={0} decimals={1} />
	 * <InputNumber label="Seats" stepper={false} />
	 * <InputNumber label="Volume" suffix="%" slider min={0} max={100} />
	 * <InputNumber label="Prix" locale="fr-FR" decimals={2} value={1234.5} />
	 * <InputNumber
	 * 	label="Budget"
	 * 	locale="en-US"
	 * 	decimals={2}
	 * 	formatOptions={{ style: 'currency', currency: 'USD' }}
	 * />
	 * <InputNumber label="Year" formatOptions={{ useGrouping: false }} />
	 * ```
	 */
	export type InputNumberProps = Omit<HTMLInputAttributes, 'type' | 'value'> & {
		/** Text of the label shown above the input. */
		label?: string;
		/** Symbol or unit shown at the end of the field, such as `€`, `%` or `kg`; read out as part of the field's description. */
		suffix?: string;
		/** Current number, or `null` while the field is empty. */
		value?: number | null;
		/** Shows buttons to increase and decrease the number, which follow `min`, `max` and `step`; a step of `'any'` moves by 1. Defaults to `true`; always hidden with `slider`. */
		stepper?: boolean;
		/** Replaces the buttons with one that opens a dropdown holding a slider to pick the number by dragging; it spans `min` to `max`, which default to 0 and 100. Defaults to `false`. */
		slider?: boolean;
		/** BCP 47 locale that decides the decimal separator and the grouping, such as `'fr-FR'`. Defaults to the locale set with `setLocale`, then to the browser's. */
		locale?: string;
		/** Number of digits kept after the decimal separator. Kept between `0` and `100` and rounded down. Defaults to the digits of `step`, so `0` for a step of `1` and `2` for `0.01`. */
		decimals?: number;
		/** `Intl.NumberFormat` options that override how the number is shown when the field is not focused, such as `{ style: 'currency', currency: 'EUR' }`; `{ useGrouping: false }` also turns off the grouping while typing. */
		formatOptions?: Intl.NumberFormatOptions;
		/** Texts of the component, to translate or reword. */
		messages?: Partial<InputNumberMessages>;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';

	import { Label } from '#lib/primitives/typography';
	import { getLocale } from '#lib/utils/i18n/locale.svelte';
	import { editBeforeInput, editingFormat, editInput, readText, typingText } from './editing';
	import EndButtons from './internal/EndButtons.svelte';
	import FieldSuffix from './internal/FieldSuffix.svelte';
	import SliderPanel from './internal/SliderPanel.svelte';
	import { clamp, formatNumber, resolveDecimals, stepByArrow, stepNumber } from './number';

	let {
		label,
		suffix,
		stepper = true,
		slider = false,
		locale: localeProp,
		decimals,
		formatOptions,
		messages,
		id,
		required,
		min,
		max,
		step = 1,
		disabled,
		readonly,
		name,
		value = $bindable(null),
		'aria-describedby': describedBy,
		'aria-invalid': invalid,
		onfocus,
		onblur,
		onkeydown,
		onbeforeinput,
		oninput,
		class: className,
		...rest
	}: InputNumberProps = $props();

	const generatedId = $props.id();
	const inputId = $derived(id?.trim() || generatedId);
	const sliderId = $derived(`${inputId}-slider`);
	const anchorName = $derived(`--bd-input-number-${inputId}`);
	const suffixId = $derived(`${inputId}-suffix`);
	const describedByIds = $derived(
		[describedBy, suffix ? suffixId : undefined].filter(Boolean).join(' ') || undefined
	);

	const hasStepper = $derived(stepper && !slider);
	const hasEnd = $derived(hasStepper || slider);
	const minValue = $derived(min === undefined || min === '' ? undefined : Number(min));
	const maxValue = $derived(max === undefined || max === '' ? undefined : Number(max));
	const stepSize = $derived(step === 'any' || Number(step) <= 0 ? 1 : Number(step));
	const maxDecimals = $derived(resolveDecimals(decimals, step));
	const locale = $derived(localeProp ?? getLocale());
	const format = $derived(
		editingFormat({
			locale,
			decimals: maxDecimals,
			min: minValue,
			grouping: formatOptions?.useGrouping
		})
	);

	/**
	 * Writes a number as it is shown when the field is not focused.
	 *
	 * @param current - Number to write.
	 */
	function display(current: number): string {
		return formatNumber(current, { locale, decimals: maxDecimals, intl: formatOptions });
	}

	let input = $state<HTMLInputElement>();
	let isFocused = $state(false);
	let text = $state('');
	let suffixWidth = $state(0);
	let stepperWidth = $state(0);
	let sliderOpen = $state(false);

	const isLocked = $derived(!!disabled || !!readonly);
	const readableValue = $derived(value === null ? undefined : display(value));

	$effect(() => {
		const current = value;
		const written = untrack(() => readText(text, format));
		if (written === current) return;

		const editing = untrack(() => isFocused);
		text = current === null ? '' : editing ? typingText(current, format) : display(current);
	});

	$effect(() => {
		if (isFocused) return;
		text = value === null ? '' : display(value);
	});

	/**
	 * Replaces the text of the field and publishes the number it holds.
	 *
	 * @param next - New text of the field.
	 */
	function setText(next: string): void {
		text = next;
		value = readText(next, format);
	}

	function handleBeforeInput(event: InputEvent & { currentTarget: HTMLInputElement }): void {
		onbeforeinput?.(event);
		if (!event.defaultPrevented) editBeforeInput(event, format, setText);
	}

	function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
		oninput?.(event);
		editInput(event.currentTarget, text, format, setText);
	}

	function handleFocus(event: FocusEvent & { currentTarget: HTMLInputElement }): void {
		onfocus?.(event);

		isFocused = true;
		if (value !== null) text = typingText(value, format);
	}

	function handleBlur(event: FocusEvent & { currentTarget: HTMLInputElement }): void {
		onblur?.(event);

		isFocused = false;
		if (value === null) {
			text = '';
			return;
		}
		value = clamp(value, minValue, maxValue);
		text = display(value);
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		onkeydown?.(event);
		if (!event.defaultPrevented && !isLocked) stepByArrow(event, stepBy);
	}

	/**
	 * Moves the number one step in a direction, inside its bounds.
	 *
	 * @param direction - `1` to increase, `-1` to decrease.
	 */
	function stepBy(direction: 1 | -1): void {
		value = stepNumber(value, direction, { step: stepSize, min: minValue, max: maxValue });
		text = typingText(value, format);
	}

	/**
	 * Steps from a button and keeps the focus in the field.
	 *
	 * @param direction - `1` to increase, `-1` to decrease.
	 */
	function stepFromButton(direction: 1 | -1): void {
		input?.focus();
		stepBy(direction);
	}
</script>

<div class="field-group">
	{#if label}
		<Label for={inputId} required={!!required}>{label}</Label>
	{/if}
	<div
		class="control"
		style:--bd-suffix-width={suffix ? `${suffixWidth}px` : undefined}
		style:--bd-stepper-width={hasEnd ? `${stepperWidth}px` : undefined}
	>
		<div class="surface" style:anchor-name={slider ? anchorName : undefined}>
			<input
				bind:this={input}
				id={inputId}
				type="text"
				role="spinbutton"
				inputmode={maxDecimals > 0 ? 'decimal' : 'numeric'}
				autocomplete="off"
				data-part="field"
				class={['input', suffix && 'with-suffix', hasEnd && 'with-stepper', className]}
				value={text}
				{required}
				{disabled}
				{readonly}
				aria-valuenow={value ?? undefined}
				aria-valuemin={minValue}
				aria-valuemax={maxValue}
				aria-valuetext={readableValue}
				aria-describedby={describedByIds}
				aria-invalid={invalid}
				onfocus={handleFocus}
				onblur={handleBlur}
				onkeydown={handleKeydown}
				onbeforeinput={handleBeforeInput}
				oninput={handleInput}
				{...rest}
			/>
			{#if name}
				<input type="hidden" {name} value={value ?? ''} {disabled} />
			{/if}
			{#if suffix}
				<FieldSuffix id={suffixId} text={suffix} bind:width={suffixWidth} />
			{/if}
			{#if hasEnd}
				<EndButtons
					bind:width={stepperWidth}
					{slider}
					open={sliderOpen}
					panelId={sliderId}
					locked={isLocked}
					{value}
					bounds={{ min: minValue, max: maxValue }}
					{messages}
					onstep={stepFromButton}
				/>
			{/if}
		</div>
		{#if slider}
			<SliderPanel
				bind:open={sliderOpen}
				id={sliderId}
				anchor={() => input?.closest('.surface') as HTMLElement | null}
				{anchorName}
				{label}
				{messages}
				{invalid}
				min={minValue}
				max={maxValue}
				{step}
				value={value ?? undefined}
				onpick={(picked) => (value = Number(picked.toFixed(maxDecimals)))}
			/>
		{/if}
	</div>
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
			display: flex;
			margin-bottom: var(--margin-field);
		}

		.surface {
			position: relative;
			display: flex;
			width: 100%;
			transition: transform var(--duration-press) ease;
		}

		.control:hover:not(:has(.input:disabled)) > .surface,
		.control:has(.input:focus:not(:disabled)) > .surface {
			transform: translate(var(--offset-hover), var(--offset-hover));
		}

		.control:hover .input:not(:disabled) {
			box-shadow: var(--shadow-hover);
		}

		.control:has(.input:focus) .input:not(:disabled) {
			box-shadow: var(--shadow-focus);
		}

		.control:has(.input:focus) .input[aria-invalid='true']:not(:disabled) {
			box-shadow: var(--shadow-focus-destructive);
		}

		.input[aria-invalid='true'] ~ :global(.stepper) {
			border-color: var(--color-border-invalid);
		}

		.input:disabled ~ :global(.stepper) {
			opacity: var(--disabled-opacity, 1);
			border-color: var(--field-disabled-border-color, var(--color-border-disabled));
		}

		.input:disabled ~ :global(.suffix) {
			color: var(--color-disabled);
		}

		.input:hover:not(:disabled),
		.input:focus:not(:disabled) {
			transform: none;
		}

		.input:dir(rtl) {
			unicode-bidi: plaintext;
			/* stylelint-disable-next-line declaration-property-value-disallowed-list -- plaintext makes start resolve from the digits */
			text-align: right;
		}

		.input.with-suffix,
		.input.with-stepper {
			padding-inline-end: calc(
				var(--space-8) + var(--bd-stepper-width, var(--size-none)) +
					var(--bd-suffix-width, var(--size-none)) + var(--gap-xs)
			);
		}

		.input {
			width: 100%;
			padding: var(--padding-control);
			font: var(--font-field);
			font-variant-numeric: tabular-nums;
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

		.input[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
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
