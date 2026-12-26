import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import NavbarHarness from './harness/Navbar.test.svelte';
import Adjacent from './harness/NavbarAdjacent.test.svelte';
import { link } from './helpers';

describe('borders between current items', () => {
	const startColor = (name: string) =>
		getComputedStyle(link(name).element()).borderInlineStartColor;
	const endColor = (name: string) => getComputedStyle(link(name).element()).borderInlineEndColor;
	const clear = 'rgba(0, 0, 0, 0)';

	it('draws one line between two adjacent current items, not two', async () => {
		render(Adjacent, { first: true, second: true });

		expect(endColor('First')).not.toBe(clear);
		expect(startColor('Second')).toBe(clear);
	});

	it('keeps the outer borders of a run of current items', async () => {
		render(Adjacent, { first: true, second: true, third: true });

		expect(startColor('First')).not.toBe(clear);
		expect(startColor('Second')).toBe(clear);
		expect(startColor('Third')).toBe(clear);
		expect(endColor('Third')).not.toBe(clear);
	});

	it('keeps both borders of a current item beside an ordinary one', async () => {
		render(Adjacent, { first: false, second: true, third: false });

		expect(startColor('Second')).not.toBe(clear);
		expect(endColor('Second')).not.toBe(clear);
	});

	it('keeps the borders of two current items that are not adjacent', async () => {
		render(Adjacent, { first: true, second: false, third: true });

		expect(endColor('First')).not.toBe(clear);
		expect(startColor('Third')).not.toBe(clear);
	});
});

describe('the hover highlight of a navbar item', () => {
	it('only applies where the pointer can hover, so it does not stick after a tap', async () => {
		await render(NavbarHarness);

		const found: string[] = [];
		const walk = (rules: CSSRuleList, media: string) => {
			for (const rule of rules) {
				if (rule instanceof CSSStyleRule && /\.item[^ ,]*:hover/.test(rule.selectorText)) {
					if (rule.style.background.includes('--navbar-item-hover-bg')) found.push(media);
				}
				if ('cssRules' in rule) {
					const inner = rule instanceof CSSMediaRule ? rule.conditionText : media;
					walk(rule.cssRules as CSSRuleList, inner);
				}
			}
		};
		for (const sheet of document.styleSheets) walk(sheet.cssRules, '');

		expect(found).toEqual(['(hover: hover)']);
	});
});
