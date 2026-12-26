import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import './themes/modern/index.css';
import './themes/neo-brutalism/index.css';
import Badge from '#lib/primitives/badge/Badge.svelte';
import Button from '#lib/primitives/button/Button.svelte';
import Checkbox from '#lib/primitives/form/checkbox/Checkbox.svelte';
import Input from '#lib/primitives/form/input/Input.svelte';
import { setTheme } from './theme';

const label = createRawSnippet(() => ({ render: () => '<span>Go</span>' }));
const added: Element[] = [];

/** Adds unlayered CSS, as an app's own stylesheet would. */
function override(css: string): void {
	const style = document.createElement('style');
	style.textContent = css;
	document.head.append(style);
	added.push(style);
}

const styleOf = (el: Element) => getComputedStyle(el);
const button = () => page.getByRole('button', { name: 'Go' }).element();

afterEach(() => {
	added.splice(0).forEach((el) => el.remove());
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe('customising the modern theme', () => {
	it('squares the controls with a --radius override on :root', async () => {
		await setTheme('modern');
		override(':root { --radius: 0px; }');
		render(Button, { children: label });
		render(Input, { label: 'Name' });
		render(Checkbox, { label: 'Agree' });

		for (const el of [
			button(),
			page.getByRole('textbox').element(),
			page.getByRole('checkbox').element()
		]) {
			expect(styleOf(el).borderTopLeftRadius).toBe('0px');
		}
	});

	it('lets one component radius differ from the others', async () => {
		await setTheme('modern');
		override(':root { --button-radius: 3px; }');
		render(Button, { children: label });
		render(Input, { label: 'Name' });

		expect(styleOf(button()).borderTopLeftRadius).toBe('3px');
		expect(styleOf(page.getByRole('textbox').element()).borderTopLeftRadius).toBe('10px');
	});

	it('does not pass its component tokens to a nested theme', async () => {
		await setTheme('modern');
		const nested = document.createElement('div');
		nested.dataset.theme = 'neo-brutalism';
		document.body.append(nested);
		added.push(nested);

		for (const token of ['--button-radius', '--field-bg', '--checkbox-border']) {
			expect(styleOf(document.documentElement).getPropertyValue(token)).not.toBe('');
			expect(styleOf(nested).getPropertyValue(token)).toBe('');
		}
	});
});

describe('corner radius', () => {
	it('lets one component radius differ from the others', () => {
		override(':root { --radius: 8px; --button-radius: 3px; }');
		render(Button, { children: label });
		render(Input, { label: 'Name' });

		expect(styleOf(button()).borderTopLeftRadius).toBe('3px');
		expect(styleOf(page.getByRole('textbox').element()).borderTopLeftRadius).toBe('8px');
	});
});

describe('text colour per accent', () => {
	it('recolours primary fills without touching destructive ones', () => {
		override(':root { --color-on-primary: rgb(0, 128, 0); }');
		render(Button, { children: label });
		render(Badge, { variant: 'destructive', children: label, 'data-testid': 'badge' });

		expect(styleOf(button()).color).toBe('rgb(0, 128, 0)');
		expect(styleOf(page.getByTestId('badge').element()).color).toBe('rgb(255, 255, 255)');
	});

	it('falls back to --color-on-accent', () => {
		override(':root { --color-on-accent: rgb(0, 0, 128); }');
		render(Button, { children: label });

		expect(styleOf(button()).color).toBe('rgb(0, 0, 128)');
	});
});

describe('styling hooks', () => {
	it('names controls with data-part', () => {
		render(Button, { children: label });
		render(Input, { label: 'Name' });
		render(Checkbox, { label: 'Agree' });

		expect(button().getAttribute('data-part')).toBe('button');
		expect(page.getByRole('textbox').element().getAttribute('data-part')).toBe('field');
		expect(page.getByRole('checkbox').element().getAttribute('data-part')).toBe('checkbox');
	});
});
