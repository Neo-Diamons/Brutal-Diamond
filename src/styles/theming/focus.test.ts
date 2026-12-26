import { afterEach, describe, expect, it } from 'vitest';

import '#lib/styles/index.css';
import { readToken, shadowOffset } from '#lib/testing/themes';
import { MODES, THEMES, setMode, setTheme } from './theme';

/** Computed `property` of a throwaway element styled with `css`. */
function computed(css: string, property: 'backgroundColor' | 'boxShadow'): string {
	const probe = document.createElement('div');
	probe.style.cssText = css;
	document.body.append(probe);
	const value = getComputedStyle(probe)[property];
	probe.remove();
	return value;
}

describe('focus shadow', () => {
	afterEach(() => {
		delete document.documentElement.dataset.theme;
		delete document.documentElement.dataset.mode;
	});

	describe.each(THEMES.flatMap((theme) => MODES.map((mode) => [theme, mode] as const)))(
		'%s in %s mode',
		(theme, mode) => {
			for (const [name, token] of [
				['primary', '--bg-primary'],
				['destructive', '--bg-destructive']
			] as const) {
				it(`shows a ${name} ring that is not hidden on a ${name} element`, async () => {
					await setTheme(theme);
					await setMode(mode);
					const suffix = name === 'destructive' ? '-destructive' : '';
					const softRing = `--focus-ring${suffix}-color`;
					const isSoft = !!readToken(softRing);
					const ring = computed(
						`background-color: var(${isSoft ? softRing : token})`,
						'backgroundColor'
					);
					const main = computed('background-color: var(--bg-main)', 'backgroundColor');
					const shadow = computed(`box-shadow: var(--shadow-focus${suffix})`, 'boxShadow');

					expect(shadow).toContain(ring);
					if (!isSoft && !shadowOffset()) expect(shadow).toContain(main);
				});
			}

			it('offsets the focus shadow only in a theme with an offset', async () => {
				await setTheme(theme);
				await setMode(mode);
				const shadow = computed('box-shadow: var(--shadow-focus)', 'boxShadow');

				const size = shadowOffset() * 1.5;
				if (size) expect(shadow).toContain(`${size}px ${size}px 0px 0px`);
				else expect(shadow).not.toContain('6px 6px');
			});
		}
	);
});
