import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import '#lib/styles/index.css';
import Harness from '#lib/primitives/layout/tests/harness/Layout.test.svelte';
import Modal from './harness/ShellModal.test.svelte';
import { sidebar, rail, toggle } from './helpers';

describe('a sidebar that unmounts while open', () => {
	const main = () => ({
		element: () => page.getByRole('main', { includeHidden: true }).element() as HTMLElement
	});

	it('hands the page back on a narrow shell', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(sidebar()).toBeVisible();
		expect(main().element().inert).toBe(true);

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await expect.poll(() => main().element().inert).toBe(false);
	});

	it('keeps the main content usable on a wide shell', async () => {
		render(Harness, { width: '64rem' });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		expect(main().element().inert).toBe(false);
	});

	it('leaves no floating state behind when it was already closed', async () => {
		render(Harness, { width: '24rem', open: false });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		expect(main().element().inert).toBe(false);
	});

	it('still lets the rail select sections without a sidebar', async () => {
		render(Harness, { width: '24rem' });
		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		await page.getByRole('button', { name: 'Projects' }).click();

		await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
		expect(main().element().inert).toBe(false);
	});

	it('floats again, and makes the content inert again, when a sidebar is mounted back', async () => {
		render(Harness, { width: '24rem', sidebar: false, open: true });
		expect(main().element().inert).toBe(false);

		cleanup();
		render(Harness, { width: '24rem' });

		await expect.element(sidebar()).toBeVisible();
		expect(main().element().inert).toBe(true);
	});

	it('does not let a stale sidebar remove the region of its replacement', async () => {
		render(Harness, { width: '24rem' });
		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);

		await page.getByRole('button', { name: 'Remove rail' }).click();

		await expect.element(toggle()).toHaveAttribute('aria-controls', sidebar().element().id);
	});

	it('closes the scrim along with the sidebar', async () => {
		render(Harness, { width: '24rem' });

		await page.getByRole('button', { name: 'Remove sidebar' }).click();

		const scrim = page.getByTestId('root').element().querySelector('.scrim') as HTMLElement;
		await expect.poll(() => getComputedStyle(scrim).display).toBe('none');
	});
});

describe('closing the floating sidebar from the keyboard', () => {
	it('closes the floating sidebar with Escape', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
	});

	it('gives the focus back to the control that opens the sidebar', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(toggle()).toHaveFocus();
	});

	it('leaves a sidebar beside the content alone on Escape', async () => {
		render(Harness, { width: '64rem', railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('true');
	});

	it('ignores Escape when the sidebar is already closed', async () => {
		render(Harness, { width: '24rem', open: false, railToggle: true });
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('false');
	});

	it('ignores an Escape that something else already handled', async () => {
		render(Harness, { width: '24rem', railToggle: true });
		const stop = (event: Event) => event.preventDefault();
		toggle().element().addEventListener('keydown', stop);
		toggle().element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(page.getByTestId('open')).toHaveTextContent('true');
	});
});

