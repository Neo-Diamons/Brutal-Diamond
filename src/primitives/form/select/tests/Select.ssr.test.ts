import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import SelectTrigger from '#lib/primitives/form/select/SelectTrigger.svelte';
import SelectItem from '#lib/primitives/form/select/SelectItem.svelte';
import SelectContent from '#lib/primitives/form/select/SelectContent.svelte';

describe('Select parts on the server', () => {
	it.each([
		['Select.Trigger', SelectTrigger, {}],
		['Select.Item', SelectItem, { value: 'a' }],
		['Select.Content', SelectContent, {}]
	] as const)('names the missing root when %s is rendered alone', (name, component, props) => {
		const result = render(component as never, { props: props as never });

		expect(() => result.body).toThrow(`${name} must be used inside Select.Root`);
	});
});
