import { afterEach, describe, expect, it } from 'vitest';

import '#lib/styles/index.css';
import './themes/neo-brutalism/index.css';
import './themes/outline/index.css';
import './modes/dark.css';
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
					const ring = computed(`background-color: var(${token})`, 'backgroundColor');
					const main = computed('background-color: var(--bg-main)', 'backgroundColor');
					const shadow = computed(
						`box-shadow: var(--shadow-focus${name === 'destructive' ? '-destructive' : ''})`,
						'boxShadow'
					);

					expect(shadow).toContain(ring);
					if (theme !== 'neo-brutalism') expect(shadow).toContain(main);
				});
			}

			it('keeps the offset shadow of neo-brutalism', async () => {
				await setTheme(theme);
				await setMode(mode);
				const shadow = computed('box-shadow: var(--shadow-focus)', 'boxShadow');

				if (theme === 'neo-brutalism') expect(shadow).toMatch(/\) 6px 6px 0px 0px$/);
				else expect(shadow).not.toMatch(/\) 6px 6px/);
			});
		}
	);
});
