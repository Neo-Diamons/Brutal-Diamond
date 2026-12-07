import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import ComboboxContent from './ComboboxContent.svelte';
import ComboboxGroup from './ComboboxGroup.svelte';
import ComboboxInput from './ComboboxInput.svelte';
import ComboboxItem from './ComboboxItem.svelte';
import Harness from './ComboboxHarness.test.svelte';

describe('Combobox on the server', () => {
	it('renders its groups without the hidden attribute', () => {
		const { body } = render(Harness, { props: {} });

		expect(body).toContain('role="group"');
		expect(body).not.toMatch(/<li[^>]*role="group"[^>]*hidden/);
	});

	it.each([
		['Combobox.Input', ComboboxInput],
		['Combobox.Content', ComboboxContent],
		['Combobox.Item', ComboboxItem],
		['Combobox.Group', ComboboxGroup]
	] as const)('names Combobox.Root when %s is rendered alone', (name, component) => {
		const result = render(component as never, { props: { value: 'a', label: 'A' } as never });

		expect(() => result.body).toThrow(`${name} must be used inside Combobox.Root`);
		expect(() => result.body).not.toThrow(/Select\.Root/);
	});
});
