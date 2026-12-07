import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import Harness from './ComboboxHarness.test.svelte';

describe('Combobox on the server', () => {
	it('renders its groups without the hidden attribute', () => {
		const { body } = render(Harness, { props: {} });

		expect(body).toContain('role="group"');
		expect(body).not.toMatch(/<li[^>]*role="group"[^>]*hidden/);
	});
});
