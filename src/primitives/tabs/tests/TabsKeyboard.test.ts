import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '#lib/styles/index.css';
import { mounted, tab, renderTabs, alpha, beta } from './helpers';

afterEach(() => {
	mounted.clear();
});

describe('Tabs keyboard', () => {
	it('moves selection with the arrow keys, wrapping and skipping disabled tabs', async () => {
		renderTabs({ value: 'a' });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
	});

	it('jumps with Home and End', async () => {
		renderTabs({ value: 'a' });

		alpha().element().focus();
		await userEvent.keyboard('{End}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{Home}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('uses ArrowUp/ArrowDown, and ignores ArrowLeft/ArrowRight, when vertical', async () => {
		renderTabs({ value: 'a', orientation: 'vertical' });

		await expect.element(page.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
		alpha().element().focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowUp}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('ignores ArrowUp/ArrowDown when horizontal', async () => {
		renderTabs({ value: 'a' });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('stacks vertical tabs above the panel in a narrow container', async () => {
		renderTabs({ value: 'a', orientation: 'vertical', style: 'width: 20rem' });
		const list = page.getByRole('tablist').element();
		const panelEl = page.getByRole('tabpanel').element();
		expect(getComputedStyle(list).flexDirection).toBe('row');
		expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			panelEl.getBoundingClientRect().top
		);
	});

	it('lays vertical tabs out in a column beside the panel', async () => {
		renderTabs({ value: 'a', orientation: 'vertical', style: 'width: 40rem' });

		const list = page.getByRole('tablist').element();
		const panelEl = page.getByRole('tabpanel').element();
		expect(getComputedStyle(list).flexDirection).toBe('column');
		expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(
			panelEl.getBoundingClientRect().left
		);
	});

	it.each(['horizontal', 'vertical'])(
		'keeps the selected tab in place when %s',
		async (orientation) => {
			renderTabs({ value: 'b', orientation });

			await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
			await expect.poll(() => getComputedStyle(beta().element()).transform).toBe('none');
		}
	);

	it('mirrors the arrow keys in a right-to-left list', async () => {
		renderTabs({ value: 'a' }, { listProps: { dir: 'rtl' }, extra: [tab('d', 'Delta')] });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowRight}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowRight}');
		await expect
			.element(page.getByRole('tab', { name: 'Delta' }))
			.toHaveAttribute('aria-selected', 'true');
	});

	it('does not mirror ArrowUp and ArrowDown in a vertical right-to-left list', async () => {
		renderTabs({ value: 'a', orientation: 'vertical' }, { listProps: { dir: 'rtl' } });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{ArrowUp}');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('keeps arrow navigation when the tablist has its own onkeydown', async () => {
		const onkeydown = vi.fn();
		renderTabs({ value: 'a' }, { listProps: { onkeydown } });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowRight}');

		expect(onkeydown).toHaveBeenCalled();
		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
	});

	it('keeps the tablist role', async () => {
		renderTabs({ value: 'a' }, { listProps: { role: 'group' } });

		await expect.element(page.getByRole('tablist')).toBeInTheDocument();
	});
});
