import { describe, expect, it } from 'vitest';

import { getShortcut } from '#lib/primitives/video/player/shortcuts';

const free = { isRange: false, isButton: false };

describe('getShortcut', () => {
	it('toggles playback with Space and K', () => {
		expect(getShortcut(' ', free)).toEqual({ type: 'toggle' });
		expect(getShortcut('k', free)).toEqual({ type: 'toggle' });
		expect(getShortcut('K', free)).toEqual({ type: 'toggle' });
	});

	it('leaves Space to a focused button, but not K', () => {
		const button = { isRange: false, isButton: true };

		expect(getShortcut(' ', button)).toBeUndefined();
		expect(getShortcut('k', button)).toEqual({ type: 'toggle' });
	});

	it('seeks by 5 seconds with the arrows and 10 with J and L', () => {
		expect(getShortcut('ArrowLeft', free)).toEqual({ type: 'seek-by', seconds: -5 });
		expect(getShortcut('ArrowRight', free)).toEqual({ type: 'seek-by', seconds: 5 });
		expect(getShortcut('j', free)).toEqual({ type: 'seek-by', seconds: -10 });
		expect(getShortcut('l', free)).toEqual({ type: 'seek-by', seconds: 10 });
	});

	it('mirrors the horizontal arrows right to left', () => {
		const rtl = { ...free, rtl: true };

		expect(getShortcut('ArrowLeft', rtl)).toEqual({ type: 'seek-by', seconds: 5 });
		expect(getShortcut('ArrowRight', rtl)).toEqual({ type: 'seek-by', seconds: -5 });
	});

	it('changes the volume with the up and down arrows', () => {
		expect(getShortcut('ArrowUp', free)).toEqual({ type: 'volume-by', delta: 0.05 });
		expect(getShortcut('ArrowDown', free)).toEqual({ type: 'volume-by', delta: -0.05 });
	});

	it('jumps with Home, End and the digits', () => {
		expect(getShortcut('Home', free)).toEqual({ type: 'seek-to', ratio: 0 });
		expect(getShortcut('End', free)).toEqual({ type: 'seek-to', ratio: 1 });
		expect(getShortcut('0', free)).toEqual({ type: 'seek-to', ratio: 0 });
		expect(getShortcut('5', free)).toEqual({ type: 'seek-to', ratio: 0.5 });
		expect(getShortcut('9', free)).toEqual({ type: 'seek-to', ratio: 0.9 });
	});

	it('mutes with M and goes fullscreen with F', () => {
		expect(getShortcut('m', free)).toEqual({ type: 'mute' });
		expect(getShortcut('F', free)).toEqual({ type: 'fullscreen' });
	});

	it('leaves the arrows, Home, End and digits to a focused slider', () => {
		const range = { isRange: true, isButton: false };

		for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', '5']) {
			expect(getShortcut(key, range)).toBeUndefined();
		}
		expect(getShortcut(' ', range)).toEqual({ type: 'toggle' });
		expect(getShortcut('m', range)).toEqual({ type: 'mute' });
	});

	it('ignores other keys', () => {
		expect(getShortcut('a', free)).toBeUndefined();
		expect(getShortcut('Enter', free)).toBeUndefined();
		expect(getShortcut('10', free)).toBeUndefined();
	});
});
