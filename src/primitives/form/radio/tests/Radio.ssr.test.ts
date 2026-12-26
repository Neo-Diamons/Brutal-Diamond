import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import RadioItem from '#lib/primitives/form/radio/RadioItem.svelte';

describe('Radio parts on the server', () => {
	it('names the missing root when an item is rendered alone', () => {
		const result = render(RadioItem, { props: { value: 'a' } });

		expect(() => result.body).toThrow('Radio.Item must be used inside Radio.Root');
	});
});
