import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet, getContext, mount, unmount, type Component, type Snippet } from 'svelte';

import '#lib/styles/index.css';
import '#lib/styles/theming/themes/neo-brutalism/index.css';
import '#lib/styles/theming/themes/outline/index.css';
import '#lib/styles/theming/modes/dark.css';
import { THEMES, setTheme } from '#lib/styles/theming/theme';
import { tabTo } from '#lib/testing/focus';
import Button from '#lib/primitives/button/Button.svelte';
import { TABS } from '#lib/primitives/tabs/context';
import Tab from '#lib/primitives/tabs/TabsTab.svelte';
import TabList from '#lib/primitives/tabs/TabsList.svelte';
import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';
import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = [component: Component<any>, props: Record<string, unknown>, children?: Node[]];

/** `Tab` instances mounted by `snippetOf`, so tests can unmount one like an `{#if}` would. */
const mounted = new Map<string, () => void>();

/**
 * Builds a snippet that mounts `nodes` into the enclosing `Tabs`, since a raw snippet can only
 * emit HTML and the parts need the `Tabs` context.
 */
function snippetOf(nodes: Node[]): Snippet {
	return createRawSnippet(() => ({
		render: () => '<div style="display: contents"></div>',
		setup: (host) => {
			const context = new Map([[TABS, getContext(TABS)]]);
			const instances = nodes.map(([component, props, children]) => {
				const instance = mount(component, {
					target: host,
					context,
					props: { ...props, ...(children && { children: snippetOf(children) }) }
				});
				let done = false;
				const release = () => {
					if (done) return;
					done = true;
					unmount(instance);
				};
				if (component === Tab) mounted.set(String(props.value), release);
				return release;
			});
			return () => instances.forEach((release) => release());
		}
	}));
}

const tab = (value: string, label: string, props = {}): Node => [
	Tab,
	{ value, ...props, children: createRawSnippet(() => ({ render: () => `<span>${label}</span>` })) }
];
const panel = (value: string, text: string): Node => [
	TabPanel,
	{ value, children: createRawSnippet(() => ({ render: () => `<span>${text}</span>` })) }
];

type Options = {
	disableAlpha?: boolean;
	listProps?: Record<string, unknown>;
	betaProps?: Record<string, unknown>;
	extra?: Node[];
};

/** Renders Alpha, Beta and a disabled Gamma. `props` is passed through so bindings keep working. */
function renderTabs(props: Record<string, unknown> = {}, options: Options = {}) {
	props.children = snippetOf([
		[
			TabList,
			{ 'aria-label': 'Letters', ...options.listProps },
			[
				tab('a', 'Alpha', { disabled: options.disableAlpha }),
				tab('b', 'Beta', options.betaProps),
				tab('c', 'Gamma', { disabled: true }),
				...(options.extra ?? [])
			]
		],
		panel('a', 'Panel A'),
		panel('b', 'Panel B'),
		panel('c', 'Panel C')
	]);
	return render(Tabs, props);
}

const alpha = () => page.getByRole('tab', { name: 'Alpha' });
const beta = () => page.getByRole('tab', { name: 'Beta' });
const height = (el: Element) => el.getBoundingClientRect().height;

afterEach(() => {
	mounted.clear();
	delete document.documentElement.dataset.theme;
	delete document.documentElement.dataset.mode;
});

describe('Tabs', () => {
	it('draws an offset outline around a keyboard-focused panel in neo-brutalism', async () => {
		document.documentElement.dataset.theme = 'neo-brutalism';
		renderTabs({ value: 'a' });
		const panel = page.getByRole('tabpanel').element() as HTMLElement;

		await tabTo(panel);

		const style = getComputedStyle(panel);
		expect(style.outlineStyle).toBe('solid');
		expect(style.outlineColor).not.toBe('rgba(0, 0, 0, 0)');
		expect(parseFloat(style.outlineOffset)).toBeGreaterThan(0);
		expect(style.boxShadow).toBe('none');
	});
});

describe.each(THEMES)('tabs in the %s theme', (theme) => {
	it.each(['primary', 'secondary'] as const)('are as tall as a button (%s)', async (variant) => {
		await setTheme(theme);
		render(Button, { children: createRawSnippet(() => ({ render: () => '<span>Go</span>' })) });
		renderTabs({ value: 'a', variant });

		const button = height(page.getByRole('button', { name: 'Go' }).element());

		for (const el of [alpha().element(), beta().element()]) expect(height(el)).toBe(button);
	});

	it('draws a solid border on unselected tabs', async () => {
		await setTheme(theme);
		renderTabs({ value: 'a' });

		expect(getComputedStyle(beta().element()).borderTopStyle).toBe('solid');
	});
});
