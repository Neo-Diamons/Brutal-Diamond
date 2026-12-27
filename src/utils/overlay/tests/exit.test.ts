import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';

import { parseCssTime, playExit } from '#lib/utils/overlay/exit';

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
		onTestFinished(() => host.remove());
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
	});

	it('keeps the full size of a popover closed while it is scaled down', () => {
		const host = document.createElement('div');
		host.innerHTML =
			'<div popover="manual" style="margin:0;inset:auto;top:50px;left:50px;width:80px;height:30px;transform:scale(0.5)">Body</div>';
		document.body.append(host);
		onTestFinished(() => host.remove());
		const original = host.querySelector<HTMLElement>('[popover]')!;
		original.style.setProperty('--duration-overlay', '300ms');
		original.showPopover();

		playExit(original);

		const copy = host.querySelector<HTMLElement>('[data-exit-copy]')!;
		expect(copy.offsetWidth).toBe(original.offsetWidth);
		expect(copy.offsetHeight).toBe(original.offsetHeight);
		expect(copy.getBoundingClientRect().left).toBeCloseTo(original.getBoundingClientRect().left, 0);
	});

	describe('edge cases', () => {
		const hosts: HTMLElement[] = [];
		const makePopover = (html = 'Body') => {
			const host = document.createElement('div');
			host.innerHTML = `<div popover="manual" id="original" style="margin:0;inset:auto;top:50px;left:50px;width:80px;height:30px">${html}</div>`;
			document.body.append(host);
			hosts.push(host);
			const original = host.querySelector<HTMLElement>('#original')!;
			original.style.setProperty('--duration-overlay', '300ms');
			original.showPopover();
			return { host, original };
		};
		const copyIn = (host: HTMLElement) => host.querySelector<HTMLElement>('[data-exit-copy]');

		afterEach(() => {
			vi.restoreAllMocks();
			hosts.splice(0).forEach((host) => host.remove());
		});

		it('does nothing when the duration is zero', () => {
			const { host, original } = makePopover();
			original.style.setProperty('--duration-overlay', '0s');

			playExit(original);

			expect(copyIn(host)).toBeNull();
		});

		it('does nothing for an element that has no parent element', () => {
			const holder = document.createElement('div');
			const shadow = holder.attachShadow({ mode: 'open' });
			const orphan = document.createElement('div');
			orphan.style.setProperty('--duration-overlay', '300ms');
			shadow.append(orphan);
			document.body.append(holder);
			hosts.push(holder);
			const animate = vi.spyOn(Element.prototype, 'animate');

			playExit(orphan);

			expect(animate).not.toHaveBeenCalled();
			expect(shadow.querySelector('[data-exit-copy]')).toBeNull();
		});

		it('hides the copy from assistive tech, makes it inert and strips every id', () => {
			const { host, original } = makePopover('<span id="inner">Body</span>');

			playExit(original);

			const copy = copyIn(host)!;
			expect(copy.getAttribute('aria-hidden')).toBe('true');
			expect(copy.hasAttribute('inert')).toBe(true);
			expect(copy.id).toBe('');
			expect(copy.querySelector('[id]')).toBeNull();
			expect(document.querySelectorAll('#original, #inner')).toHaveLength(2);
		});

		it('scales the copy down as it fades', () => {
			const { original } = makePopover();
			const animate = vi.spyOn(Element.prototype, 'animate');

			playExit(original, { scale: 0.5 });

			const keyframes = animate.mock.calls[0][0] as Keyframe[];
			expect(keyframes.at(-1)).toMatchObject({ opacity: 0, transform: 'scale(0.5)' });
			expect(animate.mock.calls[0][1]).toMatchObject({ duration: 300 });
		});

		it('leaves the copy in place, unpromoted, when the browser refuses to show it', async () => {
			const { host, original } = makePopover();
			const show = vi.spyOn(HTMLElement.prototype, 'showPopover').mockImplementation(() => {
				throw new DOMException('refused', 'InvalidStateError');
			});

			playExit(original);
			const copy = copyIn(host)!;
			await expect.poll(() => show.mock.calls.length).toBeGreaterThan(0);

			expect(copy.isConnected).toBe(true);
			expect(copy.hasAttribute('popover')).toBe(false);
			expect(copy.style.position).toBe('fixed');
		});

		it('does not promote a copy that has already been removed', () => {
			vi.useFakeTimers();
			onTestFinished(() => {
				vi.useRealTimers();
			});
			const { host, original } = makePopover();
			const show = vi.spyOn(HTMLElement.prototype, 'showPopover');

			playExit(original);
			copyIn(host)!.remove();
			vi.runAllTimers();

			expect(show).not.toHaveBeenCalled();
		});

		it('removes the copy once its animation is cancelled', async () => {
			const { host, original } = makePopover();

			playExit(original);
			copyIn(host)!
				.getAnimations()
				.forEach((animation) => animation.cancel());

			await expect.poll(() => copyIn(host)).toBeNull();
		});
	});
});
