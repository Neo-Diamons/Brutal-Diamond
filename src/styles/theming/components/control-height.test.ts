/// <reference types="vite/client" />
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'vitest-browser-svelte';

import '@fontsource-variable/karla';
import '#lib/styles/index.css';
import { readToken } from '#lib/testing/themes';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import AccordionItem from '#lib/primitives/accordion/AccordionItem.svelte';
import AccordionBadgeHarness from '#lib/primitives/accordion/tests/harness/AccordionBadge.test.svelte';
import Button from '#lib/primitives/button/Button.svelte';
import Input from '#lib/primitives/form/input/Input.svelte';
import Select from '#lib/primitives/form/select/SelectNative.svelte';
import SelectParts from '#lib/primitives/form/select/tests/harness/SelectSize.test.svelte';
import Textarea from '#lib/primitives/form/textarea/Textarea.svelte';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';

const height = (el: Element) => el.getBoundingClientRect().height;

const renderControls = async () => {
	await document.fonts.load('13px "Karla Variable"');
	await document.fonts.load('bold 13px "Karla Variable"');
	render(Input, { id: 'a', label: 'Text' });
	render(Select, { id: 'b', label: 'Choice', options: [{ value: 'x', label: 'X' }] });
	render(Textarea, { id: 'c', label: 'Notes', rows: 1 });
	render(InputFile, { id: 'd', label: 'File', variant: 'compact' });
	render(Button, { children: createRawSnippet(() => ({ render: () => '<span>Go</span>' })) });
};

afterEach(() => {
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe.each(THEMES)('control height in the %s theme', (theme) => {
	it('is the same for buttons, inputs and selects, and the minimum for textareas', async () => {
		await setTheme(theme);
		await renderControls();

		const button = height(page.getByRole('button', { name: 'Go' }).element());

		expect(height(page.getByLabelText('Text').element())).toBe(button);
		expect(height(page.getByLabelText('Choice').element())).toBe(button);
		expect(height(page.getByLabelText('Notes').element())).toBe(button);
		expect(height(document.querySelector('.dropzone.compact')!)).toBe(button);
	});
});

describe.each(THEMES)('composed select trigger in the %s theme', (theme) => {
	it('is as tall as a button and leaves the same room below as a field, icon and badge included', async () => {
		await setTheme(theme);
		await renderControls();
		render(SelectParts);

		const button = page.getByRole('button', { name: 'Go' }).element();
		const trigger = page.getByRole('combobox', { name: 'Mixed' }).element();

		expect(height(trigger)).toBe(height(button));
		expect(getComputedStyle(trigger.parentElement!).marginBottom).toBe(
			getComputedStyle(page.getByLabelText('Text').element()).marginBottom
		);
	});
});

describe.each(THEMES)('collapsed accordion item in the %s theme', (theme) => {
	const label = (text: string) =>
		createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

	it('is as tall as a button, with or without a badge in the header', async ({ skip }) => {
		await setTheme(theme);
		skip(!!readToken('--accordion-summary-padding'));
		await document.fonts.load('bold 13px "Karla Variable"');
		render(Button, { children: label('Go') });
		render(AccordionItem, { title: 'Plain', 'data-testid': 'plain', children: label('Body') });
		render(AccordionItem, {
			title: 'Badged',
			'data-testid': 'badged',
			aside: createRawSnippet(() => ({ render: () => '<span class="b">FAILED</span>' })),
			children: label('Body')
		});

		const button = height(page.getByRole('button', { name: 'Go' }).element());

		expect(height(page.getByTestId('plain').element())).toBe(button);
		expect(height(page.getByTestId('badged').element())).toBe(button);
	});

	it('stays as tall as a button with a real Badge in the header', async ({ skip }) => {
		await setTheme(theme);
		skip(!!readToken('--accordion-summary-padding'));
		await document.fonts.load('bold 13px "Karla Variable"');
		render(Button, { children: label('Go') });
		render(AccordionBadgeHarness, {});

		const button = height(page.getByRole('button', { name: 'Go' }).element());

		expect(height(page.getByTestId('with-badge').element())).toBe(button);
	});
});

describe.each(THEMES)('compact file input in the %s theme', (theme) => {
	it('stays as tall as a button when it holds a file', async () => {
		await setTheme(theme);
		await renderControls();
		const button = height(page.getByRole('button', { name: 'Go' }).element());
		const compact = () => height(document.querySelector('.dropzone.compact')!);
		const upload = (file: File) => page.getByLabelText('File').upload(file);

		expect(compact()).toBe(button);

		await upload(new File(['x'], 'notes.txt', { type: 'text/plain' }));
		await expect.poll(() => document.querySelector('.file'), { timeout: 5000 }).not.toBeNull();
		expect(compact()).toBe(button);

		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = 40;
		canvas.getContext('2d')!.fillRect(0, 0, 40, 40);
		const png = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!)));
		await upload(new File([png], 'dot.png', { type: 'image/png' }));
		await expect.poll(() => document.querySelector('.file img'), { timeout: 5000 }).not.toBeNull();

		expect(compact()).toBe(button);
		const zone = document.querySelector('.dropzone.compact')!.getBoundingClientRect();
		const thumb = document.querySelector('.file img')!.getBoundingClientRect();
		expect(thumb.top).toBeGreaterThanOrEqual(zone.top);
		expect(thumb.bottom).toBeLessThanOrEqual(zone.bottom);
	});

	it('stays as tall as a button with a progress bar and a long file name', async () => {
		await setTheme(theme);
		await document.fonts.load('bold 13px "Karla Variable"');
		render(Button, { children: createRawSnippet(() => ({ render: () => '<span>Go</span>' })) });
		render(InputFile, {
			label: 'Resume',
			variant: 'compact',
			status: () => ({ progress: 40 })
		});
		const button = height(page.getByRole('button', { name: 'Go' }).element());
		const zone = () => document.querySelector('.dropzone.compact')!;

		expect(height(zone())).toBe(button);

		const longName = `${'very-long-file-name-'.repeat(8)}.txt`;
		await page.getByLabelText('Resume').upload(new File(['x'], longName, { type: 'text/plain' }));
		await expect.poll(() => document.querySelector('.file'), { timeout: 5000 }).not.toBeNull();

		expect(height(zone())).toBe(button);
		const row = document.querySelector('.file')!.getBoundingClientRect();
		expect(row.top).toBeGreaterThanOrEqual(zone().getBoundingClientRect().top);
		expect(row.bottom).toBeLessThanOrEqual(zone().getBoundingClientRect().bottom);
	});
});

