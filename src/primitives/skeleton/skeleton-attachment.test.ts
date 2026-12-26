import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { MODES, THEMES, setMode, setTheme } from '#lib/styles/theming/theme';
import Cases from './SkeletonCases.test.svelte';
import ProgressCase from './SkeletonProgressCase.test.svelte';
import SliderCase from './SkeletonSliderCase.test.svelte';
import TextareaCase from './SkeletonTextareaCase.test.svelte';

const cases = [
	'button-primary',
	'button-secondary',
	'button-pressed',
	'button-outline',
	'button-destructive',
	'badge',
	'link',
	'h1',
	'h2',
	'h3',
	'p',
	'caption',
	'label',
	'notice',
	'input',
	'textarea',
	'card'
];

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-case="${name}"]`)!;

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe.each(THEMES)('skeleton attachment in the %s theme', (theme) => {
	describe.each(MODES)('and the %s mode', (mode) => {
		it.each(cases)('keeps the layout of %s when it loads', async (name) => {
			await setTheme(theme);
			await setMode(mode);
			const screen = await render(Cases, { loading: true });
			const loading = slot(name).getBoundingClientRect();
			const target = slot(name).querySelector('[data-skeleton]');

			await screen.rerender({ loading: false });
			const loaded = slot(name).getBoundingClientRect();

			expect(target).not.toBeNull();
			expect(slot(name).querySelector('[data-skeleton]')).toBeNull();
			expect(loading.width).toBe(loaded.width);
			expect(loading.height).toBe(loaded.height);
			expect(loading.top).toBe(loaded.top);
		});
	});
});

describe('skeleton attachment border', () => {
	it.each(THEMES)(
		'hides the border of a pressed secondary button in the %s theme',
		async (theme) => {
			await setTheme(theme);
			render(Cases, { loading: true });
			const style = getComputedStyle(slot('button-pressed').querySelector('[data-skeleton]')!);

			expect(style.borderTopWidth).not.toBe('0px');
			for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
				expect(style[`border${side}Color`]).toBe('rgba(0, 0, 0, 0)');
			}
		}
	);
});

describe('skeleton attachment accessibility', () => {
	it.each(THEMES)('has no axe violations while loading in the %s theme', async (theme) => {
		await setTheme(theme);
		render(Cases, { loading: true });

		const results = await axe.run(document.body, { rules: { region: { enabled: false } } });
		const found = results.violations.map(
			(violation) =>
				`${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
		);

		expect(found).toEqual([]);
	});
});

describe('skeleton attachment on a slider', () => {
	it('hides the value readout', async () => {
		render(SliderCase);

		const value = document.querySelector<HTMLElement>('.value')!;

		expect(getComputedStyle(value).visibility).toBe('hidden');
	});
});

describe('skeleton attachment on a progress bar', () => {
	it('hides the percentage readout', async () => {
		render(ProgressCase);

		expect(getComputedStyle(document.querySelector<HTMLElement>('.value')!).visibility).toBe(
			'hidden'
		);
	});
});

describe('skeleton attachment on a textarea', () => {
	it('removes the resize handle', async () => {
		render(TextareaCase);

		const textarea = document.querySelector('textarea')!;

		expect(getComputedStyle(textarea).resize).toBe('none');
	});
});

describe('skeleton attachment hover', () => {
	it('does not react to the pointer', async () => {
		render(Cases);
		const button = slot('button-primary').querySelector<HTMLElement>('button')!;
		const before = getComputedStyle(button);
		const { transform, boxShadow, filter } = before;

		await userEvent.hover(button, { force: true });

		expect(button.matches(':hover')).toBe(false);
		expect(getComputedStyle(button).transform).toBe(transform);
		expect(getComputedStyle(button).boxShadow).toBe(boxShadow);
		expect(getComputedStyle(button).filter).toBe(filter);
	});
});
