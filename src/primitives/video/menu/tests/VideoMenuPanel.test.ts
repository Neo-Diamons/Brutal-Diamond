import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import VideoMenuOutsideHarness from './harness/VideoMenuOutside.test.svelte';
import VideoMenuPanelHarness from './harness/VideoMenuPanel.test.svelte';

const state = () => page.getByTestId('state').element().textContent;
const panel = () => page.getByRole('dialog', { name: 'Menu' });
const row = (name: string | RegExp) => page.getByRole('button', { name });

describe('VideoMenuPanel', () => {
	it('focuses the first line when it opens', async () => {
		render(VideoMenuPanelHarness);

		await expect.element(row('Plain')).toHaveFocus();
	});

	it('skips disabled lines when moving with the arrows, Home and End', async () => {
		render(VideoMenuPanelHarness);
		await expect.element(row('Plain')).toHaveFocus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(page.getByRole('radio', { name: 'Option A' })).toHaveFocus();

		await userEvent.keyboard('{End}');
		await expect.element(row('Deep')).toHaveFocus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(row('Plain')).toHaveFocus();

		await userEvent.keyboard('{ArrowUp}');
		await expect.element(row('Deep')).toHaveFocus();

		await userEvent.keyboard('{Home}');
		await expect.element(row('Plain')).toHaveFocus();
	});

	it('starts from the first line when the arrows are used from the panel itself', async () => {
		render(VideoMenuPanelHarness);
		await expect.element(row('Plain')).toHaveFocus();
		(panel().element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowDown}');
		await expect.element(row('Plain')).toHaveFocus();
	});

	it('leaves Home, End and the sideways arrows to a slider', async () => {
		render(VideoMenuPanelHarness);
		const fine = page.getByRole('slider', { name: 'Fine' });
		await expect.element(row('Plain')).toHaveFocus();
		(fine.element() as HTMLElement).focus();

		await userEvent.keyboard('{End}');
		await expect.element(fine).toHaveFocus();
		await expect.element(fine).toHaveValue('1');
		await userEvent.keyboard('{Home}');
		await expect.element(fine).toHaveValue('0');
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(fine).toHaveFocus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(fine).toHaveFocus();
	});

	it('ignores the sideways arrows on a line that opens nothing, at the first page', async () => {
		render(VideoMenuPanelHarness);

		await userEvent.keyboard('{ArrowRight}');
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(row('Plain')).toHaveFocus();
		await expect.element(panel()).toBeVisible();
	});

	it('runs an action and closes with focus restored unless told to stay open', async () => {
		render(VideoMenuPanelHarness);

		await row('Plain').click();
		await expect.poll(state).toBe('true|1|a|0.5|1|2|3');
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
	});

	it('closes with Escape, asking for focus back', async () => {
		render(VideoMenuPanelHarness);

		await userEvent.keyboard('{Escape}');
		await expect.poll(state).toContain('true|');
		expect(page.getByRole('dialog').elements()).toHaveLength(0);
	});

	it('hides the lines of the first page while a sub-page is open', async () => {
		render(VideoMenuPanelHarness);

		await row('Deep').click();
		await expect.element(row('Deeper')).toBeVisible();
		expect(page.getByRole('radiogroup').elements()).toHaveLength(0);
		expect(row('Plain').elements()).toHaveLength(0);

		await row('Deeper').click();
		await expect.element(row('Leaf')).toBeVisible();
		expect(row('Deeper').elements()).toHaveLength(0);

		await userEvent.keyboard('{Escape}');
		await expect.element(row('Deeper')).toHaveFocus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(row('Deep')).toBeVisible();
	});

	it('mirrors the arrows when the text runs right to left', async () => {
		render(VideoMenuPanelHarness, { dir: 'rtl' });
		await expect.element(row('Plain')).toHaveFocus();

		(row('Deep').element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(row('Deeper')).toBeVisible();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(row('Deep')).toBeVisible();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(row('Deep')).toBeVisible();
	});

	it('ignores a request to go back from the first page', async () => {
		render(VideoMenuPanelHarness);

		await row('Probe back').click();
		await expect.element(row('Plain')).toBeVisible();
	});

	it('goes back to the first line when the page left has no line to return to', async () => {
		render(VideoMenuPanelHarness);

		await row('Probe ghost').click();
		await expect.element(row('Plain')).not.toBeInTheDocument();
		(panel().element() as HTMLElement).focus();
		await userEvent.keyboard('{ArrowLeft}');

		await expect.element(row('Plain')).toBeVisible();
		await expect.element(row('Plain')).toHaveFocus();
	});

	it('survives being closed while it is still moving focus or placing itself', async () => {
		render(VideoMenuPanelHarness);
		await row('Probe push and close').click();
		expect(page.getByRole('dialog').elements()).toHaveLength(0);

		await row('Open and close').click();
		await expect.poll(() => page.getByRole('dialog').elements().length).toBe(0);
		await expect.element(row('Toggle panel')).toBeVisible();
	});

	it('reopens on its first page', async () => {
		render(VideoMenuPanelHarness);
		await row('Deep').click();

		await row('Toggle panel').click();
		await row('Toggle panel').click();
		await expect.element(row('Plain')).toBeVisible();
		await expect.element(row('Plain')).toHaveFocus();
	});

	it('places itself again when the window is resized', async () => {
		render(VideoMenuPanelHarness, { grouped: true });
		const element = panel().element() as HTMLElement;
		element.style.setProperty('translate', '123px 0');

		window.dispatchEvent(new Event('resize'));
		await expect.poll(() => element.style.translate).not.toBe('123px 0');
	});

	it('ignores a resize while it is closed', async () => {
		render(VideoMenuPanelHarness, { grouped: true });
		await row('Toggle panel').click();
		expect(page.getByRole('dialog').elements()).toHaveLength(0);

		window.dispatchEvent(new Event('resize'));
		await row('Toggle panel').click();
		await expect.element(panel()).toBeVisible();
	});

	it('stays where it is when it has no player frame around it', async () => {
		render(VideoMenuPanelHarness);

		await expect.element(panel()).toBeVisible();
		expect((panel().element() as HTMLElement).style.translate).toBe('none');
	});

	it('stays inside the frame with no margin at all', async () => {
		render(VideoMenuPanelHarness, { grouped: true, edge: '0px' });

		await expect.element(panel()).toBeVisible();
		const box = panel().element().getBoundingClientRect();
		const frame = page.getByRole('group', { name: 'Frame' }).element().getBoundingClientRect();
		expect(box.left).toBeGreaterThanOrEqual(frame.left);
		expect(box.right).toBeLessThanOrEqual(frame.right);
	});
});

describe('VideoMenu.Slider', () => {
	it('shows a number of its own with its marks placed by value', async () => {
		render(VideoMenuPanelHarness);
		const fine = page.getByRole('slider', { name: 'Fine' });

		await expect.element(fine).toHaveAttribute('aria-valuetext', '50%');
		const input = fine.element() as HTMLInputElement;
		expect([input.min, input.max, input.step]).toEqual(['0', '1', '0.1']);
		const marks = [...panel().element().querySelectorAll<HTMLElement>('.mark')].slice(0, 3);
		expect(marks.map((mark) => mark.textContent?.trim())).toEqual(['m0', 'm0.5', 'm1']);
		expect(marks.map((mark) => mark.style.getPropertyValue('--bd-ratio'))).toEqual([
			'0',
			'0.5',
			'1'
		]);

		await fine.fill('0.8');
		await expect.poll(state).toContain('|0.8|');
		await expect.element(fine).toHaveAttribute('aria-valuetext', '80%');
	});

	it('puts every mark at the start when the track has no length', async () => {
		render(VideoMenuPanelHarness);

		const zero = page.getByRole('slider', { name: 'Zero' });
		await expect.element(zero).toHaveAttribute('aria-valuetext', '1');
		const marks = [...panel().element().querySelectorAll<HTMLElement>('.mark')];
		expect(marks[3].style.getPropertyValue('--bd-ratio')).toBe('0');
	});

	it('treats a single stop as a plain range', async () => {
		render(VideoMenuPanelHarness);

		const single = page.getByRole('slider', { name: 'Single' });
		const input = single.element() as HTMLInputElement;
		expect([input.min, input.max, input.step]).toEqual(['0', '4', '0.05']);
		await expect.element(single).toHaveValue('2');
		await single.fill('3');
		await expect.poll(state).toContain('|3|3');
	});

	it('moves to the stop nearest a number that is not one', async () => {
		render(VideoMenuPanelHarness);

		const loose = page.getByRole('slider', { name: 'Loose' });
		await expect.element(loose).toHaveValue('1');
		await loose.fill('2');
		await expect.poll(state).toMatch(/\|4$/);
	});
});

describe('Video menu parts outside the menu', () => {
	it.each([
		['Item', 'VideoMenu.Item must be used inside the settings menu of Video'],
		['Sub', 'VideoMenu.Sub must be used inside the settings menu of Video'],
		['Toggle', 'VideoMenu.Toggle must be used inside the settings menu of Video'],
		['Slider', 'VideoMenu.Slider must be used inside the settings menu of Video'],
		['Group', 'VideoMenu.Group must be used inside the settings menu of Video'],
		['Option', 'VideoMenu.Option must be used inside VideoMenu.Group']
	] as const)('%s fails clearly', async (part, message) => {
		render(VideoMenuOutsideHarness, { part });

		await expect.poll(() => page.getByTestId('error').element().textContent).toBe(message);
	});
});