describe.each(THEMES)('button with an icon in the %s theme', (theme) => {
	it('is as tall as a button without one', async () => {
		await setTheme(theme);
		const label = (text: string) =>
			createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
		render(Button, { children: label('Go') });
		render(Button, { children: label('Plain') });

		const withIcon = page.getByRole('button', { name: 'Go' }).element();
		const plain = page.getByRole('button', { name: 'Plain' }).element();
		const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		icon.setAttribute('viewBox', '0 0 32 32');
		icon.setAttribute('width', '64');
		icon.setAttribute('height', '64');
		withIcon.prepend(icon);

		expect(height(withIcon)).toBe(height(plain));
		expect(icon.getBoundingClientRect().height).toBeGreaterThan(
			parseFloat(getComputedStyle(withIcon).fontSize)
		);
	});
});

describe.each(THEMES)('control spacing in the %s theme', (theme) => {
	it('leaves the same room under every control', async () => {
		await setTheme(theme);
		await renderControls();

		const below = (el: Element) => getComputedStyle(el).marginBottom;
		const field = below(page.getByLabelText('Text').element());

		expect(below(page.getByRole('button', { name: 'Go' }).element())).toBe('0px');
		expect(below(page.getByLabelText('Choice').element().parentElement!)).toBe(field);
		expect(below(page.getByLabelText('Notes').element())).toBe(field);
	});
});

describe.each(THEMES)('nested colour mode inside the %s theme', (theme) => {
	it('keeps the theme tokens', async () => {
		await setTheme(theme);
		const scope = document.createElement('div');
		scope.dataset.mode = 'dark';
		document.body.append(scope);

		try {
			const read = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name);
			for (const name of [
				'--shadow-offset',
				'--border-width-thin',
				'--border-outline-style',
				'--margin-button',
				'--font-weight-regular',
				'--tracking-wide'
			]) {
				expect(read(scope, name)).toBe(read(document.documentElement, name));
			}
		} finally {
			scope.remove();
		}
	});
});
