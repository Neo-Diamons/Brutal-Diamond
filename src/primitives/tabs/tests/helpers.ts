import { type Component, type Snippet, createRawSnippet, getContext, mount, unmount } from 'svelte';
import { TABS } from '#lib/primitives/tabs/context';
import Tab from '#lib/primitives/tabs/TabsTab.svelte';
import TabPanel from '#lib/primitives/tabs/TabsPanel.svelte';
import TabList from '#lib/primitives/tabs/TabsList.svelte';
import { render } from 'vitest-browser-svelte';
import Tabs from '#lib/primitives/tabs/TabsRoot.svelte';
import { page } from 'vitest/browser';

/** A part to mount inside `Tabs`: its component, props and child parts. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Node = [component: Component<any>, props: Record<string, unknown>, children?: Node[]];

/** `Tab` instances mounted by `snippetOf`, so tests can unmount one like an `{#if}` would. */
export const mounted = new Map<string, () => void>();

/**
 * Builds a snippet that mounts `nodes` into the enclosing `Tabs`, since a raw snippet can only
 * emit HTML and the parts need the `Tabs` context.
 */
export function snippetOf(nodes: Node[]): Snippet {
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

/** A `Tab` with this value and text. */
export const tab = (value: string, label: string, props = {}): Node => [
	Tab,
	{ value, ...props, children: createRawSnippet(() => ({ render: () => `<span>${label}</span>` })) }
];

/** A tab panel with this value and text. */
export const panel = (value: string, text: string): Node => [
	TabPanel,
	{ value, children: createRawSnippet(() => ({ render: () => `<span>${text}</span>` })) }
];

/** Changes to the tabs that `renderTabs` builds. */
export type Options = {
	disableAlpha?: boolean;
	listProps?: Record<string, unknown>;
	betaProps?: Record<string, unknown>;
	extra?: Node[];
};

/** Renders Alpha, Beta and a disabled Gamma. `props` is passed through so bindings keep working. */
export function renderTabs(props: Record<string, unknown> = {}, options: Options = {}) {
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

/** The "Alpha" tab. */
export const alpha = () => page.getByRole('tab', { name: 'Alpha' });

/** The "Beta" tab. */
export const beta = () => page.getByRole('tab', { name: 'Beta' });
