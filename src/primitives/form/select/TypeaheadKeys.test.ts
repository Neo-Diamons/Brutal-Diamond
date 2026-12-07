import '../../../styles/index.css';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Harness from './TypeaheadHarness.test.svelte';

describe('Select.Trigger typeahead', () => {
	it('moves through the items sharing a first letter when it is typed again', async () => {
		render(Harness);
		const trigger = page.getByRole('combobox', { name: 'Fruit' });
		trigger.element().focus();
		const expected = ['apple', 'apricot', 'avocado', 'apple'];

		for (const name of expected) {
			await userEvent.keyboard('a');
			await expect
				.element(trigger)
				.toHaveAttribute(
					'aria-activedescendant',
					expect.stringMatching(new RegExp(`option-${name}$`))
				);
		}
	});

	it('moves on when a repeated letter no longer matches the typed text', async () => {
		render(Harness);
		const trigger = page.getByRole('combobox', { name: 'Fruit' });
		trigger.element().focus();

		await userEvent.keyboard('appp');

		await expect
			.element(trigger)
			.toHaveAttribute('aria-activedescendant', expect.stringMatching(/option-pear$/));
	});

	it('starts a new search when the typed text matches nothing', async () => {
		render(Harness);
		const trigger = page.getByRole('combobox', { name: 'Fruit' });
		trigger.element().focus();

		await userEvent.keyboard('aaab');

		await expect
			.element(trigger)
			.toHaveAttribute('aria-activedescendant', expect.stringMatching(/option-banana$/));
	});

	it('starts from the chosen item when typed while closed', async () => {
		render(Harness, { value: 'banana' });
		const trigger = page.getByRole('combobox', { name: 'Fruit' });
		trigger.element().focus();

		await userEvent.keyboard('b');

		await expect
			.element(trigger)
			.toHaveAttribute('aria-activedescendant', expect.stringMatching(/option-blueberry$/));
	});
});
