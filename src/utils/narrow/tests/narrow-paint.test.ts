import { describe, expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';

import '#lib/styles/index.css';
import Harness from './harness/Narrow.test.svelte';

describe('the first frame of a narrow container', () => {
	it('is measured before the browser can paint', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		const component = mount(Harness, { target, props: { width: '20rem' } });
		const narrow = () => target.querySelector('.card')!.hasAttribute('data-narrow');

		flushSync();
		await tick();
		const beforeFrame = narrow();
		await new Promise(requestAnimationFrame);
		const atFirstFrame = narrow();

		unmount(component);
		target.remove();
		expect([beforeFrame, atFirstFrame]).toEqual([true, true]);
	});
});
