import { describe, expect, it } from 'vitest';

import * as before from '#lib/primitives/form/select/context';

describe('select context keys', () => {
	it('stay the same when the module is evaluated again, as hot reload does', async () => {
		// @ts-expect-error Vite resolves the query string, TypeScript cannot.
		const after: typeof before = await import('#lib/primitives/form/select/context.ts?reloaded');

		expect(after).not.toBe(before);
		expect(after.SELECT).toBe(before.SELECT);
		expect(after.SELECT_GROUP).toBe(before.SELECT_GROUP);
	});
});
