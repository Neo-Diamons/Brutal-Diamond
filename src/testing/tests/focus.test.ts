import { describe, expect, it } from 'vitest';

import { tabTo } from '#lib/testing/focus';

describe('tabTo', () => {
	it('fails when Tab never reaches the element', async () => {
		const unreachable = document.createElement('div');
		document.body.append(unreachable);

		try {
			await expect(tabTo(unreachable, 2)).rejects.toThrow('Tab never reached the element');
		} finally {
			unreachable.remove();
		}
	});
});
