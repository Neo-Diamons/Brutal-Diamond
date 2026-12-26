import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import '#lib/styles/index.css';
import DrawerEmpty from './harness/DrawerEmpty.test.svelte';
import DrawerToggle from './harness/DrawerToggle.test.svelte';
import DrawerOrphan from './harness/DrawerOrphan.test.svelte';
import DrawerParts from './harness/DrawerParts.test.svelte';

const animated = '--drawer-duration: 150ms';
const state = () => page.getByTestId('state');

describe('Drawer behaviour', () => {
	it.each(['Trigger', 'Content'] as const)('reports %s used outside Drawer.Root', async (part) => {
		render(DrawerOrphan, { part });

		await expect
			.poll(() => page.getByRole('alert').element().textContent)
			.toContain('must be used inside Drawer.Root');
	});

	it('reflects the bound open state both ways', async () => {
		render(DrawerParts, { open: true });
		await expect.element(state()).toHaveTextContent('true');

		await page.getByRole('button', { name: 'Tab' }).click();

		await expect.element(state()).toHaveTextContent('false');
		await expect
			.element(page.getByRole('button', { name: 'Tab' }))
			.toHaveAttribute('aria-expanded', 'false');
	});

	it('links the trigger and the content through ids', async () => {
		render(DrawerParts, { open: true });
		const tab = page.getByRole('button', { name: 'Tab' }).element();
		const panel = page.getByRole('region', { name: 'Tab' }).element();

		expect(tab.getAttribute('aria-controls')).toBe(panel.id);
		expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
	});

	it('hides a closed panel from assistive technology and focus', async () => {
		render(DrawerParts);
		const panel = page.getByRole('region', { includeHidden: true }).element();

		expect(panel.getAttribute('aria-hidden')).toBe('true');
		expect(panel.hasAttribute('inert')).toBe(true);
		await userEvent.tab();
		expect(document.activeElement).toBe(page.getByRole('button', { name: 'Tab' }).element());
		await userEvent.tab();
		expect(document.activeElement).not.toBe(
			page.getByRole('button', { includeHidden: true }).nth(1).element()
		);
	});

	it('exposes the content to assistive technology when open', async () => {
		render(DrawerParts, { open: true });
		const panel = page.getByRole('region', { name: 'Tab' }).element() as HTMLElement;

		expect(panel.getAttribute('aria-hidden')).toBe('false');
		expect(panel.hasAttribute('inert')).toBe(false);
		await expect.element(page.getByRole('button', { name: 'Inside' })).toBeVisible();
	});

	it('forwards attributes and classes to each part', async () => {
		render(DrawerParts, {
			open: true,
			root: { class: 'custom-root', 'data-extra': 'root' } as never,
			trigger: { class: 'custom-tab', 'aria-label': 'Custom' },
			content: { class: 'custom-body', 'data-extra': 'body' }
		});
		const tab = page.getByRole('button', { name: 'Custom' }).element();

		expect(tab.classList).toContain('custom-tab');
		expect(tab.classList).toContain('trigger');
		expect(tab.closest('.drawer')!.classList).toContain('custom-root');
		expect(tab.closest('.drawer')!.getAttribute('data-extra')).toBe('root');
		const panel = page.getByRole('region', { name: 'Custom' }).element();
		expect(panel.getAttribute('data-extra')).toBe('body');
		expect(panel.classList).toContain('custom-body');
		expect(panel.classList).toContain('content');
	});

	it('calls onclick and toggles when the click is not prevented', async () => {
		const onclick = vi.fn();
		render(DrawerParts, { trigger: { onclick } });

		await page.getByRole('button', { name: 'Tab' }).click();

		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(state()).toHaveTextContent('true');
	});

	it('does not toggle when onclick prevents the default', async () => {
		render(DrawerParts, { trigger: { onclick: (event) => event.preventDefault() } });

		await page.getByRole('button', { name: 'Tab' }).click();

		await expect.element(state()).toHaveTextContent('false');
	});

	it('stays closed when only the trigger is disabled through its own attribute', async () => {
		const onclick = vi.fn();
		render(DrawerParts, { trigger: { disabled: true, onclick } });
		const tab = page.getByRole('button', { name: 'Tab' });

		await expect.element(tab).toBeDisabled();
		(tab.element() as HTMLButtonElement).click();

		expect(onclick).not.toHaveBeenCalled();
		await expect.element(state()).toHaveTextContent('false');
	});

	it('disables the trigger and ignores toggles when the root is disabled', async () => {
		render(DrawerParts, { root: { disabled: true } });
		const tab = page.getByRole('button', { name: 'Tab' });

		await expect.element(tab).toBeDisabled();
		(tab.element() as HTMLButtonElement).click();

		await expect.element(state()).toHaveTextContent('false');
	});

	it('closes on Escape from inside the content', async () => {
		render(DrawerParts, { open: true });
		await page.getByRole('button', { name: 'Inside' }).click();

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('ignores other keys', async () => {
		render(DrawerParts, { open: true });
		await page.getByRole('button', { name: 'Inside' }).click();

		await userEvent.keyboard('a{Enter}{ArrowDown}');

		await expect.element(state()).toHaveTextContent('true');
	});

	it('stays closed on Escape when already closed', async () => {
		render(DrawerParts);
		page.getByRole('button', { name: 'Tab' }).element().focus();

		await userEvent.keyboard('{Escape}');

		await expect.element(state()).toHaveTextContent('false');
	});

	it('calls onkeydown and honours preventDefault on Escape', async () => {
		const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
		render(DrawerParts, { open: true, root: { onkeydown } });
		await page.getByRole('button', { name: 'Inside' }).click();

		await userEvent.keyboard('{Escape}');

		expect(onkeydown).toHaveBeenCalled();
		await expect.element(state()).toHaveTextContent('true');
	});

	it('calls onkeydown and still closes when it does not prevent the default', async () => {
		const onkeydown = vi.fn();
		render(DrawerParts, { open: true, root: { onkeydown } });
		await page.getByRole('button', { name: 'Inside' }).click();

		await userEvent.keyboard('{Escape}');

		expect(onkeydown).toHaveBeenCalled();
		await expect.element(state()).toHaveTextContent('false');
	});

	it('marks the drawer closed only once the closing transition ends', async () => {
		render(DrawerParts, { open: true, root: { style: animated } });
		const drawer = page.getByRole('button', { name: 'Tab' }).element().closest('.drawer')!;
		const tab = page.getByRole('button', { name: 'Tab' });

		await tab.click();

		expect(drawer.getAttribute('data-closed')).toBe('false');
		await expect.poll(() => drawer.getAttribute('data-closed')).toBe('true');
		expect(tab.element().getAttribute('data-closed')).toBe('true');
	});

	it('is closed immediately when transitions are instant', async () => {
		render(DrawerParts, { open: true });
		const drawer = page.getByRole('button', { name: 'Tab' }).element().closest('.drawer')!;

		await page.getByRole('button', { name: 'Tab' }).click();

		await expect.poll(() => drawer.getAttribute('data-closed')).toBe('true');
	});

	it('is never marked closed while open', async () => {
		render(DrawerParts, { root: { style: animated } });
		const drawer = page.getByRole('button', { name: 'Tab' }).element().closest('.drawer')!;

		await page.getByRole('button', { name: 'Tab' }).click();

		await expect.poll(() => drawer.getAttribute('data-closed')).toBe('false');
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(drawer.getAttribute('data-closed')).toBe('false');
	});

	it('forwards ontransitionend and settles only on its own transition', async () => {
		const ontransitionend = vi.fn();
		render(DrawerParts, {
			open: true,
			root: { style: '--drawer-duration: 10s' },
			content: { ontransitionend }
		});
		await page.getByRole('button', { name: 'Tab' }).click();
		const drawer = page.getByRole('button', { name: 'Tab' }).element().closest('.drawer')!;
		const scroll = page
			.getByRole('region', { includeHidden: true })
			.element()
			.querySelector('.scroll')!;

		scroll.dispatchEvent(new TransitionEvent('transitionend', { bubbles: true }));

		expect(ontransitionend).toHaveBeenCalledOnce();
		expect(scroll.getAttribute('data-settled')).toBe('false');
		expect(drawer.getAttribute('data-closed')).toBe('false');

		scroll.parentElement!.dispatchEvent(new TransitionEvent('transitionend'));

		expect(ontransitionend).toHaveBeenCalledTimes(2);
		await expect.poll(() => scroll.getAttribute('data-settled')).toBe('true');
		expect(drawer.getAttribute('data-closed')).toBe('true');
	});

	it('settles without a ontransitionend handler', async () => {
		render(DrawerParts, { open: true, root: { style: '--drawer-duration: 10s' } });
		await page.getByRole('button', { name: 'Tab' }).click();
		const panel = page.getByRole('region', { includeHidden: true }).element();

		panel.dispatchEvent(new TransitionEvent('transitionend'));

		await expect.poll(() => panel.getAttribute('data-closed')).toBe('true');
	});

	it('renders parts without children', async () => {
		render(DrawerEmpty);

		await expect.element(page.getByRole('button').first()).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByRole('region').first()).toBeVisible();
	});

	it.each([
		[false, 'true'],
		[true, 'false']
	])('toggles through the context when disabled is %s', async (disabled, expected) => {
		render(DrawerToggle, { disabled });

		await page.getByRole('button', { name: 'Force toggle' }).click();

		await expect.element(state()).toHaveTextContent(expected);
	});
});
