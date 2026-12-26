import { afterEach, describe, expect, it, vi } from 'vitest';

import {
	distanceToEnd,
	endNotifier,
	pixels,
	scrollParent,
	scrollPosition,
	trackScroll
} from '#lib/utils/scroll/scroll';

const attached: HTMLElement[] = [];

function place(html: string): HTMLElement {
	const host = document.createElement('div');
	host.innerHTML = html;
	document.body.append(host);
	attached.push(host);
	return host;
}

afterEach(() => {
	attached.splice(0).forEach((host) => host.remove());
});

describe('pixels', () => {
	it('reads a length in pixels', () => {
		expect(pixels('12.5px')).toBe(12.5);
	});

	it('treats keywords as zero', () => {
		expect(pixels('normal')).toBe(0);
		expect(pixels('')).toBe(0);
	});
});

describe('scrollParent', () => {
	it('finds the nearest scrolling ancestor', () => {
		const host = place(
			'<div id="outer" style="overflow-y: auto"><div id="inner" style="overflow-y: scroll"><p></p></div></div>'
		);

		expect(scrollParent(host.querySelector('p')!)?.id).toBe('inner');
	});

	it('returns nothing when no ancestor scrolls', () => {
		const host = place('<div><p></p></div>');

		expect(scrollParent(host.querySelector('p')!)).toBeUndefined();
	});
});

describe('scrollPosition', () => {
	it('measures against the scroller viewport', () => {
		const host = place(
			'<div id="s" style="block-size: 100px; overflow-y: auto"><div style="block-size: 300px"></div><p style="margin: 0">x</p></div>'
		);
		const scroller = host.querySelector<HTMLElement>('#s')!;
		const target = host.querySelector('p')!;
		scroller.scrollTop = 50;

		const { offset, viewport } = scrollPosition(target, scroller);

		expect(viewport).toBe(100);
		expect(offset).toBe(250);
	});

	it('measures against the page without a scroller', () => {
		const host = place('<p style="margin: 0">x</p>');

		expect(scrollPosition(host.querySelector('p')!, undefined).viewport).toBe(window.innerHeight);
	});
});

describe('trackScroll', () => {
	it('calls back at once, on scroll, and stops when released', () => {
		const host = place(
			'<div id="s" style="block-size: 100px; overflow-y: auto"><div style="block-size: 300px"></div></div>'
		);
		const scroller = host.querySelector<HTMLElement>('#s')!;
		const callback = vi.fn();

		const stop = trackScroll(scroller.firstElementChild as HTMLElement, scroller, callback);
		expect(callback).toHaveBeenCalledTimes(1);

		scroller.dispatchEvent(new Event('scroll'));
		expect(callback).toHaveBeenCalledTimes(2);

		stop();
		scroller.dispatchEvent(new Event('scroll'));
		expect(callback).toHaveBeenCalledTimes(2);
	});
});

describe('pixels edge cases', () => {
	it('reads decimals, negatives and an empty string', () => {
		expect(pixels('1.5px')).toBe(1.5);
		expect(pixels('-5px')).toBe(-5);
		expect(pixels('')).toBe(0);
		expect(pixels('auto')).toBe(0);
	});
});

describe('scrollParent edge cases', () => {
	it('ignores hidden and visible overflow', () => {
		const host = place(
			'<div style="overflow-y: hidden"><div style="overflow-y: visible"><div id="e"></div></div></div>'
		);

		expect(scrollParent(host.querySelector<HTMLElement>('#e')!)).toBeUndefined();
	});

	it('counts a horizontal scroller, whose vertical overflow computes to auto', () => {
		const host = place('<div id="x" style="overflow-x: auto"><div id="e"></div></div>');

		expect(scrollParent(host.querySelector<HTMLElement>('#e')!)).toBe(host.querySelector('#x'));
	});

	it('accepts overflow scroll and skips the element itself', () => {
		const host = place(
			'<div id="outer" style="overflow-y: scroll"><div id="inner" style="overflow-y: auto"><div id="e"></div></div></div>'
		);

		expect(scrollParent(host.querySelector<HTMLElement>('#e')!)).toBe(host.querySelector('#inner'));
		expect(scrollParent(host.querySelector<HTMLElement>('#inner')!)).toBe(
			host.querySelector('#outer')
		);
	});
});

