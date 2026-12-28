import { describe, expect, it, vi } from 'vitest';

import {
	clamp,
	decimalSeparator,
	decimalsOfStep,
	caretAfterGrouping,
	fitToRules,
	formatNumber,
	groupSeparator,
	groupText,
	isAllowedText,
	normalizePasted,
	parseText,
	resolveDecimals,
	stripGrouping,
	stepNumber,
	toEditableText
} from '#lib/primitives/form/input-number/number';

const rules = { separator: '.', decimals: 2, allowNegative: true };

describe('number helpers', () => {
	it.each([
		[1, 0],
		['0.01', 2],
		[0.5, 1],
		['any', 12],
		[1 / 3, 16],
		[Math.PI * 1e-6, 20],
		['-1', 0],
		['abc', 0],
		[0, 0],
		[undefined, 0]
	])('counts the decimals of step %s as %s', (step, expected) => {
		expect(decimalsOfStep(step)).toBe(expected);
	});

	it('falls back to a dot and to no group when a locale describes neither', () => {
		const spy = vi.spyOn(Intl, 'NumberFormat').mockImplementation(function () {
			return {
				formatToParts: () => [{ type: 'integer', value: '1' }]
			} as unknown as Intl.NumberFormat;
		} as unknown as typeof Intl.NumberFormat);

		try {
			expect(decimalSeparator('en-US')).toBe('.');
			expect(groupSeparator('en-US')).toBe('');
		} finally {
			spy.mockRestore();
		}
	});

	it('keeps every decimal up to the limit, without padding, when none are fixed', () => {
		expect(formatNumber(0.1 + 0.2, { locale: 'en-US', decimals: 12 })).toBe('0.3');
		expect(formatNumber(1234.5, { locale: 'en-US', decimals: 12 })).toBe('1,234.5');
	});

	it('leaves a text that is not a number untouched', () => {
		expect(fitToRules('1.2.3', rules)).toBe('1.2.3');
	});

	it('finds the decimal separator of a locale', () => {
		expect(decimalSeparator('en-US')).toBe('.');
		expect(decimalSeparator('fr-FR')).toBe(',');
	});

	it('groups thousands and fixes the decimals when reading', () => {
		expect(formatNumber(1234.5, { locale: 'en-US', decimals: 2 })).toBe('1,234.50');
		expect(formatNumber(1234, { locale: 'en-US', decimals: 0 })).toBe('1,234');
	});

	it('writes the editable text without grouping and with the locale separator', () => {
		expect(toEditableText(1234.5, ',')).toBe('1234,5');
		expect(toEditableText(-3, '.')).toBe('-3');
	});

	it.each([
		['', true],
		['-', true],
		['12', true],
		['-12.5', true],
		['12.', true],
		['12.34', true],
		['12.345', false],
		['1e5', false],
		['abc', false],
		['1 2', false],
		['--1', false]
	])('accepts the text %j: %s', (text, expected) => {
		expect(isAllowedText(text, rules)).toBe(expected);
	});

	it('rejects a minus sign or a separator when they are not allowed', () => {
		expect(isAllowedText('-1', { ...rules, allowNegative: false })).toBe(false);
		expect(isAllowedText('1.5', { ...rules, decimals: 0 })).toBe(false);
		expect(isAllowedText('1,5', { ...rules, separator: ',' })).toBe(true);
	});

	it('reads the number of a text', () => {
		expect(parseText('', '.')).toBeNull();
		expect(parseText('-', '.')).toBeNull();
		expect(parseText('12,5', ',')).toBe(12.5);
	});

	it('keeps a number inside its bounds', () => {
		expect(clamp(5, 0, 3)).toBe(3);
		expect(clamp(-5, 0, 3)).toBe(0);
		expect(clamp(2)).toBe(2);
	});

	it('steps without float noise and stops at the bounds', () => {
		expect(stepNumber(0.1, 1, { step: 0.2 })).toBe(0.3);
		expect(stepNumber(null, 1, { step: 1 })).toBe(1);
		expect(stepNumber(null, 1, { step: 1, min: 5 })).toBe(6);
		expect(stepNumber(9, 1, { step: 5, max: 10 })).toBe(10);
	});

	it.each([
		['en-US', ','],
		['de-DE', '.'],
		['fr-FR', '\u202f']
	])('gives the grouping of %s', (locale, expected) => {
		expect(groupSeparator(locale)).toBe(expected);
	});

	it.each([
		['1,234,567', ',', '1234567'],
		['1\u202f234', '\u202f', '1234'],
		['1 234', '\u202f', '1234'],
		['1\u00a0234', '\u202f', '1234'],
		['1.234', '.', '1234'],
		['1,5', '', '1,5']
	])('strips the grouping of %s', (text, group, expected) => {
		expect(stripGrouping(text, group)).toBe(expected);
	});

	it.each([
		['', ''],
		['-', '-'],
		['1', '1'],
		['1234', '1,234'],
		['-1234567', '-1,234,567'],
		['1234.', '1,234.'],
		['1234.50', '1,234.50'],
		['.5', '.5'],
		['12345678901234567890', '12,345,678,901,234,567,890']
	])('groups %s as %s', (text, expected) => {
		expect(groupText(text, '.', 'en-US')).toBe(expected);
	});

	it('groups with the separator of the locale', () => {
		expect(groupText('1234,5', ',', 'de-DE')).toBe('1.234,5');
	});

	it.each([
		['1,234', 0, 0],
		['1,234', 1, 1],
		['1,234', 2, 3],
		['1,234', 4, 5],
		['1,234', 9, 5],
		['-1,234', 1, 1]
	])('puts the caret of %s after %s characters at %s', (grouped, significant, expected) => {
		expect(caretAfterGrouping(grouped, significant, ',')).toBe(expected);
	});

	it.each([
		['1,234.5', '.', ',', '1234.5'],
		['1.234,5', '.', ',', '1234.5'],
		['1.234,5', ',', '.', '1234,5'],
		['1,234', '.', ',', '1234'],
		['1.234', ',', '.', '1234'],
		['1.5', ',', '.', '1,5'],
		['1,5', '.', ',', '1.5'],
		['1,234,567', '.', ',', '1234567'],
		['1 234 567', '.', ',', '1234567'],
		['1\u202f234,5', ',', '\u202f', '1234,5'],
		['-12.5', '.', ',', '-12.5'],
		['  -12', '.', ',', '-12'],
		['€ 12.50', '.', ',', '12.50'],
		['7.5 kg', '.', ',', '7.5'],
		['12%', '.', ',', '12'],
		['abc', '.', ',', ''],
		['', '.', ',', ''],
		['1\n2', '.', ',', '12']
	])('cleans the pasted %j for %j', (text, separator, group, expected) => {
		expect(normalizePasted(text, separator, group)).toBe(expected);
	});

	it.each([
		['12', 0, true, '12'],
		['1234.5', 0, true, '1235'],
		['1.239', 2, true, '1.24'],
		['1.2', 2, true, '1.2'],
		['-1.5', 0, true, '-2'],
		['-5', 2, false, '5'],
		['', 2, true, ''],
		['-', 2, true, '-'],
		['.', 0, true, '.']
	])('fits %s to %s decimals (negative: %s) as %s', (text, decimals, allowNegative, expected) => {
		expect(fitToRules(text, { separator: '.', decimals, allowNegative })).toBe(expected);
	});

	it('keeps the locale separator when rounding', () => {
		expect(fitToRules('1,239', { separator: ',', decimals: 2, allowNegative: true })).toBe('1,24');
	});
});

describe('resolveDecimals', () => {
	it.each([
		[undefined, 2],
		[NaN, 2],
		[-1, 0],
		[1.5, 1],
		[101, 100],
		[Infinity, 100],
		[3, 3]
	])('turns %s decimals into %s with a step of 0.01', (decimals, expected) => {
		expect(resolveDecimals(decimals, 0.01)).toBe(expected);
	});
});
