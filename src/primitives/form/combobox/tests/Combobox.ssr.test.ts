import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import ComboboxContent from '#lib/primitives/form/combobox/ComboboxContent.svelte';
import ComboboxGroup from '#lib/primitives/form/combobox/ComboboxGroup.svelte';
import ComboboxInput from '#lib/primitives/form/combobox/ComboboxInput.svelte';
import ComboboxItem from '#lib/primitives/form/combobox/ComboboxItem.svelte';
import Harness from './harness/Combobox.test.svelte';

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
