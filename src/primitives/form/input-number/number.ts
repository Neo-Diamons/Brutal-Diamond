/** Options that decide which text is accepted and how a number is written. */
export type NumberFormatOptions = {
	/** BCP 47 locale that picks the decimal separator and the grouping. */
	locale?: string;
	/** Maximum number of digits after the decimal separator. */
	decimals: number;
};

const MAX_DECIMALS = 20;
const UNBOUNDED_DECIMALS = 12;

/**
 * Counts the digits after the decimal point of a step, such as `2` for `0.01`.
 *
 * @param step - Value of the `step` attribute; `'any'` means no limit.
 */
export function decimalsOfStep(step: number | string | null | undefined): number {
	if (step === 'any') return UNBOUNDED_DECIMALS;

	const size = Number(step);
	if (!Number.isFinite(size) || size <= 0) return 0;

	for (let digits = 0; digits < MAX_DECIMALS; digits++) {
		const scaled = size * 10 ** digits;
		if (Math.abs(Math.round(scaled) - scaled) < 1e-9) return digits;
	}
	return MAX_DECIMALS;
}

/**
 * Gives the character a locale writes between the whole and the fractional part.
 *
 * @param locale - BCP 47 locale; defaults to the browser's.
 */
export function decimalSeparator(locale?: string): string {
	const parts = new Intl.NumberFormat(locale).formatToParts(1.1);
	return parts.find((part) => part.type === 'decimal')?.value ?? '.';
}

/**
 * Writes a number for reading, with grouping and a fixed count of decimals.
 *
 * @param value - Number to write.
 * @param options - Locale and decimals to use.
 */
export function formatNumber(value: number, options: NumberFormatOptions): string {
	const { locale, decimals } = options;
	const fixed = decimals < UNBOUNDED_DECIMALS;
	const formatter = new Intl.NumberFormat(locale, {
		useGrouping: true,
		minimumFractionDigits: fixed ? decimals : 0,
		maximumFractionDigits: decimals
	});
	return formatter.format(value);
}

/**
 * Writes a number for editing: no grouping and the locale's decimal separator.
 *
 * @param value - Number to write.
 * @param separator - Decimal separator to use.
 */
export function toEditableText(value: number, separator: string): string {
	const plain = value.toLocaleString('en-US', {
		useGrouping: false,
		maximumFractionDigits: MAX_DECIMALS
	});
	return plain.replace('.', separator);
}

/** Rules that the text of the field must follow while it is typed. */
export type TextRules = {
	/** Decimal separator of the locale. */
	separator: string;
	/** Maximum number of digits after the separator. */
	decimals: number;
	/** Whether a leading minus sign is accepted. */
	allowNegative: boolean;
};

/**
 * Tells whether text is a number, or the start of one, that the field accepts.
 *
 * @param text - Text of the field.
 * @param rules - Separator, decimals and sign to accept.
 */
export function isAllowedText(text: string, rules: TextRules): boolean {
	const { separator, decimals, allowNegative } = rules;
	const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const sign = allowNegative ? '-?' : '';
	const fraction = decimals > 0 ? `(?:${escaped}\\d{0,${decimals}})?` : '';
	return new RegExp(`^${sign}\\d*${fraction}$`).test(text);
}

/**
 * Reads the number written in the field, or `null` when there is none yet.
 *
 * @param text - Text of the field.
 * @param separator - Decimal separator used in the text.
 */
export function parseText(text: string, separator: string): number | null {
	if (text === '') return null;

	const parsed = Number(text.replace(separator, '.'));
	return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Keeps a number between two optional bounds.
 *
 * @param value - Number to keep inside the bounds.
 * @param min - Lowest accepted number, if any.
 * @param max - Highest accepted number, if any.
 */
export function clamp(value: number, min?: number, max?: number): number {
	const aboveMin = min === undefined ? value : Math.max(value, min);
	return max === undefined ? aboveMin : Math.min(aboveMin, max);
}

/** Options of `stepNumber`. */
export type StepOptions = {
	/** Size of one step. */
	step: number;
	/** Lowest accepted number, if any. */
	min?: number;
	/** Highest accepted number, if any. */
	max?: number;
};

/**
 * Moves a number one step up or down, without float noise and inside its bounds.
 *
 * @param value - Current number, or `null` when the field is empty.
 * @param direction - `1` to increase, `-1` to decrease.
 * @param options - Step and bounds.
 */
export function stepNumber(value: number | null, direction: 1 | -1, options: StepOptions): number {
	const { step, min, max } = options;
	const start = value ?? clamp(0, min, max);
	const precision = Math.max(decimalsOfStep(step), decimalsOfStep(start));
	const moved = Number((start + direction * step).toFixed(precision));
	return clamp(moved, min, max);
}