describe('trackScroll edge cases', () => {
	it('listens to the page without a scroller', () => {
		const host = place('<div style="block-size: 10px"></div>');
		const callback = vi.fn();

		const stop = trackScroll(host, undefined, callback);
		window.dispatchEvent(new Event('scroll'));
		expect(callback).toHaveBeenCalledTimes(2);

		stop();
		window.dispatchEvent(new Event('scroll'));
		expect(callback).toHaveBeenCalledTimes(2);
	});

	it('calls back once the element or the scroller changes size', async () => {
		const host = place(
			'<div id="s" style="block-size: 100px; overflow-y: auto"><div id="e" style="block-size: 50px"></div></div>'
		);
		const scroller = host.querySelector<HTMLElement>('#s')!;
		const element = host.querySelector<HTMLElement>('#e')!;
		const callback = vi.fn();
		const stop = trackScroll(element, scroller, callback);
		await vi.waitFor(() => expect(callback.mock.calls.length).toBeGreaterThanOrEqual(1));
		await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
		const before = callback.mock.calls.length;

		element.style.blockSize = '80px';
		await vi.waitFor(() => expect(callback.mock.calls.length).toBeGreaterThan(before));
		const afterElement = callback.mock.calls.length;

		scroller.style.blockSize = '200px';
		await vi.waitFor(() => expect(callback.mock.calls.length).toBeGreaterThan(afterElement));

		stop();
	});

	it('does not call back after being released while a resize is pending', async () => {
		const host = place('<div id="e" style="block-size: 50px"></div>');
		const element = host.querySelector<HTMLElement>('#e')!;
		const callback = vi.fn();
		const stop = trackScroll(element, undefined, callback);
		await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
		const before = callback.mock.calls.length;

		element.style.blockSize = '90px';
		await new Promise((resolve) => setTimeout(resolve, 0));
		stop();
		await new Promise((resolve) => setTimeout(resolve, 50));

		expect(callback.mock.calls.length).toBe(before);
	});
});

describe('endNotifier edge cases', () => {
	it('does not report again for the same count after leaving the zone', () => {
		const notify = endNotifier();

		expect(notify(true, 10)).toBe(true);
		expect(notify(false, 10)).toBe(false);
		expect(notify(true, 10)).toBe(false);
	});

	it('reports again for a shorter list', () => {
		const notify = endNotifier();

		expect(notify(true, 10)).toBe(true);
		expect(notify(true, 4)).toBe(true);
	});

	it('does not consume a count while the end is far', () => {
		const notify = endNotifier();

		expect(notify(false, 10)).toBe(false);
		expect(notify(true, 10)).toBe(true);
	});

	it('keeps separate notifiers independent', () => {
		const first = endNotifier();
		const second = endNotifier();

		expect(first(true, 5)).toBe(true);
		expect(second(true, 5)).toBe(true);
	});
});

describe('distanceToEnd edge cases', () => {
	it('is negative once the end is inside the viewport', () => {
		const host = place(
			'<div id="s" style="block-size: 100px; overflow-y: auto"><div id="e" style="block-size: 40px"></div></div>'
		);

		expect(
			distanceToEnd(host.querySelector<HTMLElement>('#e')!, host.querySelector<HTMLElement>('#s')!)
		).toBe(-60);
	});

	it('measures against the window without a scroller', () => {
		const host = place('<div id="e" style="block-size: 10px"></div>');
		const element = host.querySelector<HTMLElement>('#e')!;
		const expected = element.getBoundingClientRect().bottom - window.innerHeight;

		expect(distanceToEnd(element, undefined)).toBeCloseTo(expected);
	});
});

describe('endNotifier', () => {
	it('reports once for each number of items', () => {
		const notify = endNotifier();

		expect(notify(false, 10)).toBe(false);
		expect(notify(true, 10)).toBe(true);
		expect(notify(true, 10)).toBe(false);
		expect(notify(true, 20)).toBe(true);
	});

	it('ignores an empty list', () => {
		expect(endNotifier()(true, 0)).toBe(false);
	});
});

describe('distanceToEnd', () => {
	it('measures the end below the viewport of the scroller', () => {
		const host = place(
			'<div id="s" style="block-size: 100px; overflow-y: auto"><div id="e" style="block-size: 300px"></div></div>'
		);
		const scroller = host.querySelector<HTMLElement>('#s')!;
		const element = host.querySelector<HTMLElement>('#e')!;

		expect(distanceToEnd(element, scroller)).toBe(200);
		scroller.scrollTo({ top: 200 });
		expect(distanceToEnd(element, scroller)).toBe(0);
	});
});
