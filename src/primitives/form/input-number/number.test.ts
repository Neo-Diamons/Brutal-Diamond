import { describe, expect, it } from 'vitest';

import {
	clamp,
	decimalSeparator,
	decimalsOfStep,
	formatNumber,
	isAllowedText,
	parseText,
	stepNumber,
	toEditableText
} from './number';

const rules = { separator: '.', decimals: 2, allowNegative: true };

describe('number helpers', () => {
	it.each([
		[1, 0],
		['0.01', 2],
		[0.5, 1],
		['any', 12],
		[0, 0],
		[undefined, 0]
	])('counts the decimals of step %s as %s', (step, expected) => {
		expect(decimalsOfStep(step)).toBe(expected);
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
});
