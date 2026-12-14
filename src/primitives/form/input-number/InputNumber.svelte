<script lang="ts" module>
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
		/** Number of digits kept after the decimal separator. Defaults to the digits of `step`, so `0` for a step of `1` and `2` for `0.01`. */
		decimals?: number;
		/** `Intl.NumberFormat` options that override how the number is shown when the field is not focused, such as `{ style: 'currency', currency: 'EUR' }`; `{ useGrouping: false }` also turns off the grouping while typing. */
		formatOptions?: Intl.NumberFormatOptions;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';

	import { Label } from '#lib/primitives/typography';
	import { floating } from '#lib/primitives/utils/floating.svelte';
	import { getLocale } from '#lib/primitives/utils/locale.svelte';
	import { Slider } from '#lib/primitives/form/slider';
	import {
		caretAfterGrouping,
		clamp,
		decimalSeparator,
		decimalsOfStep,
		formatNumber,
		groupSeparator,
		groupText,
		fitToRules,
		isAllowedText,
		normalizePasted,
		parseText,
		stepNumber,
		stripGrouping,
		toEditableText
	} from './number';

	let {
		label,
		suffix,
		stepper = true,
		slider = false,
		locale: localeProp,
		decimals,
		formatOptions,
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
	const maxDecimals = $derived(decimals ?? decimalsOfStep(step));
	const locale = $derived(localeProp ?? getLocale());
	const separator = $derived(decimalSeparator(locale));
	const localeGroup = $derived(groupSeparator(locale));
	const group = $derived(formatOptions?.useGrouping === false ? '' : localeGroup);
	const rules = $derived({
		separator,
		decimals: maxDecimals,
		allowNegative: minValue === undefined || minValue < 0
	});

	/**
	 * Writes a number as it is shown while editing: grouped, with the locale's decimal separator.
	 *
	 * @param current - Number to write.
	 */
	function toTypingText(current: number): string {
		const plain = toEditableText(current, separator);
		return group ? groupText(plain, separator, locale) : plain;
	}

	/**
	 * Reads the number held by the text of the field, ignoring its grouping.
	 *
	 * @param written - Text of the field.
	 */
	function read(written: string): number | null {
		return parseText(stripGrouping(written, group), separator);
	}

	let input = $state<HTMLInputElement>();
	let isFocused = $state(false);
	let text = $state('');
	let suffixWidth = $state(0);
	let stepperWidth = $state(0);
	let sliderOpen = $state(false);

	const isLocked = $derived(!!disabled || !!readonly);
	const canDecrease = $derived(
		!isLocked && !(minValue !== undefined && value !== null && value <= minValue)
	);
	const canIncrease = $derived(
		!isLocked && !(maxValue !== undefined && value !== null && value >= maxValue)
	);
	const readableValue = $derived(
		value === null
			? undefined
			: formatNumber(value, { locale, decimals: maxDecimals, intl: formatOptions })
	);

	$effect(() => {
		const current = value;
		const written = untrack(() => read(text));
		if (written === current) return;

		const editing = untrack(() => isFocused);
		text =
			current === null
				? ''
				: editing
					? toTypingText(current)
					: formatNumber(current, { locale, decimals: maxDecimals, intl: formatOptions });
	});

	$effect(() => {
		if (isFocused) return;
		text =
			value === null
				? ''
				: formatNumber(value, { locale, decimals: maxDecimals, intl: formatOptions });
	});

	/**
	 * Replaces the text of the field and publishes the number it holds.
	 *
	 * @param next - New text of the field.
	 */
	function setText(next: string): void {
		text = next;
		value = read(next);
	}

	/**
	 * Replaces a range of the field with text, groups the result and publishes the number, unless
	 * the result is not a number the field accepts.
	 *
	 * @param field - Input to change.
	 * @param start - Start of the range to replace.
	 * @param end - End of the range to replace.
	 * @param inserted - Text to put in place of the range.
	 */
	function replaceRange(
		field: HTMLInputElement,
		start: number,
		end: number,
		inserted: string
	): void {
		const before = stripGrouping(field.value.slice(0, start) + inserted, group);
		const plain = before + stripGrouping(field.value.slice(end), group);
		if (!isAllowedText(plain, rules)) return;

		const grouped = group ? groupText(plain, separator, locale) : plain;
		field.value = grouped;
		setText(grouped);

		const caret = caretAfterGrouping(grouped, before.length, group);
		field.setSelectionRange(caret, caret);
	}

	/**
	 * Keeps the typed character only when the text stays a number, and turns `.` or `,` into the
	 * locale's decimal separator.
	 */
	function handleBeforeInput(event: InputEvent & { currentTarget: HTMLInputElement }): void {
		onbeforeinput?.(event);
		if (event.defaultPrevented) return;

		const field = event.currentTarget;
		const start = field.selectionStart ?? 0;
		const end = field.selectionEnd ?? start;

		const deletesBackward = event.inputType === 'deleteContentBackward';
		if (group && start === end && (deletesBackward || event.inputType === 'deleteContentForward')) {
			const next = deletesBackward ? start - 1 : start;
			if (field.value[next] === group) {
				event.preventDefault();
				if (deletesBackward) replaceRange(field, Math.max(next - 1, 0), start, '');
				else replaceRange(field, start, Math.min(start + 2, field.value.length), '');
			}
			return;
		}

		if (!event.data) return;

		if (event.inputType === 'insertFromPaste') {
			event.preventDefault();
			const cleaned = fitToRules(normalizePasted(event.data, separator, localeGroup), rules);
			if (cleaned) replaceRange(field, start, end, cleaned);
			return;
		}
		if (event.inputType !== 'insertText') return;

		const isSeparatorKey = event.data === '.' || event.data === ',';
		const typed = isSeparatorKey ? separator : event.data;
		const next = stripGrouping(field.value.slice(0, start) + typed + field.value.slice(end), group);

		if (group && stripGrouping(typed, group) === '') {
			event.preventDefault();
			return;
		}

		if (typed !== event.data) {
			event.preventDefault();
			if (!isAllowedText(next, rules)) return;
			if (!document.execCommand('insertText', false, typed)) replaceRange(field, start, end, typed);
			return;
		}

		if (!isAllowedText(next, rules)) event.preventDefault();
	}

	/**
	 * Reverts any change that left something other than a number, such as a paste or a drop, and
	 * regroups the digits of the others while keeping the caret next to the same digit.
	 */
	function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
		oninput?.(event);

		const field = event.currentTarget;
		const plain = stripGrouping(field.value, group);
		if (!isAllowedText(plain, rules)) {
			field.value = text;
			return;
		}

		const caret = field.selectionStart ?? field.value.length;
		const significant = stripGrouping(field.value.slice(0, caret), group).length;
		const grouped = group ? groupText(plain, separator, locale) : plain;
		setText(grouped);
		if (field.value === grouped) return;

		field.value = grouped;
		const next = caretAfterGrouping(grouped, significant, group);
		field.setSelectionRange(next, next);
	}

	function handleFocus(event: FocusEvent & { currentTarget: HTMLInputElement }): void {
		onfocus?.(event);

		isFocused = true;
		if (value !== null) text = toTypingText(value);
	}

	function handleBlur(event: FocusEvent & { currentTarget: HTMLInputElement }): void {
		onblur?.(event);

		isFocused = false;
		if (value === null) {
			text = '';
			return;
		}
		value = clamp(value, minValue, maxValue);
		text = formatNumber(value, { locale, decimals: maxDecimals, intl: formatOptions });
	}

	function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
		onkeydown?.(event);
		if (event.defaultPrevented || isLocked) return;

		const direction = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
		if (direction === 0) return;

		event.preventDefault();
		stepBy(direction);
	}

	/**
	 * Moves the number one step in a direction, inside its bounds.
	 *
	 * @param direction - `1` to increase, `-1` to decrease.
	 */
	function stepBy(direction: 1 | -1): void {
		value = stepNumber(value, direction, { step: stepSize, min: minValue, max: maxValue });
		if (isFocused) text = toTypingText(value);
	}

	/** Publishes the number picked on the slider, rounded to the digits the field keeps. */
	function handleSlide(event: Event & { currentTarget: HTMLInputElement }): void {
		const picked = Number(event.currentTarget.value);
		value = Number(picked.toFixed(maxDecimals));
	}

	/** Stops a press on a button from taking the focus, and so the editing state, away from the field. */
	function keepFocus(event: MouseEvent): void {
		event.preventDefault();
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
				<span id={suffixId} class="suffix" bind:offsetWidth={suffixWidth}>{suffix}</span>
			{/if}
			{#if hasStepper}
				<span class="stepper" bind:offsetWidth={stepperWidth}>
					<button
						type="button"
						class="step"
						tabindex="-1"
						aria-label="Increase"
						disabled={!canIncrease}
						onmousedown={keepFocus}
						onclick={() => stepFromButton(1)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
					</button>
					<button
						type="button"
						class="step"
						tabindex="-1"
						aria-label="Decrease"
						disabled={!canDecrease}
						onmousedown={keepFocus}
						onclick={() => stepFromButton(-1)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
					</button>
				</span>
			{:else if slider}
				<span class="stepper" bind:offsetWidth={stepperWidth}>
					<button
						type="button"
						class="step"
						aria-label="Show slider"
						aria-expanded={sliderOpen}
						aria-controls={sliderId}
						popovertarget={sliderId}
						disabled={isLocked}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M4 8h16M4 16h16" />
							<path d="M9 5v6M15 13v6" />
						</svg>
					</button>
				</span>
			{/if}
		</div>
		{#if slider}
			<div
				{@attach floating({
					open: () => sliderOpen,
					anchor: () => input?.closest('.surface') as HTMLElement | null,
					onchange: (isOpen) => (sliderOpen = isOpen)
				})}
				id={sliderId}
				class="panel"
				style:position-anchor={anchorName}
				popover="auto"
				role="dialog"
				aria-label={label ? `${label} slider` : 'Slider'}
			>
				<Slider
					aria-label={label ? `${label} value` : 'Value'}
					aria-invalid={invalid}
					min={minValue}
					max={maxValue}
					{step}
					value={value ?? undefined}
					oninput={handleSlide}
				/>
			</div>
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

		.panel {
			inset: auto;
			position-area: bottom;
			position-try-fallbacks: flip-block;
			width: anchor-size(width);
			margin: 0;
			margin-block: var(--gap-xs);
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

		.stepper {
			position: absolute;
			inset-block: 0;
			inset-inline-end: 0;
			display: flex;
			flex-direction: column;
			width: calc(var(--input-number-stepper-width) + var(--border-width-thin) * 2);
			border: var(--border-thin);
			border-radius: var(--radius);
		}

		.input[aria-invalid='true'] ~ .stepper {
			border-color: var(--color-border-invalid);
		}

		.input:disabled ~ .stepper {
			border-color: var(--color-border-disabled);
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

		.suffix {
			position: absolute;
			inset-block: 0;
			inset-inline-end: calc(var(--space-8) + var(--bd-stepper-width, var(--size-none)));
			display: flex;
			align-items: center;
			color: var(--color-muted);
			font: var(--font-field);
			pointer-events: none;
		}

		.input:disabled ~ .suffix {
			color: var(--color-disabled);
		}

		.input:hover:not(:disabled),
		.input:focus:not(:disabled) {
			transform: none;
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

		.input[aria-invalid='true'] {
			border-color: var(--color-border-invalid);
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
