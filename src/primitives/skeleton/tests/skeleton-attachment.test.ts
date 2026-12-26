import { userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/modes/dark.css';
import Cases from './harness/SkeletonCases.test.svelte';
import ProgressCase from './harness/SkeletonProgressCase.test.svelte';
import SliderCase from './harness/SkeletonSliderCase.test.svelte';
import TextareaCase from './harness/SkeletonTextareaCase.test.svelte';

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-case="${name}"]`)!;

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
