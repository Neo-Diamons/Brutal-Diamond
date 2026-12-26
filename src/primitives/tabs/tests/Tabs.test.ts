import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { mount } from 'svelte';
import '#lib/styles/index.css';
import { hasFocusShadow, hidesDefaultRing, pinFocusTokens, tabTo } from '#lib/testing/focus';
import Tab from '#lib/primitives/tabs/TabsTab.svelte';
import NestedHarness from './harness/TabsNested.test.svelte';
import ShuffleHarness from './harness/TabsShuffle.test.svelte';
import TabList from '#lib/primitives/tabs/TabsList.svelte';
import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';
import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
import { mounted, snippetOf, tab, panel, renderTabs, alpha, beta } from './helpers';

afterEach(() => {
	mounted.clear();
});

describe('Tabs', () => {
	it('shows the focus shadow on a keyboard-focused panel with plain content', async () => {
		const unpin = pinFocusTokens();
		document.body.style.setProperty('--tabs-panel-focus-shadow', 'var(--shadow-focus)');
		try {
			renderTabs({ value: 'a' });
			const panel = page.getByRole('tabpanel').element() as HTMLElement;
			expect(hasFocusShadow(panel)).toBe(false);

			await tabTo(panel);

			await vi.waitFor(() => expect(hasFocusShadow(panel)).toBe(true));
			expect(hidesDefaultRing(panel)).toBe(true);
		} finally {
			document.body.style.removeProperty('--tabs-panel-focus-shadow');
			unpin();
		}
	});

	it('shows the focus shadow on a keyboard-focused tab', async () => {
		const unpin = pinFocusTokens();
		try {
			renderTabs({ value: 'a' });
			const tab = alpha().element();

			await tabTo(tab);

			await vi.waitFor(() => expect(hasFocusShadow(tab)).toBe(true));
			expect(hidesDefaultRing(tab)).toBe(true);
		} finally {
			unpin();
		}
	});

	it('selects the tab matching value and shows its panel', async () => {
		renderTabs({ value: 'b' });

		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'false');
		await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Panel B');
	});

	it('lets the tablist onkeydown cancel arrow navigation', async () => {
		const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
		renderTabs({ value: 'a' }, { listProps: { onkeydown } });

		alpha().element().focus();
		await userEvent.keyboard('{ArrowRight}');

		expect(onkeydown).toHaveBeenCalled();
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('ignores keys pressed on the list or on a disabled tab', async () => {
		renderTabs({ value: 'a' });
		const press = (target: Element) =>
			target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

		press(page.getByRole('tablist').element());
		press(page.getByRole('tab', { name: 'Gamma' }).element());

		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('switches panel on click', async () => {
		renderTabs({ value: 'a' });

		await beta().click();

		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Panel B');
	});

	it('propagates the selection to a bound value', async () => {
		let value: string | undefined = 'a';
		renderTabs({
			get value() {
				return value;
			},
			set value(next) {
				value = next;
			}
		});

		await beta().click();

		expect(value).toBe('b');
	});

	it('links tabs and panels through ARIA', async () => {
		renderTabs({ value: 'a' });

		const tabEl = alpha().element();
		const panelEl = page.getByRole('tabpanel').element();
		expect(tabEl.getAttribute('aria-controls')).toBe(panelEl.id);
		expect(panelEl.getAttribute('aria-labelledby')).toBe(tabEl.id);
	});

	it('keeps only the selected tab in the tab order', async () => {
		renderTabs({ value: 'a' });

		await expect.element(alpha()).toHaveAttribute('tabindex', '0');
		await expect.element(beta()).toHaveAttribute('tabindex', '-1');
	});

	it('builds valid ids from values with spaces', async () => {
		renderTabs({ value: 'a b' }, { extra: [tab('a b', 'Spaced'), panel('a b', 'Panel spaced')] });

		const spaced = page.getByRole('tab', { name: 'Spaced' }).element();
		expect(spaced.id).not.toMatch(/\s/);
		expect(page.getByRole('tabpanel').element().getAttribute('aria-labelledby')).toBe(spaced.id);
	});

	it('warns about duplicate values', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		renderTabs({ value: 'a' }, { extra: [tab('b', 'Beta again')] });

		await expect.element(page.getByRole('tab', { name: 'Beta again' })).toBeInTheDocument();
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('duplicate Tab value "b"'));
		warn.mockRestore();
	});

	it('does not warn while tabs from a changing list swap values', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render(ShuffleHarness);

		await page.getByRole('button', { name: 'Shift' }).click();

		await expect.element(page.getByRole('tab', { name: 'c' })).toBeInTheDocument();
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	it('still calls a consumer onclick on a tab', async () => {
		const onclick = vi.fn();
		renderTabs({ value: 'a' }, { betaProps: { onclick } });

		await beta().click();

		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Panel B');
	});
});

describe('outside Tabs', () => {
	it.each([
		['Tab', Tab],
		['TabList', TabList],
		['TabPanel', TabPanel]
	] as const)('throws when %s has no enclosing Tabs', (name, component) => {
		const target = document.createElement('div');

		expect(() => mount(component, { target, props: { value: 'a' } })).toThrow(
			`${name} must be used inside Tabs`
		);
	});
});

describe('Tabs defaults', () => {
	it('selects the first enabled tab when no value is given', async () => {
		renderTabs({ value: undefined });

		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
		await expect.element(alpha()).toHaveAttribute('tabindex', '0');
		await expect.element(page.getByRole('tabpanel')).toHaveTextContent('Panel A');
	});

	it('falls back to the first enabled tab when value matches nothing', async () => {
		renderTabs({ value: 'missing' });

		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');
	});

	it('skips a disabled tab when picking the fallback', async () => {
		renderTabs({ value: 'a' }, { disableAlpha: true });

		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
		await expect.element(beta()).toHaveAttribute('tabindex', '0');
	});

	it('selects nothing when every tab is disabled', async () => {
		const props = {
			children: snippetOf([
				[TabList, { 'aria-label': 'Letters' }, [tab('a', 'Alpha', { disabled: true })]]
			])
		};
		render(Tabs, props);

		await expect.element(alpha()).toHaveAttribute('aria-selected', 'false');
	});

	it('moves selection when the selected tab is removed', async () => {
		renderTabs({ value: 'a' });
		await expect.element(alpha()).toHaveAttribute('aria-selected', 'true');

		mounted.get('a')!();

		await expect.element(beta()).toHaveAttribute('aria-selected', 'true');
	});
});

describe('nested tabs', () => {
	it('keeps the list of a wide inner tabs beside its panels inside narrow outer tabs', async () => {
		render(NestedHarness);
		await expect.element(page.getByRole('tab', { name: 'Inner tab' })).toBeVisible();

		expect(page.getByTestId('outer').element().hasAttribute('data-narrow')).toBe(true);
		expect(page.getByTestId('inner').element().hasAttribute('data-narrow')).toBe(false);
		const list = page.getByRole('tablist', { name: 'Inner list' }).element();
		expect(getComputedStyle(list).flexDirection).toBe('column');
	});
});
