import { describe, expect, it, vi } from 'vitest';

import { trackNarrow } from '#lib/utils/narrow/narrow';

describe('trackNarrow', () => {
	it('reads no layout while attaching, then measures, when batched', async () => {
		const element = document.body.appendChild(document.createElement('div'));
		const read = vi.spyOn(element, 'getBoundingClientRect');
		const onchange = vi.fn();

		const detach = trackNarrow('--card-breakpoint', onchange, { batched: true })(element);
		expect(read).not.toHaveBeenCalled();

		await Promise.resolve();
		expect(onchange).toHaveBeenCalledOnce();

		detach?.();
		element.remove();
	});
});
