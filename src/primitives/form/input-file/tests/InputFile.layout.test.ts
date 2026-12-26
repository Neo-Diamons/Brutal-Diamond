import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/modes/dark.css';
import Input from '#lib/primitives/form/input/Input.svelte';
import InputFile from '#lib/primitives/form/input-file/InputFile.svelte';

const text = (name: string, content = 'hello') => new File([content], name, { type: 'text/plain' });
const longName = `${'very-long-file-name-'.repeat(8)}.txt`;

const zone = () => document.querySelector('.dropzone') as HTMLElement;
const box = (el: Element) => el.getBoundingClientRect();

describe('InputFile height token', () => {
	it('follows --input-file-height', async () => {
		render(InputFile, { label: 'Resume', style: '--input-file-height: 200px' });
		const host = document.querySelector('.field-group') as HTMLElement;
		host.style.setProperty('--input-file-height', '200px');

		expect(box(zone()).height).toBe(200);
	});
});

describe('InputFile compact border', () => {
	it('is a solid line with a shadow like an input, and a dashed one in the drop zone', async () => {
		render(InputFile, { label: 'Tall' });
		render(InputFile, { label: 'Short', variant: 'compact' });
		render(Input, { id: 'text', label: 'Text' });
		const [tall, short] = Array.from(document.querySelectorAll('.dropzone')).map((el) =>
			getComputedStyle(el)
		);
		const input = getComputedStyle(page.getByLabelText('Text').element());

		expect(tall.borderTopStyle).toBe('dashed');
		expect(short.borderTopStyle).toBe('solid');
		expect(short.borderTopWidth).toBe(input.borderTopWidth);
		expect(short.boxShadow).toBe(input.boxShadow);
	});

	it('takes the focus shadow when focused', async () => {
		render(InputFile, { label: 'Short', variant: 'compact' });
		const resting = getComputedStyle(zone()).boxShadow;

		page.getByLabelText('Short').element().focus();

		await expect.poll(() => getComputedStyle(zone()).boxShadow).not.toBe(resting);
	});
});

describe('InputFile compact variant', () => {
	it('is a single row, much shorter than the drop zone', async () => {
		render(InputFile, { label: 'Tall' });
		render(InputFile, { label: 'Short', variant: 'compact' });

		const [tall, short] = Array.from(document.querySelectorAll('.dropzone')).map(
			(el) => box(el).height
		);

		expect(short).toBeLessThan(tall / 2);
	});

	it.each(['Choose a file', 'Choose files'])(
		'keeps the prompt and the hint on a single line',
		async (prompt) => {
			render(InputFile, {
				label: 'Resume',
				variant: 'compact',
				multiple: prompt === 'Choose files',
				accept: 'image/*,.pdf',
				maxSize: 5 * 1024 * 1024
			});

			const promptEl = page.getByText(prompt).element();
			const hintEl = document.querySelector('.compact .hint') as HTMLElement;
			for (const el of [promptEl, hintEl]) {
				expect(box(el).height).toBeLessThan(parseFloat(getComputedStyle(el).fontSize) * 2);
			}
			expect(box(zone()).height).toBeLessThan(box(promptEl).height * 3);
		}
	);

	it('puts the size right after the name instead of at the far end', async () => {
		render(InputFile, { label: 'Resume', variant: 'compact' });

		await page.getByLabelText('Resume').upload(text('notes.txt'));
		await expect.poll(() => document.querySelector('.file .size')).not.toBeNull();

		const name = box(document.querySelector('.file .name')!);
		const size = box(document.querySelector('.file .size')!);
		expect(size.left - name.right).toBeLessThan(40);
	});

	it('shows a chosen file inline with its remove button and no caption', async () => {
		render(InputFile, { label: 'Resume', variant: 'compact' });

		await page.getByLabelText('Resume').upload(text(longName));

		const area = box(zone());
		const button = box(page.getByRole('button', { name: /Remove/ }).element());
		expect(button.right).toBeLessThanOrEqual(area.right);
		expect(button.top).toBeGreaterThanOrEqual(area.top);
		expect(button.bottom).toBeLessThanOrEqual(area.bottom);
		expect(getComputedStyle(document.querySelector('.caption')!).display).toBe('none');
		expect(getComputedStyle(document.querySelector('.ext')!).display).toBe('none');
	});
});