describe('the floating sidebar as a modal', () => {
	const main = () => page.getByRole('main');
	const isInert = (locator: { element: () => Element }) => (locator.element() as HTMLElement).inert;
	const frame = () => page.getByTestId('frame').element() as HTMLElement;
	const settle = () => new Promise((resolve) => setTimeout(resolve, 600));

	describe('inert content', () => {
		it('makes the main content inert while the sidebar floats over it', async () => {
			render(Harness, { width: '24rem' });

			await expect.poll(() => isInert(main())).toBe(true);
		});

		it('leaves the main content usable on a wide shell', async () => {
			render(Harness, { width: '64rem' });
			await settle();

			expect(isInert(main())).toBe(false);
		});

		it('leaves the main content usable once the sidebar is closed', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			await expect.poll(() => isInert(main())).toBe(true);

			await toggle().click();

			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('leaves the main content usable while the sidebar starts closed', async () => {
			render(Harness, { width: '24rem', open: false });
			await settle();

			expect(isInert(main())).toBe(false);
		});

		it('follows the width of the shell', async () => {
			render(Harness, { width: '64rem' });
			const wrapper = rail().element().closest('[style*="width"]') as HTMLElement;

			wrapper.style.width = '24rem';
			await expect.poll(() => isInert(main())).toBe(true);
			wrapper.style.width = '64rem';
			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('inerts the main content from 39.9rem and not from 40rem', async () => {
			render(Harness, { width: '39.9rem' });
			await expect.poll(() => isInert(main())).toBe(true);

			(rail().element().closest('[style*="width"]') as HTMLElement).style.width = '40rem';

			await expect.poll(() => isInert(main())).toBe(false);
		});

		it('keeps the rail and the sidebar usable while it floats', async () => {
			render(Harness, { width: '24rem' });
			await expect.poll(() => isInert(main())).toBe(true);

			expect(isInert(rail())).toBe(false);
			expect(isInert(sidebar())).toBe(false);
			await page.getByRole('button', { name: 'Projects' }).click();
			await expect.element(page.getByTestId('section')).toHaveTextContent('projects');
		});

		it('works in a shell without a main area', async () => {
			render(Modal, { main: false, open: true });
			await settle();

			await expect.element(sidebar()).toBeVisible();
		});

		it('cannot reach a toggle placed in the main area while the sidebar floats', async () => {
			render(Modal, { open: true });
			await expect.poll(() => isInert(main())).toBe(true);

			expect(toggle().element().closest('[inert]')).toBe(main().element());
		});
	});

	describe('focus into the sidebar', () => {
		it('moves in when the toggle opens it', async () => {
			render(Harness, { width: '24rem', railToggle: true, open: false });
			toggle().element().focus();

			await toggle().click();

			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
		});

		it('moves in again each time it opens', async () => {
			render(Harness, { width: '24rem', railToggle: true, open: false });

			await toggle().click();
			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
			await toggle().click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
			await toggle().click();

			await expect.element(page.getByRole('searchbox', { name: 'Search' })).toHaveFocus();
		});

		it('stays put when the sidebar is open from the start', async () => {
			render(Modal, { open: true });
			const outside = page.getByRole('button', { name: 'Outside' }).element() as HTMLElement;
			outside.focus();
			await settle();

			expect(document.activeElement).toBe(outside);
		});

		it('stays put when it is opened from outside the shell', async () => {
			render(Harness, { width: '24rem', open: false });
			const outside = page.getByRole('button', { name: 'Set open' }).element() as HTMLElement;
			outside.focus();

			outside.click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('true');
			await settle();

			expect(document.activeElement).toBe(outside);
		});

		it('stays on the toggle of a wide shell', async () => {
			render(Harness, { width: '64rem', railToggle: true, open: false });

			await toggle().click();
			await expect.element(page.getByTestId('open')).toHaveTextContent('true');
			await settle();

			await expect.element(toggle()).toHaveFocus();
		});

		it('stays put when the shell becomes narrow with the sidebar open', async () => {
			render(Harness, { width: '64rem', railToggle: true });
			toggle().element().focus();

			(rail().element().closest('[style*="width"]') as HTMLElement).style.width = '24rem';
			await expect.poll(() => isInert(main())).toBe(true);
			await settle();

			await expect.element(toggle()).toHaveFocus();
		});

		it('gives up quietly when the sidebar has nothing to focus', async () => {
			const errors: unknown[] = [];
			const onError = (event: ErrorEvent) => errors.push(event.error);
			window.addEventListener('error', onError);
			render(Modal, { focusable: false });
			const item = page.getByRole('button', { name: 'Inbox' });

			await item.click();
			await settle();

			window.removeEventListener('error', onError);
			expect(errors).toHaveLength(0);
			expect(document.activeElement).toBe(item.element());
		});

		it('stops asking for frames after about thirty tries', async () => {
			const frames = vi.spyOn(window, 'requestAnimationFrame');
			render(Modal, { focusable: false });
			await page.getByRole('button', { name: 'Inbox' }).click();
			const before = frames.mock.calls.length;

			await new Promise((resolve) => setTimeout(resolve, 1500));

			expect(frames.mock.calls.length - before).toBeLessThanOrEqual(32);
			frames.mockRestore();
		});

		it('stops trying once the shell is gone', async () => {
			const errors: unknown[] = [];
			const onError = (event: ErrorEvent) => errors.push(event.error);
			window.addEventListener('error', onError);
			render(Modal, { focusable: false });

			await page.getByRole('button', { name: 'Inbox' }).click();
			cleanup();
			await settle();

			window.removeEventListener('error', onError);
			expect(errors).toHaveLength(0);
		});
	});

	describe('closing and the focus', () => {
		it('closes with Escape from the toggle', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			toggle().element().focus();

			await userEvent.keyboard('{Escape}');

			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
			await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false');
		});

		it('gives the focus back to the toggle when Escape is pressed inside the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

			await userEvent.keyboard('{Escape}');

			await expect.element(toggle()).toHaveFocus();
		});

		it('gives the focus back when the scrim closes the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });
			(page.getByRole('searchbox', { name: 'Search' }).element() as HTMLElement).focus();

			document.querySelector<HTMLElement>('.scrim')!.focus();
			document.querySelector<HTMLElement>('.scrim')!.click();

			await expect.element(toggle()).toHaveFocus();
			await expect.element(page.getByTestId('open')).toHaveTextContent('false');
		});

		it('keeps the focus on the toggle when the toggle closes the sidebar', async () => {
			render(Harness, { width: '24rem', railToggle: true });

			await toggle().click();

			await expect.element(toggle()).toHaveFocus();
		});

		it('does not steal the focus when Escape is pressed with the focus outside the shell', async () => {
			render(Modal, { open: true });
			const outside = page.getByRole('button', { name: 'Outside' }).element() as HTMLElement;
			outside.focus();

			await userEvent.keyboard('{Escape}');

			expect(document.activeElement).toBe(outside);
			expect(frame().querySelector('.sidebar')!.getAttribute('data-state')).toBe('open');
		});

		it('keeps Escape from closing a wide sidebar', async () => {
			render(Modal, { width: '64rem', open: true });
			(page.getByRole('button', { name: 'Inbox' }).element() as HTMLElement).focus();

			await userEvent.keyboard('{Escape}');

			expect(frame().querySelector('.sidebar')!.getAttribute('data-state')).toBe('open');
		});
	});
});
