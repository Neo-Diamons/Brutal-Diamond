import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';

import '#lib/styles/index.css';
import { setTheme } from '#lib/styles/theming/theme';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Input from './Input.svelte';

describe('Input', () => {
	it('shows the focus shadow instead of the default ring on keyboard focus', async () => {
		const unpin = pinFocusTokens();
		try {
			render(Input, { label: 'Name' });
			const input = page.getByRole('textbox', { name: 'Name' }).element();
			expect(hasFocusShadow(input)).toBe(false);

			await tabTo(input);

			await vi.waitFor(() => expect(hasFocusShadow(input)).toBe(true));
			expect(hidesDefaultRing(input)).toBe(true);
		} finally {
			unpin();
		}
	});

	it('associates the label with the input through id', async () => {
		render(Input, { id: 'url', label: 'Target URL' });
		await expect.element(page.getByRole('textbox', { name: /Target URL/ })).toBeInTheDocument();
	});

	it('labels the input without an id', async () => {
		render(Input, { label: 'Name' });
		await expect.element(page.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
	});

	it('renders a bare input without a label or an icon', async () => {
		render(Input, { 'aria-label': 'Bare' });

		await expect.element(page.getByRole('textbox', { name: 'Bare' })).toBeVisible();
		expect(document.querySelector('label')).toBeNull();
		expect(document.querySelector('.control')).toBeNull();
	});

	it('replaces a blank id with a generated one', async () => {
		render(Input, { id: '  ', label: 'Name' });
		await expect.element(page.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
	});

	it('gives each unlabelled-id input its own id', async () => {
		render(Input, { label: 'First' });
		render(Input, { label: 'Second' });
		const first = page.getByRole('textbox', { name: 'First' }).element().id;
		const second = page.getByRole('textbox', { name: 'Second' }).element().id;
		expect(first).not.toBe('');
		expect(first).not.toBe(second);
	});

	it('reflects typed text in its value', async () => {
		render(Input, { placeholder: 'name' });
		const input = page.getByRole('textbox');

		await input.fill('diamond');

		await expect.element(input).toHaveValue('diamond');
	});

	it('marks a required input and its label', async () => {
		render(Input, { id: 'url', label: 'Target URL', required: true });

		await expect.element(page.getByRole('textbox', { name: /Target URL/ })).toBeRequired();
		expect(document.querySelector('label[for="url"] .required')).not.toBeNull();
	});

	it('does not mark an optional input', async () => {
		render(Input, { id: 'note', label: 'Note' });

		await expect.element(page.getByRole('textbox', { name: 'Note' })).not.toBeRequired();
		expect(document.querySelector('label[for="note"] .required')).toBeNull();
	});

	it('greys its border and drops its shadow when disabled, like a disabled button', async () => {
		render(Input, {
			placeholder: 'x',
			disabled: true,
			style: '--color-border-disabled: rgb(1, 2, 3); --shadow-none: 0 0 0 rgb(7, 7, 7)'
		});

		const style = getComputedStyle(page.getByRole('textbox').element());
		expect(style.borderTopColor).toBe('rgb(1, 2, 3)');
		expect(style.boxShadow).toBe('rgb(7, 7, 7) 0px 0px 0px 0px');
	});

	describe('icon', () => {
		const icon = createRawSnippet(() => ({
			render: () => '<svg data-testid="glyph" viewBox="0 0 24 24"></svg>'
		}));

		it('draws the icon inside the field, hidden from assistive technology', async () => {
			render(Input, { label: 'Search', icon });

			const glyph = page.getByTestId('glyph').element();

			expect(glyph.closest('[aria-hidden="true"]')).not.toBeNull();
			await expect.element(page.getByRole('textbox', { name: 'Search' })).toBeVisible();
		});

		it('keeps the text clear of the icon', async () => {
			render(Input, { label: 'Search', icon });

			const input = page.getByRole('textbox', { name: 'Search' }).element();
			const glyph = page.getByTestId('glyph').element();
			const textStart =
				input.getBoundingClientRect().left + parseFloat(getComputedStyle(input).paddingLeft);

			expect(glyph.getBoundingClientRect().right).toBeLessThanOrEqual(textStart);
		});

		it('centres the icon vertically in the field', async () => {
			render(Input, { label: 'Search', icon });

			const input = page.getByRole('textbox', { name: 'Search' }).element().getBoundingClientRect();
			const glyph = page.getByTestId('glyph').element().getBoundingClientRect();

			expect(Math.abs(glyph.top + glyph.height / 2 - (input.top + input.height / 2))).toBeLessThan(
				2
			);
		});

		it.each(['hover', 'focus'] as const)(
			'moves the icon with the field on %s in neo-brutalism',
			async (action) => {
				await setTheme('neo-brutalism');
				render(Input, { label: 'Search', icon });
				const input = page.getByRole('textbox', { name: 'Search' });
				const glyph = page.getByTestId('glyph').element();
				const inputBefore = input.element().getBoundingClientRect();
				const glyphBefore = glyph.getBoundingClientRect();

				if (action === 'hover') await input.hover();
				else await input.click();

				const shift = (element: Element, before: DOMRect) =>
					Math.round(element.getBoundingClientRect().left - before.left);

				await expect.poll(() => shift(input.element(), inputBefore)).not.toBe(0);
				await expect
					.poll(() => shift(glyph, glyphBefore))
					.toBe(shift(input.element(), inputBefore));
				await setTheme('base');
			}
		);

		it('leaves a field without icon untouched', async () => {
			render(Input, { label: 'Name' });

			await expect
				.element(page.getByRole('textbox', { name: 'Name' }))
				.not.toHaveClass('with-icon');
		});
	});

	it('shows a distinct border and focus shadow while invalid', async () => {
		const screen = await render(Input, { label: 'Name' });
		const control = page.getByRole('textbox', { name: 'Name' }).element() as HTMLElement;
		control.focus();
		const valid = getComputedStyle(control);
		const validBorder = valid.borderColor;
		const validShadow = valid.boxShadow;

		await screen.rerender({ label: 'Name', 'aria-invalid': 'true' });

		await expect.poll(() => getComputedStyle(control).borderColor).not.toBe(validBorder);
		await expect.poll(() => getComputedStyle(control).boxShadow).not.toBe(validShadow);
	});

	describe('revealable password', () => {
		it('hides the text until the user shows it', async () => {
			render(Input, { label: 'Token', type: 'password', revealable: true, value: 'secret' });
			const field = page.getByLabelText('Token');
			const toggle = page.getByRole('button', { name: 'Show password' });

			await expect.element(field).toHaveAttribute('type', 'password');
			await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');

			await toggle.click();

			await expect.element(field).toHaveAttribute('type', 'text');
			await expect.element(field).toHaveValue('secret');
			await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');

			await toggle.click();

			await expect.element(field).toHaveAttribute('type', 'password');
		});

		it.each(['neo-brutalism', 'outline'] as const)(
			'keeps the hover effect of the field while the pointer is on the button in %s',
			async (theme) => {
				await setTheme(theme);
				render(Input, { label: 'Token', type: 'password', revealable: true });
				const input = page.getByLabelText('Token');
				const read = async () => {
					const element = input.element();
					await expect
						.poll(() => element.parentElement!.getAnimations({ subtree: true }).length)
						.toBe(0);
					return [
						getComputedStyle(element.parentElement!).transform,
						getComputedStyle(element).boxShadow
					];
				};

				await input.hover();
				const onField = await read();
				await page.getByRole('button', { name: 'Show password' }).hover();

				expect(await read()).toEqual(onField);
			}
		);

		it('has no button by default', async () => {
			render(Input, { label: 'Token', type: 'password' });

			await expect.element(page.getByLabelText('Token')).toBeVisible();
			expect(document.querySelector('button')).toBeNull();
		});

		it('has no button on another type', async () => {
			render(Input, { label: 'Email', type: 'email', revealable: true });

			await expect.element(page.getByLabelText('Email')).toBeVisible();
			expect(document.querySelector('button')).toBeNull();
		});

		it('disables the button with the field', async () => {
			render(Input, { label: 'Token', type: 'password', revealable: true, disabled: true });

			await expect.element(page.getByRole('button', { name: 'Show password' })).toBeDisabled();
		});

		it('keeps the text clear of the button', async () => {
			render(Input, { label: 'Token', type: 'password', revealable: true });

			const input = page.getByLabelText('Token').element();
			const toggle = page.getByRole('button', { name: 'Show password' }).element();
			const textEnd =
				input.getBoundingClientRect().right - parseFloat(getComputedStyle(input).paddingRight);

			expect(toggle.getBoundingClientRect().left).toBeGreaterThanOrEqual(textEnd - 1);
		});
	});
});
