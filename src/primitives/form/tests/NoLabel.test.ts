import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import Harness from './harness/NoLabel.test.svelte';

describe('form components without a label', () => {
	it.each([
		['textbox', 'Input'],
		['spinbutton', 'Number'],
		['textbox', 'Textarea'],
		['checkbox', 'Checkbox'],
		['switch', 'Switch'],
		['slider', 'Slider'],
		['group', 'Radio group'],
		['radio', 'Radio'],
		['combobox', 'Native select'],
		['combobox', 'Custom select'],
		['combobox', 'Combobox'],
		['textbox', 'Field control']
	])('names the %s from its aria-label "%s"', async (role, name) => {
		render(Harness);

		await expect.element(page.getByRole(role as 'textbox', { name, exact: true })).toBeVisible();
	});

	it('names the file input from its aria-label', async () => {
		render(Harness);

		await expect.element(page.getByLabelText('File', { exact: true })).toBeInTheDocument();
	});

	it('renders no label text of its own', async () => {
		render(Harness);

		expect(document.querySelector('label')).toBeNull();
		expect(document.querySelector('legend')).toBeNull();
	});
});
