import {
	caretAfterGrouping,
	decimalSeparator,
	fitToRules,
	groupSeparator,
	groupText,
	isAllowedText,
	normalizePasted,
	parseText,
	stripGrouping,
	toEditableText,
	type TextRules
} from './number';

/** How the number is written while it is typed. */
export type EditingFormat = TextRules & {
	/** BCP 47 locale that decides the grouping. */
	locale?: string;
	/** Grouping character shown in the field, or `''` when the digits are not grouped. */
	group: string;
	/** Grouping character of the locale, removed from pasted text. */
	localeGroup: string;
};

/** Receives the new text of the field. */
type Publish = (text: string) => void;

/**
 * Gathers how the number of a field is typed.
 *
 * @param options - Locale, decimals, lowest value and whether the digits are grouped.
 */
export function editingFormat({
	locale,
	decimals,
	min,
	grouping
}: {
	locale?: string;
	decimals: number;
	min?: number;
	grouping?: Intl.NumberFormatOptions['useGrouping'];
}): EditingFormat {
	const localeGroup = groupSeparator(locale);
	return {
		locale,
		decimals,
		separator: decimalSeparator(locale),
		allowNegative: min === undefined || min < 0,
		group: grouping === false ? '' : localeGroup,
		localeGroup
	};
}

/**
 * Writes a number as it is shown while editing: grouped, with the locale's decimal separator.
 *
 * @param current - Number to write.
 * @param format - How the number is written.
 */
export function typingText(current: number, { separator, group, locale }: EditingFormat): string {
	const plain = toEditableText(current, separator);
	return group ? groupText(plain, separator, locale) : plain;
}

/**
 * Reads the number held by the text of the field, ignoring its grouping.
 *
 * @param written - Text of the field.
 * @param format - How the number is written.
 */
export function readText(written: string, format: EditingFormat): number | null {
	return parseText(stripGrouping(written, format.group), format.separator);
}

/**
 * Replaces a range of the field with text, groups the result and publishes it, unless the result is
 * not a number the field accepts.
 *
 * @param field - Input to change.
 * @param start - Start of the range to replace.
 * @param end - End of the range to replace.
 * @param inserted - Text to put in place of the range.
 * @param format - How the number is written.
 * @param publish - Called with the new text.
 */
function replaceRange(
	field: HTMLInputElement,
	start: number,
	end: number,
	inserted: string,
	format: EditingFormat,
	publish: Publish
): void {
	const { group, separator, locale } = format;
	const before = stripGrouping(field.value.slice(0, start) + inserted, group);
	const plain = before + stripGrouping(field.value.slice(end), group);
	if (!isAllowedText(plain, format)) return;

	const grouped = group ? groupText(plain, separator, locale) : plain;
	field.value = grouped;
	publish(grouped);

	const caret = caretAfterGrouping(grouped, before.length, group);
	field.setSelectionRange(caret, caret);
}

/**
 * Keeps the typed character only when the text stays a number, turns `.` or `,` into the locale's
 * decimal separator, and deletes across a grouping character.
 *
 * @param event - The `beforeinput` event of the field.
 * @param format - How the number is written.
 * @param publish - Called with the new text when the field is changed here.
 */
export function editBeforeInput(
	event: InputEvent & { currentTarget: HTMLInputElement },
	format: EditingFormat,
	publish: Publish
): void {
	const { group, separator, localeGroup } = format;
	const field = event.currentTarget;
	const start = field.selectionStart as number;
	const end = field.selectionEnd as number;
	const replace = (from: number, to: number, inserted: string) =>
		replaceRange(field, from, to, inserted, format, publish);

	const deletesBackward = event.inputType === 'deleteContentBackward';
	if (group && start === end && (deletesBackward || event.inputType === 'deleteContentForward')) {
		const next = deletesBackward ? start - 1 : start;
		if (field.value[next] === group) {
			event.preventDefault();
			if (deletesBackward) replace(Math.max(next - 1, 0), start, '');
			else replace(start, Math.min(start + 2, field.value.length), '');
		}
		return;
	}

	if (!event.data) return;

	if (event.inputType === 'insertFromPaste') {
		event.preventDefault();
		const cleaned = fitToRules(normalizePasted(event.data, separator, localeGroup), format);
		if (cleaned) replace(start, end, cleaned);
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
		if (!isAllowedText(next, format)) return;
		if (!document.execCommand('insertText', false, typed)) replace(start, end, typed);
		return;
	}

	if (!isAllowedText(next, format)) event.preventDefault();
}

/**
 * Reverts any change that left something other than a number, such as a paste or a drop, and
 * regroups the digits of the others while keeping the caret next to the same digit.
 *
 * @param field - Input that changed.
 * @param previous - Text to restore when the change is refused.
 * @param format - How the number is written.
 * @param publish - Called with the new text.
 */
export function editInput(
	field: HTMLInputElement,
	previous: string,
	format: EditingFormat,
	publish: Publish
): void {
	const { group, separator, locale } = format;
	const plain = stripGrouping(field.value, group);
	if (!isAllowedText(plain, format)) {
		field.value = previous;
		return;
	}

	const caret = field.selectionStart as number;
	const significant = stripGrouping(field.value.slice(0, caret), group).length;
	const grouped = group ? groupText(plain, separator, locale) : plain;
	publish(grouped);
	if (field.value === grouped) return;

	field.value = grouped;
	const next = caretAfterGrouping(grouped, significant, group);
	field.setSelectionRange(next, next);
}
