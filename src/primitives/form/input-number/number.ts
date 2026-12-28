/** Options that decide which text is accepted and how a number is written. */
export type NumberFormatOptions = {
	/** BCP 47 locale that picks the decimal separator and the grouping. */
	locale?: string;
	/** Maximum number of digits after the decimal separator. */
	decimals: number;
	/** Extra `Intl.NumberFormat` options that override the defaults, such as `{ useGrouping: false }`. */
	intl?: Intl.NumberFormatOptions;
};

const MAX_DECIMALS = 20;
const UNBOUNDED_DECIMALS = 12;
const MOST_FORMATTED_DECIMALS = 100;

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
 * Picks the digits kept after the decimal separator: the requested ones as a whole number the
 * formatter accepts, or else the digits of the step.
 *
 * @param decimals - Requested digits; `undefined` and `NaN` follow the step.
 * @param step - Value of the `step` attribute.
 */
export function resolveDecimals(
	decimals: number | undefined,
	step: number | string | null | undefined
): number {
	if (decimals === undefined || Number.isNaN(decimals)) return decimalsOfStep(step);

	return clamp(Math.floor(decimals), 0, MOST_FORMATTED_DECIMALS);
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
 * Gives the character a locale writes between groups of digits, or an empty string when it has none.
 *
 * @param locale - BCP 47 locale; defaults to the browser's.
 */
export function groupSeparator(locale?: string): string {
	const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(1234567);
	return parts.find((part) => part.type === 'group')?.value ?? '';
}

/**
 * Removes the grouping characters, whatever space the locale uses, from a text.
 *
 * @param text - Text of the field.
 * @param group - Grouping character of the locale.
 */
export function stripGrouping(text: string, group: string): string {
	if (!group) return text;
	const spaces = /\s/.test(group) ? /[\s\u00a0\u202f]/g : undefined;
	return spaces ? text.replace(spaces, '') : text.split(group).join('');
}

/**
 * Groups the whole part of an editable text, keeping its sign, separator and fraction as typed.
 *
 * @param text - Text without grouping, such as `-1234,5`.
 * @param separator - Decimal separator used in the text.
 * @param locale - BCP 47 locale that decides the grouping.
 */
export function groupText(text: string, separator: string, locale?: string): string {
	const match = /^(-?)(\d*)(.*)$/.exec(text);
	if (!match || !match[2]) return text;

	const [, sign, whole, rest] = match;
	const grouped = new Intl.NumberFormat(locale, { useGrouping: true }).format(BigInt(whole));
	return `${sign}${grouped}${rest}`;
}

/**
 * Finds where the caret belongs after a text was regrouped, so that it stays after the same
 * number of digits, signs and separators.
 *
 * @param grouped - Regrouped text.
 * @param significant - Count of characters, grouping aside, that were before the caret.
 * @param group - Grouping character of the locale.
 */
export function caretAfterGrouping(grouped: string, significant: number, group: string): number {
	let seen = 0;
	for (let index = 0; index < grouped.length; index++) {
		if (seen === significant) return index;
		if (stripGrouping(grouped[index], group) !== '') seen++;
	}
	return grouped.length;
}

/**
 * Writes a number for reading, with grouping and a fixed count of decimals.
 *
 * @param value - Number to write.
 * @param options - Locale and decimals to use.
 */
export function formatNumber(value: number, options: NumberFormatOptions): string {
	const { locale, decimals, intl } = options;
	const fixed = decimals < UNBOUNDED_DECIMALS;
	const formatter = new Intl.NumberFormat(locale, {
		useGrouping: true,
		minimumFractionDigits: fixed ? decimals : 0,
		maximumFractionDigits: decimals,
		...intl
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

/**
 * Cleans a pasted text into the plain number the field accepts: drops symbols, units and spaces,
 * drops the grouping and turns the decimal mark, whichever convention the text follows, into the
 * locale's separator.
 *
 * @param text - Pasted text, such as `1,234.50`, `1 234,5 €` or `-12`.
 * @param separator - Decimal separator of the locale.
 * @param group - Grouping character of the locale.
 */
export function normalizePasted(text: string, separator: string, group: string): string {
	const negative = /^\s*-/.test(text);
	const body = text.replace(/[^\d.,]/g, '');
	const marks = [...body.matchAll(/[.,]/g)].map((match) => match.index);

	let decimalAt = -1;
	if (marks.length > 0) {
		const last = marks[marks.length - 1];
		const mark = body[last];
		const digitsAfter = body.length - last - 1;
		const mixed = new Set(body.match(/[.,]/g)).size > 1;
		const repeated = marks.length > 1;
		if (mixed) decimalAt = last;
		else if (!repeated && (mark === separator || mark !== group || digitsAfter !== 3)) {
			decimalAt = last;
		}
	}

	const digits = body.split('').reduce((out, char, index) => {
		if (/\d/.test(char)) return out + char;
		return index === decimalAt ? out + separator : out;
	}, '');
	return negative ? `-${digits}` : digits;
}

/**
 * Fits a cleaned number to what a field accepts: rounds it to the allowed decimals and drops its
 * minus sign when negatives are refused.
 *
 * @param text - Cleaned number, such as `-1234,56`.
 * @param rules - Separator, decimals and sign to follow.
 */
export function fitToRules(text: string, rules: TextRules): string {
	const { separator, decimals, allowNegative } = rules;
	const unsigned = allowNegative ? text : text.replace('-', '');
	const [, sign = '', whole = '', fraction = ''] = /^(-?)(\d*)(?:\D(\d*))?$/.exec(unsigned) ?? [];
	if (fraction.length <= decimals || !whole) return unsigned;

	const rounded = Number(`${whole}.${fraction}`).toFixed(decimals);
	return sign + (decimals > 0 ? rounded.replace('.', separator) : rounded);
}

/**
 * Tells whether a number can still move one step in a direction.
 *
 * @param value - Current number, or `null` for an empty field.
 * @param direction - `1` to increase, `-1` to decrease.
 * @param bounds - Lowest and highest number accepted.
 */
export function canStep(
	value: number | null,
	direction: 1 | -1,
	{ min, max }: { min?: number; max?: number }
): boolean {
	if (value === null) return true;
	if (direction === 1) return !(max !== undefined && value >= max);
	return !(min !== undefined && value <= min);
}

/**
 * Steps the number when ArrowUp or ArrowDown is pressed, keeping the caret still.
 *
 * @param event - Key press in the field.
 * @param step - Moves the number one step in a direction.
 */
export function stepByArrow(event: KeyboardEvent, step: (direction: 1 | -1) => void): void {
	const direction = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
	if (direction === 0) return;

	event.preventDefault();
	step(direction);
}
