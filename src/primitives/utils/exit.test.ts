import { describe, expect, it } from 'vitest';

import { parseCssTime, playExit } from './exit';

describe('parseCssTime', () => {
	it('reads seconds', () => {
		expect(parseCssTime('0.3s')).toBe(300);
	});

	it('reads milliseconds', () => {
		expect(parseCssTime(' 150ms ')).toBe(150);
	});

	it('returns 0 for a missing or invalid value', () => {
		expect(parseCssTime('')).toBe(0);
		expect(parseCssTime('none')).toBe(0);
	});
});

describe('playExit', () => {
	it('fades a copy at the same spot, in the top layer, then removes it', async () => {
		const host = document.createElement('div');
		host.style.cssText = 'transform: translate(40px, 40px)';
		host.innerHTML =
			'<div popover="manual" id="original" style="margin:0;inset:auto;top:100px;left:60px;width:80px;height:30px">Body</div>';
		document.body.append(host);
		const original = host.querySelector<HTMLElement>('#original')!;
		original.style.setProperty('--duration-overlay', '200ms');
		original.showPopover();
		const before = original.getBoundingClientRect();

		original.addEventListener('beforetoggle', (event) => {
			if ((event as ToggleEvent).newState === 'closed') playExit(original);
		});
		original.hidePopover();

		const instant = host.querySelector<HTMLElement>('[data-exit-copy]')!;
		expect(instant.getBoundingClientRect().left).toBeCloseTo(before.left, 0);
		expect(instant.getBoundingClientRect().top).toBeCloseTo(before.top, 0);

		await expect.poll(() => host.querySelector('[data-exit-copy]:popover-open')).not.toBeNull();
		const copy = host.querySelector<HTMLElement>('[data-exit-copy]')!;
		const after = copy.getBoundingClientRect();
		expect(copy.matches(':popover-open')).toBe(true);
		expect(after.left).toBe(before.left);
		expect(after.top).toBe(before.top);

		await expect.poll(() => host.querySelector('[data-exit-copy]')).toBeNull();
		host.remove();
	});
});
